import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  Scale,
  Compass,
  AlertCircle,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { apiRequest, formatDate, formatTsh, levelLabel } from '../lib/api';
import { submitPublicInquiry } from '../lib/crmClient';
import { FALLBACK_DIRECTOR, FALLBACK_EVENTS, FALLBACK_NEWS, FALLBACK_PROGRAMMES } from '../lib/fallbackData';
import { SeoHead } from '../components/SeoHead';
import { GraduationShowcaseSection } from '../components/GraduationShowcaseSection';
import type { NewsArticle, Programme, UniversityEvent } from '../types';

const DEPT_ICONS = [Scale, Building2, GraduationCap, Compass];

export function HomePage() {
  const { site } = useSite();
  const [programmes, setProgrammes] = useState<Programme[]>(FALLBACK_PROGRAMMES);
  const [progFilter, setProgFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'undergraduate' | 'evening' | 'fees'>('undergraduate');
  const [news, setNews] = useState<NewsArticle[]>(FALLBACK_NEWS.slice(0, 3));
  const [events, setEvents] = useState<UniversityEvent[]>(FALLBACK_EVENTS.slice(0, 3));

  // Hero Floating Quick-Admissions Inquiry Card (wired directly to CRM via submitPublicInquiry)
  const [inquiry, setInquiry] = useState({
    full_name: '',
    email: '',
    phone: '',
    department: 'Admissions Office',
    programme_interest: '',
    subject: '2026/2027 Admissions Guidance Request',
    message: '',
    consent: true,
    website: '', // honeypot
  });
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryResult, setInquiryResult] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const inst = site?.settings?.institution;
  const director = site?.director || FALLBACK_DIRECTOR;
  const departments = site?.departments || [];
  const services = site?.settings?.external_services || [];

  useEffect(() => {
    Promise.all([
      apiRequest<{ programmes: Programme[] }>('/api/v1/programmes'),
      apiRequest<{ articles: NewsArticle[] }>('/api/v1/news?limit=3'),
      apiRequest<{ events: UniversityEvent[] }>('/api/v1/events?upcoming=true&limit=3'),
    ])
      .then(([pRes, nRes, eRes]) => {
        if (pRes.programmes?.length) setProgrammes(pRes.programmes);
        if (nRes.articles?.length) setNews(nRes.articles);
        if (eRes.events?.length) setEvents(eRes.events);
      })
      .catch(() => {});
  }, []);

  const filteredProgrammes = useMemo(() => {
    const list = progFilter === 'all' ? programmes : programmes.filter((p) => p.level === progFilter);
    return list.slice(0, 6);
  }, [programmes, progFilter]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiry.consent) return;
    setInquirySubmitting(true);
    setInquiryResult(null);
    try {
      const res = await submitPublicInquiry({
        full_name: inquiry.full_name,
        email: inquiry.email,
        phone: inquiry.phone,
        department: inquiry.department,
        programme_interest: inquiry.programme_interest,
        subject: inquiry.programme_interest
          ? `Admissions Guidance: ${inquiry.programme_interest}`
          : inquiry.subject,
        source: 'admissions_guidance',
        message:
          inquiry.message ||
          `Prospective student inquiry regarding ${inquiry.programme_interest || inquiry.department} for 2026/2027 intake.`,
        website: inquiry.website,
      });
      setInquiryResult({ type: 'ok', text: res.message });
      setInquiry({
        full_name: '',
        email: '',
        phone: '',
        department: 'Admissions Office',
        programme_interest: '',
        subject: '2026/2027 Admissions Guidance Request',
        message: '',
        consent: true,
        website: '',
      });
    } catch (err) {
      setInquiryResult({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send inquiry. Please check all required fields.',
      });
    } finally {
      setInquirySubmitting(false);
    }
  };

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollegeOrUniversity',
    name: 'St. Augustine University of Tanzania — Arusha Centre',
    alternateName: 'SAUT Arusha',
    url: 'https://sautarusha.ac.tz/',
    logo: 'https://sautarusha.ac.tz/images/saut/logo.png',
    email: inst?.emailGeneral || 'sautarusha@saut.ac.tz',
    telephone: inst?.phones?.[0] || '+255 768 669 696',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Ngarenaro Area, Father Babu 1 Street',
      postOfficeBoxNumber: 'P.O. Box 12385',
      addressLocality: 'Arusha',
      addressCountry: 'TZ',
    },
  };

  return (
    <>
      <SeoHead
        title="SAUT Arusha — St. Augustine University of Tanzania, Arusha Centre"
        description="Official website of St. Augustine University of Tanzania (SAUT) — Arusha Centre. Explore accredited Certificate, Diploma, Undergraduate, and Master's programmes and apply for 2026/2027 admissions."
        path="/"
        jsonLd={orgJsonLd}
      />

      {/* ====================================================================
          1. HERO WITH COMPACT MOBILE ADMISSIONS GUIDANCE CARD (CRM-CONNECTED)
      ==================================================================== */}
      <section className="relative w-full bg-[#0B1F3A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/saut/IMG_0325-scaled.jpg"
            alt="Graduating scholars of St. Augustine University of Tanzania — Arusha Centre"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071426]/92 via-[#0B1F3A]/80 to-[#0B1F3A]/60" />
        </div>

        <div className="relative w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 space-y-3.5 sm:space-y-6">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#E8C55A]">
                St. Augustine University of Tanzania · Arusha Centre
              </p>

              <h1 className="text-2xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.12] sm:leading-[1.08] tracking-tight text-white">
                Empowering Future Leaders Through Academic Excellence.
              </h1>

              <p className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                Delivering accredited, value-based university education in Law, Accounting &amp; Finance, Education, and Tourism &amp; Hospitality Management in Arusha City. Admissions for {inst?.academicYear || '2026/2027'} are open.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 pt-1">
                <a
                  href="https://oas.sautarusha.ac.tz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[1%] bg-white px-4 py-2.5 sm:px-6 sm:py-3 text-xs font-bold text-[#0B1F3A] hover:bg-[#F6F7F9] transition-colors shadow-sm"
                >
                  Apply Online (OAS)
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#6B1118]" />
                </a>
                <Link
                  to="/academics"
                  className="inline-flex items-center gap-1.5 rounded-[1%] border border-white/35 bg-white/10 backdrop-blur-xs px-4 py-2.5 sm:px-6 sm:py-3 text-xs font-bold text-white hover:bg-white/20 transition-colors"
                >
                  Explore Programmes
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Admissions Inquiry Card — Compact 2x2 Layout on Mobile, Full Stamp Card on Desktop */}
            <div className="lg:col-span-5">
              <div className="drop-shadow-[0_18px_36px_rgba(7,20,38,0.40)] max-w-md mx-auto lg:max-w-none">
                <div className="stamp-card text-[#141A24] p-4 sm:p-7 lg:p-8">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm sm:text-lg font-bold text-[#0B1F3A]">Request Admissions Guidance</h2>
                    <span className="rounded bg-[#F6F7F9] px-2 py-0.5 text-[10px] font-bold text-[#6B1118] shrink-0">
                      {inst?.academicYear || '2026/2027'}
                    </span>
                  </div>
                  <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 leading-snug">
                    Questions on entry requirements, fees, or courses? Message our Admissions Desk directly.
                  </p>

                  <form onSubmit={handleInquirySubmit} className="mt-3 sm:mt-5 space-y-2.5 sm:space-y-3.5">
                    <input
                      type="text"
                      name="website"
                      value={inquiry.website}
                      onChange={(e) => setInquiry({ ...inquiry, website: e.target.value })}
                      tabIndex={-1}
                      autoComplete="off"
                      className="hidden"
                      aria-hidden="true"
                    />

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                      <div>
                        <label htmlFor="hero-name" className="sr-only">Full Name</label>
                        <input
                          id="hero-name"
                          type="text"
                          required
                          minLength={2}
                          placeholder="Full name *"
                          value={inquiry.full_name}
                          onChange={(e) => setInquiry({ ...inquiry, full_name: e.target.value })}
                          className="w-full border-b border-slate-300 bg-transparent py-1.5 sm:py-2 text-[11px] sm:text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#6B1118] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="hero-phone" className="sr-only">Phone Number</label>
                        <input
                          id="hero-phone"
                          type="tel"
                          placeholder="Phone (+255...)"
                          value={inquiry.phone}
                          onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })}
                          className="w-full border-b border-slate-300 bg-transparent py-1.5 sm:py-2 text-[11px] sm:text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#6B1118] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                      <div>
                        <label htmlFor="hero-email" className="sr-only">Email Address</label>
                        <input
                          id="hero-email"
                          type="email"
                          required
                          placeholder="Email address *"
                          value={inquiry.email}
                          onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })}
                          className="w-full border-b border-slate-300 bg-transparent py-1.5 sm:py-2 text-[11px] sm:text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#6B1118] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="hero-interest" className="sr-only">Course / Department</label>
                        <select
                          id="hero-interest"
                          value={inquiry.programme_interest}
                          onChange={(e) => {
                            const val = e.target.value;
                            const matched = programmes.find(
                              (p) => (p.tcu_code ? `${p.title} (${p.tcu_code})` : p.title) === val
                            );
                            setInquiry({
                              ...inquiry,
                              programme_interest: val,
                              department: matched?.department_name || 'Admissions Office',
                            });
                          }}
                          className="w-full border-b border-slate-300 bg-transparent py-1.5 sm:py-2 text-[11px] sm:text-xs text-slate-700 focus:border-[#6B1118] focus:outline-none"
                        >
                          <option value="">Select Course / General</option>
                          {programmes.map((p) => {
                            const label = p.tcu_code ? `${p.title} (${p.tcu_code})` : p.title;
                            return (
                              <option key={p.slug} value={label}>
                                {p.tcu_code ? `${p.code} (${p.tcu_code})` : p.title}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="hero-msg" className="sr-only">Your Question</label>
                      <textarea
                        id="hero-msg"
                        rows={2}
                        required
                        minLength={10}
                        placeholder="How can our admissions team help you? *"
                        value={inquiry.message}
                        onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })}
                        className="w-full border-b border-slate-300 bg-transparent py-1.5 sm:py-2 text-[11px] sm:text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#6B1118] focus:outline-none resize-none"
                      />
                    </div>

                    <label className="flex items-start gap-2 text-[10px] sm:text-[11px] text-slate-500 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={inquiry.consent}
                        onChange={(e) => setInquiry({ ...inquiry, consent: e.target.checked })}
                        required
                        className="mt-0.5 rounded-[1%] border-slate-300 accent-[#6B1118]"
                      />
                      <span>
                        I agree to the{' '}
                        <Link to="/privacy-policy" className="underline text-[#0B1F3A] font-medium">
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>

                    {inquiryResult && (
                      <div
                        role="status"
                        className={`flex items-start gap-2 rounded-[1%] p-2 text-[11px] ${
                          inquiryResult.type === 'ok'
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                            : 'bg-red-50 text-red-900 border border-red-200'
                        }`}
                      >
                        {inquiryResult.type === 'ok' ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        )}
                        <span>{inquiryResult.text}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={inquirySubmitting}
                      className="w-full rounded-[1%] bg-[#6B1118] py-2 sm:py-3 text-xs font-bold text-white hover:bg-[#83161F] disabled:opacity-60 transition-colors"
                    >
                      {inquirySubmitting ? 'Sending Inquiry...' : 'Submit Inquiry'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          1B. 10TH GRADUATION CEREMONY 2026 — SLIDING PHOTO SHOWCASE
      ==================================================================== */}
      <GraduationShowcaseSection />

      {/* ====================================================================
          2. ABOUT SPLIT + COMPACT 2x2 MOBILE PILLARS (MISSION, VISION, VALUES, LOCATION)
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 lg:py-24 bg-white">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-12 xl:gap-16 items-center">
            <div className="lg:col-span-5 space-y-3 sm:space-y-5">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#6B1118]">
                About SAUT Arusha Centre
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold text-[#0B1F3A] leading-tight">
                Value-Based Education. Built for Impact.
              </h2>
              <p className="text-xs sm:text-base leading-relaxed text-slate-600">
                As a campus of St. Augustine University of Tanzania, SAUT Arusha Centre warmly welcomes students of all beliefs and cultures at our Ngarenaro Campus in the heart of Arusha City.
              </p>
              <div className="pt-0.5">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-[1%] bg-[#6B1118] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#83161F] transition-colors"
                >
                  About Us <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 relative sm:pb-8">
              <div className="overflow-hidden card-radius bg-[#F6F7F9]">
                <img
                  src="/images/saut/IMG_5839-scaled.jpg"
                  alt="St. Augustine University of Tanzania leadership presiding over convocation"
                  className="w-full aspect-[16/9] max-h-52 sm:max-h-none object-cover"
                  loading="lazy"
                />
              </div>
              <div className="mt-2.5 sm:mt-0 sm:absolute sm:bottom-0 sm:right-6 bg-[#6B1118] text-white p-3.5 sm:p-6 card-radius shadow-lg sm:max-w-sm">
                <p className="text-xs sm:text-sm font-semibold leading-snug">
                  “Building the City of God — transforming society to become sustainable and inclusive.”
                </p>
              </div>
            </div>
          </div>

          {/* 2x2 Grid on Mobile -> 4 Columns on Desktop */}
          <div className="mt-8 sm:mt-16 pt-6 sm:pt-10 border-t border-[#ECEEF3] grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-8">
            {[
              {
                eyebrow: 'Mission',
                title: 'Quality Education',
                text: 'Delivering strategic, practical, and contemporary curricula in an enriching Arusha learning environment.',
              },
              {
                eyebrow: 'Vision',
                title: 'Global Professionals',
                text: 'Forming graduates who contribute actively on local, national, and international scales.',
              },
              {
                eyebrow: 'Core Values',
                title: 'Integrity & Inclusivity',
                text: 'Grounded in moral heritage while warmly welcoming students of all beliefs and backgrounds.',
              },
              {
                eyebrow: 'Location',
                title: 'Heart of Arusha',
                text: 'Situated at Ngarenaro along Father Babu 1 Street, connected to East Africa’s legal & tourism hub.',
              },
            ].map((item) => (
              <div
                key={item.eyebrow}
                className="rounded-md sm:rounded-none bg-[#FAFBFD] sm:bg-transparent border border-[#ECEEF3] sm:border-0 sm:border-l-2 sm:border-[#ECEEF3] p-3 sm:p-0 sm:pl-5 hover:border-[#6B1118] transition-colors"
              >
                <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.16em] text-[#6B1118] sm:text-slate-400">
                  {item.eyebrow}
                </p>
                <h3 className="mt-1 text-xs sm:text-sm font-bold text-[#0B1F3A]">{item.title}</h3>
                <p className="mt-1 sm:mt-2 text-[11px] sm:text-xs leading-snug sm:leading-relaxed text-slate-500 line-clamp-3 sm:line-clamp-none">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. COMPACT INSTITUTIONAL STATS BANNER (4-ACROSS ON MOBILE)
      ==================================================================== */}
      <section className="w-full bg-gradient-to-r from-[#5E0E15] via-[#6B1118] to-[#0B1F3A] text-white">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-7 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8C55A]">
              Verified Institutional Profile · {inst?.academicYear || '2026/2027'}
            </p>
            <h2 className="mt-1 sm:mt-2 text-lg sm:text-3xl font-bold text-white">
              Accredited Higher Learning in Arusha
            </h2>
            <div className="mt-4 sm:mt-7 grid grid-cols-4 gap-2 sm:gap-6">
              <div>
                <p className="text-lg sm:text-3xl font-extrabold text-white">{programmes.length || 11}</p>
                <p className="text-[10px] sm:text-[11px] text-slate-200 mt-0.5">Programmes</p>
              </div>
              <div>
                <p className="text-lg sm:text-3xl font-extrabold text-white">{departments.length || 4}</p>
                <p className="text-[10px] sm:text-[11px] text-slate-200 mt-0.5">Departments</p>
              </div>
              <div>
                <p className="text-lg sm:text-3xl font-extrabold text-white">2,000+</p>
                <p className="text-[10px] sm:text-[11px] text-slate-200 mt-0.5">Alumni</p>
              </div>
              <div>
                <p className="text-lg sm:text-3xl font-extrabold text-white">4 Tiers</p>
                <p className="text-[10px] sm:text-[11px] text-slate-200 mt-0.5">Cert–Master’s</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <a
              href="/documents/SAUT-ARUSHA-CENTRE-FEES-STRUCTURE-2026-2027.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-full bg-white/10 border border-white/20 pr-5 pl-1.5 py-1.5 hover:bg-white/20 transition-colors"
            >
              <span className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white text-[#6B1118] shadow-sm">
                <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-white">2026/2027 Fee Schedule</p>
                <p className="text-[10px] text-slate-200">Download Official PDF</p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* ====================================================================
          4. FILTERABLE ACADEMIC PROGRAMMES GRID (2-COLUMN COMPACT ON MOBILE)
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 lg:py-24 bg-white">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Academic Catalog
            </p>
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#0B1F3A]">
              Our Academic Programmes
            </h2>

            <div className="mt-4 sm:mt-6 flex flex-wrap justify-center gap-1.5 sm:gap-2" role="tablist" aria-label="Filter programmes">
              {[
                { id: 'all', label: 'All' },
                { id: 'undergraduate', label: 'Bachelor’s' },
                { id: 'postgraduate', label: 'Master’s' },
                { id: 'diploma', label: 'Diploma' },
                { id: 'certificate', label: 'Certificate' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  role="tab"
                  aria-selected={progFilter === pill.id}
                  onClick={() => setProgFilter(pill.id)}
                  className={`rounded-[1%] px-3 py-1.5 sm:px-4 text-[11px] sm:text-xs font-semibold transition-colors ${
                    progFilter === pill.id
                      ? 'bg-[#6B1118] text-white'
                      : 'bg-[#F6F7F9] text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 sm:mt-12 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-7">
            {filteredProgrammes.map((prog) => (
              <Link
                key={prog.id}
                to={`/academics/${prog.slug}`}
                className="group flex flex-col overflow-hidden card-radius bg-[#F6F7F9] border border-[#ECEEF3] hover:shadow-md transition-all"
              >
                <div className="h-28 sm:h-52 overflow-hidden bg-slate-200 relative">
                  <img
                    src={prog.featured_image || '/images/saut/IMG_0325-scaled.jpg'}
                    alt={prog.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  {prog.tcu_code && (
                    <span className="absolute top-2 right-2 rounded bg-[#0B1F3A]/90 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-[#E8C55A]">
                      {prog.tcu_code}
                    </span>
                  )}
                </div>
                <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
                  <h3 className="text-xs sm:text-base font-bold text-[#0B1F3A] group-hover:text-[#6B1118] transition-colors leading-snug line-clamp-2">
                    {prog.title}
                  </h3>
                  <p className="mt-1.5 text-[10px] sm:text-xs text-slate-500">
                    {levelLabel(prog.level)} · {prog.duration}
                    <span className="hidden sm:inline"> · {formatTsh(prog.tuition_tsh)}/yr</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-7 sm:mt-10 text-center">
            <Link
              to="/academics"
              className="inline-flex items-center gap-2 rounded-[1%] bg-[#6B1118] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#83161F] transition-colors"
            >
              View All {programmes.length || 11} Programmes <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. COMPACT ACADEMIC PATHWAYS + PRACTICAL INDUSTRY EXPOSURE
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 bg-[#FAFBFD] border-y border-[#ECEEF3]">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Academic Pathways
            </p>
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#0B1F3A]">
              How SAUT Arusha Prepares You
            </h2>
          </div>

          <div className="mt-5 sm:mt-8 border-b border-[#E2E5EC] flex justify-start sm:justify-center gap-5 sm:gap-14 overflow-x-auto no-scrollbar">
            {[
              { id: 'undergraduate' as const, label: 'Degrees (SAA01–SAAM01)' },
              { id: 'evening' as const, label: 'Evening Cert & Diploma' },
              { id: 'fees' as const, label: '2026/2027 Fees & HESLB' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`pb-2.5 sm:pb-3.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === t.id
                    ? 'border-[#6B1118] text-[#0B1F3A]'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-6 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-12 items-center">
            {activeTab === 'undergraduate' && (
              <>
                <div className="lg:col-span-5 space-y-2.5 sm:space-y-4">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B1118]">
                    Degree Programmes
                  </p>
                  <h3 className="text-lg sm:text-3xl font-bold text-[#0B1F3A] leading-snug sm:leading-tight">
                    Accredited Degrees in Law, Finance, Education &amp; Tourism.
                  </h3>
                  <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                    Pursue Bachelor of Arts with Education (SAA01), BSc in Tourism &amp; Hospitality (SAA02), Bachelor of Laws (SAA03), Bachelor of Accounting &amp; Finance (SAA04), or Master of Arts in Education Management (SAAM01).
                  </p>
                  <div className="pt-1">
                    <Link
                      to="/academics?level=undergraduate"
                      className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#6B1118] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#83161F]"
                    >
                      Explore Degrees <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
                <div className="lg:col-span-7 bg-[#EFF1F5] p-2.5 sm:p-7 card-radius">
                  <img
                    src="/images/saut/Law-Day.jpg"
                    alt="SAUT Arusha School of Law students with judicial officers"
                    className="w-full card-radius aspect-[16/9] max-h-44 sm:max-h-none object-cover shadow-sm"
                    loading="lazy"
                  />
                </div>
              </>
            )}

            {activeTab === 'evening' && (
              <>
                <div className="lg:col-span-5 space-y-2.5 sm:space-y-4">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B1118]">
                    Department of Business Studies
                  </p>
                  <h3 className="text-lg sm:text-3xl font-bold text-[#0B1F3A] leading-snug sm:leading-tight">
                    Flexible Evening Certificate &amp; Diploma Programmes.
                  </h3>
                  <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                    Our 1-year Certificates and 2-year Diplomas in Business Administration, Accountancy, and Law run as evening semester modules—offering a direct pathway to degree studies.
                  </p>
                  <div className="pt-1">
                    <Link
                      to="/academics?level=diploma"
                      className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#6B1118] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#83161F]"
                    >
                      View Evening Courses <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
                <div className="lg:col-span-7 bg-[#EFF1F5] p-2.5 sm:p-7 card-radius">
                  <img
                    src="/images/saut/IMG_0325-scaled.jpg"
                    alt="SAUT Arusha graduating students"
                    className="w-full card-radius aspect-[16/9] max-h-44 sm:max-h-none object-cover shadow-sm"
                    loading="lazy"
                  />
                </div>
              </>
            )}

            {activeTab === 'fees' && (
              <>
                <div className="lg:col-span-5 space-y-2.5 sm:space-y-4">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B1118]">
                    Financial Clarity
                  </p>
                  <h3 className="text-lg sm:text-3xl font-bold text-[#0B1F3A] leading-snug sm:leading-tight">
                    Transparent 2026/2027 Fees &amp; HESLB Student Loans.
                  </h3>
                  <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                    Year 1 total fees start from TSh 1,100,600 (USD 480) for Certificate, TSh 1,550,600 (USD 680) for Bachelor’s, and TSh 2,560,600 (USD 1,110) for MEM, plus TSh 50,400 NHIF capitation.
                  </p>
                  <div className="pt-1">
                    <Link
                      to="/admissions#fees"
                      className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#6B1118] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#83161F]"
                    >
                      View Complete Fee Table <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
                <div className="lg:col-span-7 bg-[#EFF1F5] p-2.5 sm:p-7 card-radius">
                  <img
                    src="/images/saut/IMG_5839-scaled.jpg"
                    alt="SAUT Arusha leadership convocation"
                    className="w-full card-radius aspect-[16/9] max-h-44 sm:max-h-none object-cover shadow-sm"
                    loading="lazy"
                  />
                </div>
              </>
            )}
          </div>

          {/* Practical Industry Exposure — Compact on Mobile */}
          <div className="mt-8 pt-8 border-t border-[#E2E5EC] sm:border-0 sm:pt-0 sm:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-12 items-center">
            <div className="lg:col-span-6 bg-[#EFF1F5] p-2.5 sm:p-7 card-radius order-2 lg:order-1">
              <img
                src="/images/saut/TourismLadies-1.jpg"
                alt="Tourism and Hospitality Management students showcasing cultural heritage at SAUT Arusha"
                className="w-full card-radius aspect-[16/9] max-h-44 sm:max-h-none object-cover shadow-sm"
                loading="lazy"
              />
            </div>
            <div className="lg:col-span-6 space-y-2.5 sm:space-y-4 order-1 lg:order-2 lg:pl-6">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B1118] sm:text-slate-400">
                Practical Industry Exposure
              </p>
              <h3 className="text-lg sm:text-3xl font-bold text-[#0B1F3A] leading-snug sm:leading-tight">
                Hands-On Learning in East Africa’s Tourism &amp; Judicial Capital.
              </h3>
              <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                From annual School of Law judicial engagements to Tourism &amp; Hospitality cultural exhibitions, SAUT Arusha connects classroom theory directly with Arusha’s institutional and hospitality sectors.
              </p>
              <div className="pt-1">
                <Link
                  to="/student-life"
                  className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#6B1118] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#83161F]"
                >
                  Explore Campus Life <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          6. CENTRE DIRECTOR QUOTE & PORTRAIT (ALWAYS VISIBLE ON MOBILE & DESKTOP)
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 lg:py-24 bg-white">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6 sm:mb-12">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Message from Leadership
            </p>
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#0B1F3A]">
              A Word from the Centre Director
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-12 items-center">
            {/* Director Portrait — Shown First on Mobile (Compact & Centered) and Right Column on Desktop */}
            <div className="md:col-span-5 md:order-2 flex items-center gap-4 md:justify-center bg-[#FAFBFD] md:bg-transparent p-3.5 md:p-0 rounded-lg border border-[#ECEEF3] md:border-0">
              <div className="relative p-1.5 sm:p-2 rounded-full border-2 border-[#6B1118]/25 bg-gradient-to-tr from-[#0B1F3A]/10 via-[#F6F7F9] to-[#C89B1E]/20 shrink-0">
                <img
                  src={director.portrait_url || '/images/saut/PIC-2.jpg'}
                  alt={director.full_name}
                  className="h-20 w-20 sm:h-56 sm:w-56 md:h-64 md:w-64 rounded-full object-cover object-top shadow-md"
                />
              </div>
              <div className="md:hidden min-w-0">
                <p className="text-xs font-bold text-[#0B1F3A] leading-snug">{director.full_name}</p>
                <p className="text-[11px] font-semibold text-[#6B1118] mt-0.5">{director.designation}</p>
                {director.qualifications && (
                  <p className="text-[10px] text-slate-500 mt-0.5">{director.qualifications}</p>
                )}
              </div>
            </div>

            <div className="md:col-span-7 md:order-1 space-y-3 sm:space-y-4">
              <span className="hidden sm:block text-5xl font-serif leading-none text-[#6B1118]" aria-hidden="true">
                “
              </span>
              <p className="text-xs sm:text-lg leading-relaxed text-slate-700 font-medium">
                “SAUT Arusha Centre has a friendly and welcoming environment where you experience the enthusiasm of a diverse university community. Our ethos of value-based education makes campus life feel like family life—equipping graduates to transform society locally and internationally.”
              </p>
              <div className="hidden md:block pt-2">
                <p className="text-sm font-bold text-[#0B1F3A]">{director.full_name}</p>
                <p className="text-xs font-semibold text-[#6B1118]">{director.designation}</p>
                {director.qualifications && (
                  <p className="text-[11px] text-slate-500 mt-0.5">{director.qualifications}</p>
                )}
              </div>
              <div className="pt-1 sm:pt-2 flex flex-wrap gap-4 text-xs font-bold">
                <Link to="/about#leadership" className="text-[#0B1F3A] hover:text-[#6B1118] underline">
                  Read Full Welcome Address →
                </Link>
                <a
                  href="/documents/Directors-Note.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#6B1118] hover:text-[#0B1F3A] underline"
                >
                  Signed Director’s Note (PDF)
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          7. COMPACT DIGITAL SERVICES GATEWAY (2x2 PORTAL GRID ON MOBILE)
      ==================================================================== */}
      <section className="w-full py-8 sm:py-16 bg-white border-t border-[#ECEEF3]">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-12 items-center">
            <div className="hidden sm:block lg:col-span-6 bg-[#EFF1F5] p-5 sm:p-7 card-radius">
              <img
                src="/images/saut/IMG_0325-scaled.jpg"
                alt="SAUT Arusha student community"
                className="w-full card-radius aspect-[16/9] object-cover"
                loading="lazy"
              />
            </div>

            <div className="lg:col-span-6 space-y-3.5 sm:space-y-5 lg:pl-4">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                University Portals
              </p>
              <h2 className="text-xl sm:text-3xl font-bold text-[#0B1F3A] leading-tight">
                Connected Digital Services for Students &amp; Staff.
              </h2>
              <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                Access all verified SAUT Arusha institutional systems directly from one secure gateway.
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
                {services.map((svc) => (
                  <a
                    key={svc.id}
                    href={svc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between card-radius border border-[#E6E8EE] bg-[#FAFBFD] px-3 py-2.5 sm:px-4 sm:py-3 hover:border-[#6B1118] hover:bg-white transition-colors"
                  >
                    <span className="text-[11px] sm:text-xs font-bold text-[#0B1F3A] group-hover:text-[#6B1118] truncate">
                      {svc.shortLabel}
                    </span>
                    <ExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-slate-400 group-hover:text-[#6B1118] shrink-0 ml-1" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          8. SCHOOLS & DEPARTMENTS (2x2 GRID ON MOBILE, 4-COLUMN ON DESKTOP)
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 bg-white border-t border-[#ECEEF3]">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-7 sm:mb-14">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Academic Structure
            </p>
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#0B1F3A]">
              Our Schools &amp; Departments
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 text-center">
            {departments.map((dept, idx) => {
              const Icon = DEPT_ICONS[idx % DEPT_ICONS.length];
              return (
                <Link
                  key={dept.id}
                  to={`/academics?department=${dept.slug}`}
                  className="group flex flex-col items-center p-2 sm:p-0"
                >
                  <div className="h-16 w-16 sm:h-28 sm:w-28 rounded-full bg-[#F6F7F9] border-2 border-[#E6E8EE] group-hover:border-[#6B1118] group-hover:bg-[#6B1118] flex items-center justify-center transition-all shadow-xs">
                    <Icon className="h-6 w-6 sm:h-10 sm:w-10 text-[#0B1F3A] group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="mt-2.5 sm:mt-5 text-xs sm:text-sm font-bold text-[#0B1F3A] group-hover:text-[#6B1118] transition-colors leading-snug">
                    {dept.name}
                  </h3>
                  <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-slate-500">{dept.faculty}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          9. COMPACT NEWS & EVENTS BAND
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 bg-[#F4F6F9] border-t border-[#E6E8EE]">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-6 mb-6 sm:mb-10">
            <div>
              <h2 className="text-xl sm:text-3xl font-bold text-[#0B1F3A]">
                News &amp; Announcements
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-lg leading-relaxed">
              Verified SAUT Arusha Centre admissions notices, academic updates, and upcoming events.
            </p>
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#6B1118] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#83161F] shrink-0 self-start md:self-auto"
            >
              Read All Articles
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-7">
            {news.map((article) => (
              <article
                key={article.id}
                className="card-radius bg-white border border-[#E6E8EE] overflow-hidden hover:shadow-md transition-shadow flex flex-row md:flex-col"
              >
                <Link
                  to={`/news/${article.slug}`}
                  className="block w-28 shrink-0 md:w-full md:h-52 bg-slate-100 overflow-hidden"
                >
                  <img
                    src={article.featured_image || '/images/saut/IMG_0325-scaled.jpg'}
                    alt={article.title}
                    className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </Link>
                <div className="p-3.5 sm:p-6 flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B1118] truncate">
                      {article.category} · <span className="text-slate-400 font-medium">{formatDate(article.published_at)}</span>
                    </p>
                    <h3 className="mt-1 sm:mt-2 text-xs sm:text-base font-bold text-[#0B1F3A] leading-snug hover:text-[#6B1118] transition-colors line-clamp-2">
                      <Link to={`/news/${article.slug}`}>{article.title}</Link>
                    </h3>
                    <p className="hidden sm:block mt-2 text-xs sm:text-sm text-slate-500 line-clamp-3 leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                  <Link
                    to={`/news/${article.slug}`}
                    className="mt-2 sm:mt-5 inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#0B1F3A] hover:text-[#6B1118]"
                  >
                    Read more <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {events.length > 0 && (
            <div className="mt-8 sm:mt-12 pt-6 sm:pt-10 border-t border-[#E2E5EC]">
              <div className="flex items-center justify-between mb-4 sm:mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0B1F3A] flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#6B1118]" /> Upcoming Campus Events
                </p>
                <Link to="/news#events" className="text-xs font-bold text-[#6B1118] hover:underline">
                  Full Calendar →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5">
                {events.map((ev) => (
                  <div key={ev.id} className="card-radius bg-white border border-[#E6E8EE] p-3.5 sm:p-5 flex items-start gap-3.5">
                    <div className="rounded-[1%] bg-[#0B1F3A] text-white px-2.5 py-1.5 sm:px-3 sm:py-2 text-center shrink-0 min-w-[46px] sm:min-w-[54px]">
                      <p className="text-[9px] sm:text-[10px] font-bold uppercase text-[#E8C55A]">
                        {new Date(ev.start_date).toLocaleDateString('en-US', { month: 'short' })}
                      </p>
                      <p className="text-sm sm:text-base font-extrabold leading-none mt-0.5">
                        {String(new Date(ev.start_date).getDate()).padStart(2, '0')}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-bold text-[#0B1F3A] leading-snug line-clamp-2">{ev.title}</h3>
                      <p className="mt-1 text-[11px] sm:text-xs text-slate-500 flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 text-[#6B1118] shrink-0" /> {ev.location}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
