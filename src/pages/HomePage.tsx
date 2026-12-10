import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  Phone,
  Scale,
  Compass,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { apiRequest, formatDate, formatTsh, levelLabel } from '../lib/api';
import { mergeHomepageContent } from '../lib/defaultHomepageContent';
import { FALLBACK_DIRECTOR, FALLBACK_EVENTS, FALLBACK_NEWS, FALLBACK_PROGRAMMES } from '../lib/fallbackData';
import { SeoHead } from '../components/SeoHead';
import { HeroBannerCarousel } from '../components/HeroBannerCarousel';
import { GraduationShowcaseSection } from '../components/GraduationShowcaseSection';
import { AnimatedStatValue } from '../components/AnimatedStatValue';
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
          1. AUTO-SLIDING 3-BANNER UNIVERSITY HERO CAROUSEL (ADMIN DESIGN)
      ==================================================================== */}
      <HeroBannerCarousel hero={hp.hero} inst={inst} academicYear={academicYear} />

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
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#003580]">
              {hp.directorSection.heading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-12 items-center">
            <div className="md:col-span-5 md:order-2 flex items-center gap-4 md:justify-center bg-[#FAFBFD] md:bg-transparent p-3.5 md:p-0 rounded-lg border border-[#ECEEF3] md:border-0">
              <div className="relative p-1.5 sm:p-2 rounded-full border-2 border-[#0052B4]/25 bg-gradient-to-tr from-[#003580]/10 via-[#F6F7F9] to-[#F5B400]/20 shrink-0">
                <img
                  src={director.portrait_url || '/images/saut/PIC-2.jpg'}
                  alt={director.full_name}
                  className="h-20 w-20 sm:h-56 sm:w-56 md:h-64 md:w-64 rounded-full object-cover object-top shadow-md"
                />
              </div>
              <div className="md:hidden min-w-0">
                <p className="text-xs font-bold text-[#003580] leading-snug">{director.full_name}</p>
                <p className="text-[11px] font-semibold text-[#0052B4] mt-0.5">{director.designation}</p>
                {director.qualifications && (
                  <p className="text-[10px] text-slate-500 mt-0.5">{director.qualifications}</p>
                )}
              </div>
            </div>

            <div className="md:col-span-7 md:order-1 space-y-3 sm:space-y-4">
              <span className="hidden sm:block text-5xl font-serif leading-none text-[#0052B4]" aria-hidden="true">
                “
              </span>
              <p className="text-xs sm:text-lg leading-relaxed text-slate-700 font-medium">
                {(hp.directorSection.quoteOverride || director.welcome_message || director.bio).replace(/^[“"]+|[”"]+$/g, '')}
              </p>
              <div className="hidden md:block pt-2">
                <p className="text-sm font-bold text-[#003580]">{director.full_name}</p>
                <p className="text-xs font-semibold text-[#0052B4]">{director.designation}</p>
                {director.qualifications && (
                  <p className="text-[11px] text-slate-500 mt-0.5">{director.qualifications}</p>
                )}
              </div>
              <div className="pt-1 sm:pt-2 flex flex-wrap gap-4 text-xs font-bold">
                <Link to="/about#leadership" className="text-[#003580] hover:text-[#0052B4] underline">
                  Read Full Welcome Address →
                </Link>
                {hp.directorSection.pdfUrl && (
                  <a
                    href={hp.directorSection.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0052B4] hover:text-[#003580] underline"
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
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#0052B4]">
                {hp.aboutSplit.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold text-[#003580] leading-tight">
                {hp.aboutSplit.heading}
              </h2>
              <p className="text-xs sm:text-base leading-relaxed text-slate-600">
                {hp.aboutSplit.body}
              </p>
              <div className="pt-0.5">
                <Link
                  to={hp.aboutSplit.ctaUrl || '/about'}
                  className="inline-flex items-center gap-2 rounded-[1%] bg-[#0052B4] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#0066CC] transition-colors"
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
                <div className="mt-2.5 sm:mt-0 sm:absolute sm:bottom-0 sm:right-6 bg-[#0052B4] text-white p-3.5 sm:p-6 card-radius shadow-lg sm:max-w-sm">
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
                className="rounded-md sm:rounded-none bg-[#FAFBFD] sm:bg-transparent border border-[#ECEEF3] sm:border-0 sm:border-l-2 sm:border-[#ECEEF3] p-3 sm:p-0 sm:pl-5 hover:border-[#0052B4] transition-colors"
              >
                <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.16em] text-[#0052B4] sm:text-slate-400">
                  {item.eyebrow}
                </p>
                <h3 className="mt-1 text-xs sm:text-sm font-bold text-[#003580]">{item.title}</h3>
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
      <section className="w-full bg-gradient-to-r from-[#003580] via-[#0052B4] to-[#003580] text-white">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-7 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F5B400]">
              {hp.metricsBanner.eyebrow} · {academicYear}
            </p>
            <h2 className="mt-1 sm:mt-2 text-lg sm:text-3xl font-bold text-white">
              {hp.metricsBanner.heading}
            </h2>
            <div className="mt-4 sm:mt-7 grid grid-cols-4 gap-2 sm:gap-6">
              {hp.metricsBanner.stats.map((st, idx) => (
                <div key={`${st.label}-${idx}`}>
                  <AnimatedStatValue
                    value={st.value}
                    durationMs={1400 + idx * 150}
                    className="text-lg sm:text-3xl font-extrabold text-white"
                  />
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
              <span className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white text-[#0052B4] shadow-sm">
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
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#003580]">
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
                      ? 'bg-[#0052B4] text-white'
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
                    <span className="absolute top-2 right-2 rounded bg-[#003580]/90 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-[#F5B400]">
                      {prog.tcu_code}
                    </span>
                  )}
                </div>
                <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
                  <h3 className="text-xs sm:text-base font-bold text-[#003580] group-hover:text-[#0052B4] transition-colors leading-snug line-clamp-2">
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
              className="inline-flex items-center gap-2 rounded-[1%] bg-[#0052B4] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0066CC] transition-colors"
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
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#003580]">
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
                    ? 'border-[#0052B4] text-[#003580]'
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
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#0052B4]">
                  {activePathwayTab.eyebrow}
                </p>
                <h3 className="text-lg sm:text-3xl font-bold text-[#003580] leading-snug sm:leading-tight">
                  {activePathwayTab.title}
                </h3>
                <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                  {activePathwayTab.body}
                </p>
                <div className="pt-1">
                  <Link
                    to={activePathwayTab.ctaUrl || '/academics'}
                    className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#0052B4] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#0066CC]"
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
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#0052B4] sm:text-slate-400">
                {hp.pathways.industrySplit.eyebrow}
              </p>
              <h3 className="text-lg sm:text-3xl font-bold text-[#003580] leading-snug sm:leading-tight">
                {hp.pathways.industrySplit.title}
              </h3>
              <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                {hp.pathways.industrySplit.body}
              </p>
              <div className="pt-1">
                <Link
                  to={hp.pathways.industrySplit.ctaUrl || '/student-life'}
                  className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#0052B4] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#0066CC]"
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
              <h2 className="text-xl sm:text-3xl font-bold text-[#003580] leading-tight">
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
                    className="group flex items-center justify-between card-radius border border-[#E6E8EE] bg-[#FAFBFD] px-3 py-2.5 sm:px-4 sm:py-3 hover:border-[#0052B4] hover:bg-white transition-colors"
                  >
                    <span className="text-[11px] sm:text-xs font-bold text-[#003580] group-hover:text-[#0052B4] truncate">
                      {svc.shortLabel}
                    </span>
                    <ExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-slate-400 group-hover:text-[#0052B4] shrink-0 ml-1" />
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
            <h2 className="mt-1 sm:mt-2 text-2xl sm:text-4xl font-bold text-[#003580]">
              {hp.departmentsSection.heading}
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 text-center">
            {departments.map((dept, idx) => {
              const Icon = DEPT_ICONS[idx % DEPT_ICONS.length];
              return (
                <div key={dept.id} className="group flex flex-col items-center p-2 sm:p-0">
                  <Link
                    to={`/academics?department=${dept.slug}`}
                    className="flex flex-col items-center"
                  >
                    <div className="h-16 w-16 sm:h-28 sm:w-28 rounded-full bg-[#F6F7F9] border-2 border-[#E6E8EE] group-hover:border-[#0052B4] group-hover:bg-[#0052B4] flex items-center justify-center transition-all shadow-xs">
                      <Icon className="h-6 w-6 sm:h-10 sm:w-10 text-[#003580] group-hover:text-white transition-colors" />
                    </div>
                    <h3 className="mt-2.5 sm:mt-5 text-xs sm:text-sm font-bold text-[#003580] group-hover:text-[#0052B4] transition-colors leading-snug">
                      {dept.name}
                    </h3>
                    <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-slate-500">{dept.faculty}</p>
                  </Link>
                  {dept.head_name && (
                    <p className="mt-1.5 text-[10px] sm:text-[11px] font-semibold text-[#003580]">
                      HOD: {dept.head_name}
                    </p>
                  )}
                  {dept.contact_phone && (
                    <a
                      href={`tel:${dept.contact_phone.replace(/\s+/g, '')}`}
                      className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#F4F7FC] border border-[#DCE6F5] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#0052B4] hover:bg-[#0052B4] hover:text-white transition-colors"
                    >
                      <Phone className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" />
                      <span>{dept.contact_phone}</span>
                    </a>
                  )}
                </div>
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
              <h2 className="text-xl sm:text-3xl font-bold text-[#003580]">
                {hp.newsSection.heading}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-lg leading-relaxed">
              {hp.newsSection.subtitle}
            </p>
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 rounded-[1%] bg-[#0052B4] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-[#0066CC] shrink-0 self-start md:self-auto"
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
                    <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#0052B4] truncate">
                      {article.category} · <span className="text-slate-400 font-medium">{formatDate(article.published_at)}</span>
                    </p>
                    <h3 className="mt-1 sm:mt-2 text-xs sm:text-base font-bold text-[#003580] leading-snug hover:text-[#0052B4] transition-colors line-clamp-2">
                      <Link to={`/news/${article.slug}`}>{article.title}</Link>
                    </h3>
                    <p className="hidden sm:block mt-2 text-xs sm:text-sm text-slate-500 line-clamp-3 leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                  <Link
                    to={`/news/${article.slug}`}
                    className="mt-2 sm:mt-5 inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#003580] hover:text-[#0052B4]"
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
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#003580] flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#0052B4]" /> Upcoming Campus Events
                </p>
                <Link to="/news#events" className="text-xs font-bold text-[#0052B4] hover:underline">
                  Full Calendar →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5">
                {events.map((ev) => (
                  <div key={ev.id} className="card-radius bg-white border border-[#E6E8EE] p-3.5 sm:p-5 flex items-start gap-3.5">
                    <div className="rounded-[1%] bg-[#003580] text-white px-2.5 py-1.5 sm:px-3 sm:py-2 text-center shrink-0 min-w-[46px] sm:min-w-[54px]">
                      <p className="text-[9px] sm:text-[10px] font-bold uppercase text-[#F5B400]">
                        {new Date(ev.start_date).toLocaleDateString('en-US', { month: 'short' })}
                      </p>
                      <p className="text-sm sm:text-base font-extrabold leading-none mt-0.5">
                        {String(new Date(ev.start_date).getDate()).padStart(2, '0')}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-bold text-[#003580] leading-snug line-clamp-2">{ev.title}</h3>
                      <p className="mt-1 text-[11px] sm:text-xs text-slate-500 flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 text-[#0052B4] shrink-0" /> {ev.location}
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
