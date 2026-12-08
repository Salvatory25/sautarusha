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
import { mergeHomepageContent } from '../lib/defaultHomepageContent';
import { FALLBACK_DIRECTOR, FALLBACK_EVENTS, FALLBACK_NEWS, FALLBACK_PROGRAMMES } from '../lib/fallbackData';
import { SeoHead } from '../components/SeoHead';
import { GraduationShowcaseSection } from '../components/GraduationShowcaseSection';
import type { NewsArticle, Programme, UniversityEvent } from '../types';

const DEPT_ICONS = [Scale, Building2, GraduationCap, Compass];

export function HomePage() {
  const { site } = useSite();
  const [programmes, setProgrammes] = useState<Programme[]>(FALLBACK_PROGRAMMES);
  const [progFilter, setProgFilter] = useState<string>('all');
  const [activeTabId, setActiveTabId] = useState<string>('undergraduate');
  const [news, setNews] = useState<NewsArticle[]>(FALLBACK_NEWS.slice(0, 3));
  const [events, setEvents] = useState<UniversityEvent[]>(FALLBACK_EVENTS.slice(0, 3));

  const inst = site?.settings?.institution;
  const director = site?.director || FALLBACK_DIRECTOR;
  const departments = site?.departments || [];
  const services = site?.settings?.external_services || [];
  const academicYear = inst?.academicYear || '2026/2027';

  const hp = useMemo(
    () => mergeHomepageContent(site?.settings?.homepage_content),
    [site?.settings?.homepage_content]
  );

  // Hero Floating Quick-Admissions Inquiry Card (wired directly to CRM via submitPublicInquiry)
  const [inquiry, setInquiry] = useState({
    full_name: '',
    email: '',
    phone: '',
    department: 'Admissions Office',
    programme_interest: '',
    subject: `${academicYear} Admissions Guidance Request`,
    message: '',
    consent: true,
    website: '', // honeypot
  });
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryResult, setInquiryResult] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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

  const activePathwayTab = useMemo(() => {
    return hp.pathways.tabs.find((t) => t.id === activeTabId) || hp.pathways.tabs[0];
  }, [hp.pathways.tabs, activeTabId]);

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
          `Prospective student inquiry regarding ${inquiry.programme_interest || inquiry.department} for ${academicYear} intake.`,
        website: inquiry.website,
      });
      setInquiryResult({ type: 'ok', text: res.message });
      setInquiry({
        full_name: '',
        email: '',
        phone: '',
        department: 'Admissions Office',
        programme_interest: '',
        subject: `${academicYear} Admissions Guidance Request`,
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
    name: inst?.name || 'St. Augustine University of Tanzania — Arusha Centre',
    alternateName: inst?.shortName || 'SAUT Arusha',
    url: 'https://sautarusha.ac.tz/',
    logo: `https://sautarusha.ac.tz${inst?.logoUrl || '/images/saut/logo.png'}`,
    email: inst?.emailGeneral || 'sautarusha@saut.ac.tz',
    telephone: inst?.phones?.[0] || '+255 768 669 696',
    address: {
      '@type': 'PostalAddress',
      streetAddress: inst?.physicalAddress || 'Ngarenaro Area, Father Babu 1 Street',
      postOfficeBoxNumber: inst?.postalAddress || 'P.O. Box 12385',
      addressLocality: 'Arusha',
      addressCountry: 'TZ',
    },
  };

  return (
    <>
      <SeoHead
        title={`${inst?.shortName || 'SAUT Arusha'} — ${inst?.name || 'St. Augustine University of Tanzania, Arusha Centre'}`}
        description={hp.hero.description}
        path="/"
        jsonLd={orgJsonLd}
      />

      {/* ====================================================================
          1. HERO WITH COMPACT MOBILE ADMISSIONS GUIDANCE CARD (CMS-DYNAMIC)
      ==================================================================== */}
      <section className="relative w-full bg-[#0B1F3A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={hp.hero.imageUrl || '/images/saut/IMG_0325-scaled.jpg'}
            alt={hp.hero.imageAlt}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071426]/92 via-[#0B1F3A]/80 to-[#0B1F3A]/60" />
        </div>

        <div className="relative w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 space-y-3.5 sm:space-y-6">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#E8C55A]">
                {hp.hero.eyebrow}
              </p>

              <h1 className="text-2xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.12] sm:leading-[1.08] tracking-tight text-white">
                {hp.hero.headline}
              </h1>

              <p className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                {hp.hero.description}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 pt-1">
                {hp.hero.primaryCtaExternal || /^https?:\/\//i.test(hp.hero.primaryCtaUrl) ? (
                  <a
                    href={hp.hero.primaryCtaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[1%] bg-white px-4 py-2.5 sm:px-6 sm:py-3 text-xs font-bold text-[#0B1F3A] hover:bg-[#F6F7F9] transition-colors shadow-sm"
                  >
                    {hp.hero.primaryCtaLabel}
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#6B1118]" />
                  </a>
                ) : (
                  <Link
                    to={hp.hero.primaryCtaUrl}
                    className="inline-flex items-center gap-1.5 rounded-[1%] bg-white px-4 py-2.5 sm:px-6 sm:py-3 text-xs font-bold text-[#0B1F3A] hover:bg-[#F6F7F9] transition-colors shadow-sm"
                  >
                    {hp.hero.primaryCtaLabel}
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#6B1118]" />
                  </Link>
                )}
                <Link
                  to={hp.hero.secondaryCtaUrl || '/academics'}
                  className="inline-flex items-center gap-1.5 rounded-[1%] border border-white/35 bg-white/10 backdrop-blur-xs px-4 py-2.5 sm:px-6 sm:py-3 text-xs font-bold text-white hover:bg-white/20 transition-colors"
                >
                  {hp.hero.secondaryCtaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Admissions Inquiry Card — Compact 2x2 Layout on Mobile, Full Stamp Card on Desktop */}
            <div className="lg:col-span-5">
              <div className="drop-shadow-[0_18px_36px_rgba(7,20,38,0.40)] max-w-md mx-auto lg:max-w-none">
                <div className="stamp-card text-[#141A24] p-4 sm:p-7 lg:p-8">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm sm:text-lg font-bold text-[#0B1F3A]">{hp.hero.inquiryTitle}</h2>
                    <span className="rounded bg-[#F6F7F9] px-2 py-0.5 text-[10px] font-bold text-[#6B1118] shrink-0">
                      {academicYear}
                    </span>
                  </div>
                  <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 leading-snug">
                    {hp.hero.inquirySubtitle}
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
          1B. 10TH GRADUATION CEREMONY 2026 — SLIDING PHOTO SHOWCASE (CMS-DYNAMIC)
      ==================================================================== */}
      {hp.graduationShowcase.enabled !== false && (
        <GraduationShowcaseSection
          badge={hp.graduationShowcase.badge}
          heading={hp.graduationShowcase.heading}
          description={hp.graduationShowcase.description}
          ctaLabel={hp.graduationShowcase.ctaLabel}
          ctaUrl={hp.graduationShowcase.ctaUrl || undefined}
          photos={hp.graduationShowcase.photos}
          autoPlayMs={hp.graduationShowcase.autoPlayMs || 4500}
        />
      )}

      {/* ====================================================================
          1C. CENTRE DIRECTOR QUOTE & PORTRAIT (DIRECTLY AFTER GRADUATION)
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 lg:py-24 bg-white border-b border-[#ECEEF3]">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6 sm:mb-12">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
              {hp.directorSection.eyebrow}
            </p>
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#0B1F3A]">
              {hp.directorSection.heading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-12 items-center">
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
                {(hp.directorSection.quoteOverride || director.welcome_message || director.bio).replace(/^[“"]+|[”"]+$/g, '')}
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
                {hp.directorSection.pdfUrl && (
                  <a
                    href={hp.directorSection.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#6B1118] hover:text-[#0B1F3A] underline"
                  >
                    {hp.directorSection.pdfLabel || 'Signed Director’s Note (PDF)'}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. ABOUT SPLIT + COMPACT 2x2 MOBILE PILLARS (CMS-DYNAMIC)
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 lg:py-24 bg-white">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-12 xl:gap-16 items-center">
            <div className="lg:col-span-5 space-y-3 sm:space-y-5">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#6B1118]">
                {hp.aboutSplit.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold text-[#0B1F3A] leading-tight">
                {hp.aboutSplit.heading}
              </h2>
              <p className="text-xs sm:text-base leading-relaxed text-slate-600">
                {hp.aboutSplit.body}
              </p>
              <div className="pt-0.5">
                <Link
                  to={hp.aboutSplit.ctaUrl || '/about'}
                  className="inline-flex items-center gap-2 rounded-[1%] bg-[#6B1118] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#83161F] transition-colors"
                >
                  {hp.aboutSplit.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 relative sm:pb-8">
              <div className="overflow-hidden card-radius bg-[#F6F7F9]">
                <img
                  src={hp.aboutSplit.imageUrl || '/images/saut/IMG_5839-scaled.jpg'}
                  alt={hp.aboutSplit.imageAlt}
                  className="w-full aspect-[16/9] max-h-52 sm:max-h-none object-cover"
                  loading="lazy"
                />
              </div>
              {hp.aboutSplit.quoteBox && (
                <div className="mt-2.5 sm:mt-0 sm:absolute sm:bottom-0 sm:right-6 bg-[#6B1118] text-white p-3.5 sm:p-6 card-radius shadow-lg sm:max-w-sm">
                  <p className="text-xs sm:text-sm font-semibold leading-snug">{hp.aboutSplit.quoteBox}</p>
                </div>
              )}
            </div>
          </div>

          {/* 2x2 Grid on Mobile -> 4 Columns on Desktop */}
          <div className="mt-8 sm:mt-16 pt-6 sm:pt-10 border-t border-[#ECEEF3] grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-8">
            {hp.aboutSplit.pillars.map((item, idx) => (
              <div
                key={`${item.eyebrow}-${idx}`}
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
          3. COMPACT INSTITUTIONAL STATS BANNER (CMS-DYNAMIC)
      ==================================================================== */}
      <section className="w-full bg-gradient-to-r from-[#5E0E15] via-[#6B1118] to-[#0B1F3A] text-white">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-7 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8C55A]">
              {hp.metricsBanner.eyebrow} · {academicYear}
            </p>
            <h2 className="mt-1 sm:mt-2 text-lg sm:text-3xl font-bold text-white">
              {hp.metricsBanner.heading}
            </h2>
            <div className="mt-4 sm:mt-7 grid grid-cols-4 gap-2 sm:gap-6">
              {hp.metricsBanner.stats.map((st, idx) => (
                <div key={`${st.label}-${idx}`}>
                  <p className="text-lg sm:text-3xl font-extrabold text-white">{st.value}</p>
                  <p className="text-[10px] sm:text-[11px] text-slate-200 mt-0.5">{st.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <a
              href={hp.metricsBanner.pdfUrl || '/documents/SAUT-ARUSHA-CENTRE-FEES-STRUCTURE-2026-2027.pdf'}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-full bg-white/10 border border-white/20 pr-5 pl-1.5 py-1.5 hover:bg-white/20 transition-colors"
            >
              <span className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white text-[#6B1118] shadow-sm">
                <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-white">{hp.metricsBanner.pdfLabel}</p>
                <p className="text-[10px] text-slate-200">{hp.metricsBanner.pdfSublabel}</p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* ====================================================================
          4. FILTERABLE ACADEMIC PROGRAMMES GRID (CMS-DYNAMIC)
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 lg:py-24 bg-white">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
              {hp.programmesSection.eyebrow}
            </p>
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#0B1F3A]">
              {hp.programmesSection.heading}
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
              {hp.programmesSection.ctaLabel} ({programmes.length || 11}) <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. COMPACT ACADEMIC PATHWAYS + PRACTICAL INDUSTRY EXPOSURE (CMS-DYNAMIC)
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 bg-[#FAFBFD] border-y border-[#ECEEF3]">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
              {hp.pathways.eyebrow}
            </p>
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#0B1F3A]">
              {hp.pathways.heading}
            </h2>
          </div>

          <div className="mt-5 sm:mt-8 border-b border-[#E2E5EC] flex justify-start sm:justify-center gap-5 sm:gap-14 overflow-x-auto no-scrollbar">
            {hp.pathways.tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTabId(t.id)}
                className={`pb-2.5 sm:pb-3.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                  activePathwayTab?.id === t.id
                    ? 'border-[#6B1118] text-[#0B1F3A]'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                {t.tabLabel}
              </button>
            ))}
          </div>

          {activePathwayTab && (
            <div className="mt-6 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-12 items-center">
              <div className="lg:col-span-5 space-y-2.5 sm:space-y-4">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B1118]">
                  {activePathwayTab.eyebrow}
                </p>
                <h3 className="text-lg sm:text-3xl font-bold text-[#0B1F3A] leading-snug sm:leading-tight">
                  {activePathwayTab.title}
                </h3>
                <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                  {activePathwayTab.body}
                </p>
                <div className="pt-1">
                  <Link
                    to={activePathwayTab.ctaUrl || '/academics'}
                    className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#6B1118] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#83161F]"
                  >
                    {activePathwayTab.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-7 bg-[#EFF1F5] p-2.5 sm:p-7 card-radius">
                <img
                  src={activePathwayTab.imageUrl || '/images/saut/Law-Day.jpg'}
                  alt={activePathwayTab.imageAlt}
                  className="w-full card-radius aspect-[16/9] max-h-44 sm:max-h-none object-cover shadow-sm"
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {/* Practical Industry Exposure — Compact on Mobile */}
          <div className="mt-8 pt-8 border-t border-[#E2E5EC] sm:border-0 sm:pt-0 sm:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-12 items-center">
            <div className="lg:col-span-6 bg-[#EFF1F5] p-2.5 sm:p-7 card-radius order-2 lg:order-1">
              <img
                src={hp.pathways.industrySplit.imageUrl || '/images/saut/TourismLadies-1.jpg'}
                alt={hp.pathways.industrySplit.imageAlt}
                className="w-full card-radius aspect-[16/9] max-h-44 sm:max-h-none object-cover shadow-sm"
                loading="lazy"
              />
            </div>
            <div className="lg:col-span-6 space-y-2.5 sm:space-y-4 order-1 lg:order-2 lg:pl-6">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B1118] sm:text-slate-400">
                {hp.pathways.industrySplit.eyebrow}
              </p>
              <h3 className="text-lg sm:text-3xl font-bold text-[#0B1F3A] leading-snug sm:leading-tight">
                {hp.pathways.industrySplit.title}
              </h3>
              <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                {hp.pathways.industrySplit.body}
              </p>
              <div className="pt-1">
                <Link
                  to={hp.pathways.industrySplit.ctaUrl || '/student-life'}
                  className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#6B1118] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#83161F]"
                >
                  {hp.pathways.industrySplit.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          7. COMPACT DIGITAL SERVICES GATEWAY (CMS-DYNAMIC)
      ==================================================================== */}
      <section className="w-full py-8 sm:py-16 bg-white border-t border-[#ECEEF3]">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-12 items-center">
            <div className="hidden sm:block lg:col-span-6 bg-[#EFF1F5] p-5 sm:p-7 card-radius">
              <img
                src={hp.portalsSection.imageUrl || '/images/saut/IMG_0325-scaled.jpg'}
                alt={hp.portalsSection.imageAlt}
                className="w-full card-radius aspect-[16/9] object-cover"
                loading="lazy"
              />
            </div>

            <div className="lg:col-span-6 space-y-3.5 sm:space-y-5 lg:pl-4">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                {hp.portalsSection.eyebrow}
              </p>
              <h2 className="text-xl sm:text-3xl font-bold text-[#0B1F3A] leading-tight">
                {hp.portalsSection.heading}
              </h2>
              <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                {hp.portalsSection.body}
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
          8. SCHOOLS & DEPARTMENTS (CMS-DYNAMIC)
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 bg-white border-t border-[#ECEEF3]">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-7 sm:mb-14">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
              {hp.departmentsSection.eyebrow}
            </p>
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#0B1F3A]">
              {hp.departmentsSection.heading}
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
          9. COMPACT NEWS & EVENTS BAND (CMS-DYNAMIC)
      ==================================================================== */}
      <section className="w-full py-10 sm:py-20 bg-[#F4F6F9] border-t border-[#E6E8EE]">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-6 mb-6 sm:mb-10">
            <div>
              <h2 className="text-xl sm:text-3xl font-bold text-[#0B1F3A]">
                {hp.newsSection.heading}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-lg leading-relaxed">
              {hp.newsSection.subtitle}
            </p>
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#6B1118] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#83161F] shrink-0 self-start md:self-auto"
            >
              {hp.newsSection.ctaLabel}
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
