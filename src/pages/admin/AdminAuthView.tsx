import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, KeyRound, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiRequest, setCsrfToken } from '../../lib/api';
import type { CmsUser } from '../../types';

interface AdminAuthViewProps {
  onAuthenticated: (user: CmsUser) => void;
}

export function AdminAuthView({ onAuthenticated }: AdminAuthViewProps) {
  const [mode, setMode] = useState<'login' | 'bootstrap' | 'reset'>('login');
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [mfaRequired, setMfaRequired] = useState(false);

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ needsSetup: boolean }>('/api/v1/auth/setup-status')
      .then((res) => {
        if (res.needsSetup) setMode('bootstrap');
      })
      .catch(() => {})
      .finally(() => setCheckingSetup(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ user?: CmsUser; csrfToken?: string; mfaRequired?: boolean }>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, ...(mfaRequired ? { totpCode } : {}) }),
      });
      if (res.mfaRequired) {
        setMfaRequired(true);
        setInfo('Enter the 6-digit verification code from your authenticator app.');
        return;
      }
      if (res.user && res.csrfToken) {
        setCsrfToken(res.csrfToken);
        onAuthenticated(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiRequest('/api/v1/auth/bootstrap', {
        method: 'POST',
        body: JSON.stringify({ email, full_name: fullName, password }),
      });
      setInfo('Initial Super Administrator account created. Sign in with your new credentials.');
      setMode('login');
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create administrator.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string; devResetToken?: string }>('/api/v1/auth/password-reset/request', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setInfo(
        res.devResetToken
          ? `${res.message} (Development preview token: ${res.devResetToken})`
          : res.message
      );
      setResetStep('confirm');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/v1/auth/password-reset/confirm', {
        method: 'POST',
        body: JSON.stringify({ email, token: resetToken, newPassword: password }),
      });
      setInfo(res.message);
      setMode('login');
      setResetStep('request');
      setPassword('');
      setResetToken('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  if (checkingSetup) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#042159] text-slate-300 text-sm">
        Verifying CMS security status...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#042159] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#003580] px-7 py-6 text-white border-b-4 border-[#F5B400]">
          <div className="flex items-center gap-3">
            <div className="rounded bg-white p-1.5">
              <img src="/images/saut/logo.png" alt="SAUT Arusha" className="h-8 w-auto" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#F5B400]">Staff CMS Portal</p>
              <h1 className="text-lg font-extrabold">SAUT Arusha Administration</h1>
            </div>
          </div>
        </div>

        <div className="p-7">
          {error && (
            <div role="alert" className="mb-4 flex items-start gap-2 rounded-md bg-red-50 border border-red-200 p-3 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {info && (
            <div role="status" className="mb-4 flex items-start gap-2 rounded-md bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 break-all">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{info}</span>
            </div>
          )}

          {mode === 'bootstrap' ? (
            <form onSubmit={handleBootstrap} className="space-y-4">
              <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950">
                <p className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-amber-700" /> First-Run Super Administrator Setup
                </p>
                <p className="mt-1">
                  No CMS accounts exist yet. Create the initial Super Administrator using a strong password (minimum 12 characters with uppercase, lowercase, number, and symbol).
                </p>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., SAUT Arusha Web Administrator"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Official Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@sautarusha.ac.tz"
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Strong Password</label>
                <input
                  type="password"
                  required
                  minLength={12}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-md bg-[#003580] py-3 text-sm font-bold text-white hover:bg-[#15345C] disabled:opacity-60"
              >
                {loading ? 'Creating Administrator...' : 'Initialize Super Administrator'}
              </button>
            </form>
          ) : mode === 'reset' ? (
            resetStep === 'request' ? (
              <form onSubmit={handleResetRequest} className="space-y-4">
                <h2 className="text-base font-bold text-[#003580] flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[#F5B400]" /> Request Password Reset
                </h2>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Staff Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-md bg-[#003580] py-3 text-sm font-bold text-white hover:bg-[#15345C]"
                >
                  {loading ? 'Processing...' : 'Send Reset Token'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className="w-full text-xs font-semibold text-slate-600 hover:text-[#003580]"
                >
                  Back to Sign In
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetConfirm} className="space-y-4">
                <h2 className="text-base font-bold text-[#003580]">Confirm Password Reset</h2>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Reset Token</label>
                  <input
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">New Strong Password (12+ chars)</label>
                  <input
                    type="password"
                    required
                    minLength={12}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-md bg-[#003580] py-3 text-sm font-bold text-white hover:bg-[#15345C]"
                >
                  {loading ? 'Updating Password...' : 'Update Password'}
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Staff Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              {mfaRequired && (
                <div>
                  <label htmlFor="admin-totp" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Authenticator Code (6 digits)
                  </label>
                  <input
                    id="admin-totp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm font-mono tracking-widest"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#003580] py-3 text-sm font-bold text-white hover:bg-[#15345C] disabled:opacity-60"
              >
                <Lock className="h-4 w-4 text-[#F5B400]" />
                {loading ? 'Signing In...' : 'Sign In to CMS'}
              </button>

              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode('reset');
                    setError(null);
                    setInfo(null);
                  }}
                  className="text-[#003580] font-semibold hover:underline"
                >
                  Forgot password?
                </button>
                <Link to="/" className="inline-flex items-center gap-1 text-slate-500 hover:text-[#003580]">
                  <ArrowLeft className="h-3.5 w-3.5" /> Public Website
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
