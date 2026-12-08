import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  Lightbulb,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import type { HomepageContent, InstitutionSettings } from '../types';

interface HeroBannerCarouselProps {
  hero: HomepageContent['hero'];
  inst?: InstitutionSettings | null;
  academicYear: string;
}

const GEOMETRIC_BG_STYLE: React.CSSProperties = {
  backgroundImage:
    'radial-gradient(circle at 18% 25%, rgba(255,255,255,0.42) 0%, transparent 45%), repeating-linear-gradient(60deg, rgba(255,255,255,0.32) 0, rgba(255,255,255,0.32) 1px, transparent 1px, transparent 40px), repeating-linear-gradient(-60deg, rgba(255,255,255,0.22) 0, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 40px)',
};

export function HeroBannerCarousel({ hero, inst, academicYear }: HeroBannerCarouselProps) {
  const totalSlides = 3;
  const [activeIdx, setActiveIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % totalSlides);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      setActiveIdx((prev) => (diff > 0 ? (prev + 1) % totalSlides : (prev - 1 + totalSlides) % totalSlides));
    }
    touchStartX.current = null;
  };

  const email = inst?.emailGeneral || 'sautarusha@saut.ac.tz';
  const phone = inst?.phones?.[0] || '+255 768 669 696';
  const motto = inst?.motto || 'Building the City of God';

  return (
    <section
      aria-label="SAUT Arusha Featured Banners"
      className="relative w-full bg-[#00449E] text-white overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Left / Right Subtle Banner Chevrons (Desktop/Tablet) */}
      <button
        type="button"
        onClick={() => setActiveIdx((prev) => (prev - 1 + totalSlides) % totalSlides)}
        aria-label="Previous hero banner"
        className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center rounded-full text-white/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
      >
        <ChevronLeft className="h-7 w-7" />
      </button>
      <button
        type="button"
        onClick={() => setActiveIdx((prev) => (prev + 1) % totalSlides)}
        aria-label="Next hero banner"
        className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-30 h-11 w-11 items-center justify-center rounded-full text-white/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
      >
        <ChevronRight className="h-7 w-7" />
      </button>

      {/* Horizontal Auto-Sliding Track (Left to Right) */}
      <div
        className="flex transition-transform duration-700 ease-in-out will-change-transform"
        style={{ transform: `translateX(-${activeIdx * 100}%)` }}
      >
        {/* ================================================================
            BANNER 1: 10TH GRADUATION CEREMONY 2026 (Matches Sample #2)
        ================================================================ */}
        <div className="relative w-full shrink-0 bg-gradient-to-br from-[#0052B4] via-[#0047A3] to-[#003580] flex flex-col justify-between sm:min-h-[460px] lg:min-h-[500px]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.09]" style={GEOMETRIC_BG_STYLE} />

          {/* Faint Campus Backdrop Blend on Left */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[46%] opacity-15">
            <img
              src={hero.imageUrl || '/images/saut/IMG_0325-scaled.jpg'}
              alt=""
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#003580]/55 via-[#0047A3]/80 to-[#0047A3]" />
          </div>

          {/* Main Banner Content */}
          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-12 lg:px-16 pt-5 sm:pt-9 pb-5 sm:pb-7 flex-1 flex flex-col justify-center">
            {/* Top-Left Crest + University Name + Gold/White Square Divider */}
            <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-8">
              <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                <div className="h-9 w-9 sm:h-13 sm:w-13 rounded-full bg-white p-0.5 shadow-md overflow-hidden">
                  <img
                    src="/images/saut/saut-crest.png"
                    alt="SAUT Official Crest"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="leading-tight">
                  <p className="text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-white">
                    ST. AUGUSTINE UNIVERSITY
                  </p>
                  <p className="text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-blue-100">
                    OF TANZANIA · ARUSHA CENTRE
                  </p>
                </div>
              </div>
              <div className="hidden md:flex flex-1 max-w-md items-center gap-2 ml-2" aria-hidden="true">
                <span className="h-px flex-1 bg-white/45" />
                <span className="h-2.5 w-2.5 bg-[#F5B400]" />
                <span className="h-2.5 w-2.5 bg-white" />
                <span className="h-px flex-1 bg-white/45" />
              </div>
            </div>

            {/* 2-Column Composition */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center">
              {/* Left: Graduates Showcase Photo */}
              <div className="lg:col-span-5 order-2 lg:order-1">
                <div className="relative mx-auto max-w-md lg:max-w-none overflow-hidden rounded-xl border-2 border-white/25 shadow-[0_18px_40px_rgba(0,22,64,0.45)] bg-[#002E6E]">
                  <img
                    src={hero.imageUrl || '/images/saut/IMG_0325-scaled.jpg'}
                    alt={hero.imageAlt}
                    className="w-full aspect-[16/9] sm:aspect-[4/3] max-h-44 sm:max-h-none object-cover object-top"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#003580]/85 to-transparent"
                  />
                </div>
              </div>

              {/* Right: Giant Gold + White Display Headline & Info Strip */}
              <div className="lg:col-span-7 order-1 lg:order-2 space-y-4 sm:space-y-6">
                <div className="space-y-1">
                  <p className="text-lg sm:text-4xl lg:text-[2.75rem] font-black uppercase tracking-tight leading-none text-[#F5B400] drop-shadow-xs">
                    {hero.eyebrow || 'WELCOME TO THE'}
                  </p>
                  <h1 className="text-2xl sm:text-5xl lg:text-[3.35rem] font-black uppercase tracking-tight leading-[1.06] sm:leading-[1.04] text-white drop-shadow-xs">
                    {hero.headline || '10TH GRADUATION CEREMONY'}
                  </h1>
                </div>

                {/* Highlights Row — 2-col compact on mobile, 3-col on tablet/desktop */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5 pt-0.5">
                  <div className="space-y-1.5">
                    <span className="inline-block bg-[#F5B400] text-[#003580] px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs font-black uppercase tracking-wider shadow-xs">
                      {hero.highlight1Badge || '10TH CONGREGATION'}
                    </span>
                    <p className="text-[11px] sm:text-sm font-semibold text-white leading-snug sm:leading-relaxed">
                      {hero.highlight1Text || 'Class of 2026 · Law, Business, Education & Tourism'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-block bg-[#F5B400] text-[#003580] px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs font-black uppercase tracking-wider shadow-xs">
                      {hero.highlight2Badge || `${academicYear} INTAKE`}
                    </span>
                    <p className="text-[11px] sm:text-sm font-semibold text-white leading-snug sm:leading-relaxed">
                      {hero.highlight2Text || 'Certificate · Diploma · Bachelor’s & Master’s'}
                    </p>
                  </div>

                  <div className="col-span-2 sm:col-span-1 flex sm:block items-center justify-between gap-3 pt-1 sm:pt-0 border-t border-white/15 sm:border-0 sm:space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs sm:text-base font-extrabold text-white shrink-0">
                      <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#F5B400] sm:text-white shrink-0" />
                      <span>{hero.timeLabel || '8:00 AM'}</span>
                    </div>
                    <div className="flex sm:block items-center gap-2 sm:space-y-1 min-w-0">
                      <span className="inline-block rounded bg-white px-2.5 sm:px-4 py-0.5 sm:py-1 text-[10px] sm:text-xs font-black uppercase tracking-widest text-[#0047A3] shadow-xs shrink-0">
                        VENUE:
                      </span>
                      <p className="text-[11px] sm:text-sm font-black uppercase tracking-wide text-[#F5B400] leading-tight truncate sm:whitespace-normal">
                        {hero.venueLabel || 'NGARENARO CAMPUS, ARUSHA'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Signature Bottom Bar */}
          <div className="relative z-10 w-full mt-1">
            <div className="hidden sm:block max-w-7xl mx-auto px-5 sm:px-12 lg:px-16">
              <span className="inline-block rounded-t bg-[#F5B400] px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#003580]">
                FOLLOW US
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="hidden sm:flex lg:col-span-5 bg-white text-[#003580] px-5 sm:px-12 lg:pl-16 py-2.5 flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#0052B4]" /> www.sautarusha.ac.tz
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#0052B4]" /> {email}
                </span>
              </div>
              <div className="lg:col-span-7 bg-[#F5B400] text-[#002E6E] px-4 sm:px-10 py-2 sm:py-2.5 flex items-center justify-between gap-2 text-[11px] sm:text-sm font-extrabold">
                <span className="truncate">
                  Transform Your Future at SAUT Arusha{' '}
                  <span className="mx-1.5 opacity-50">|</span> “{motto}”
                </span>
                <span className="inline-flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#003580]/40 text-[10px] font-black">
                  1
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================
            BANNER 2: CALL FOR APPLICATIONS 2026/2027 (Matches Sample #1)
        ================================================================ */}
        <div className="relative w-full shrink-0 bg-gradient-to-br from-[#062C7A] via-[#093B9E] to-[#052366] flex flex-col justify-between sm:min-h-[460px] lg:min-h-[500px]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.09]" style={GEOMETRIC_BG_STYLE} />

          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-12 lg:px-16 pt-5 sm:pt-9 pb-5 sm:pb-7 flex-1 flex flex-col justify-center">
            {/* Top-Left White Crest Pill + Title */}
            <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-md shrink-0">
                <img
                  src="/images/saut/saut-crest.png"
                  alt="SAUT Official Crest"
                  className="h-7 w-7 sm:h-9 sm:w-9 object-contain"
                />
                <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#062C7A] pr-1">
                  SAUT ARUSHA
                </span>
              </div>
              <p className="text-[11px] sm:text-sm font-extrabold uppercase tracking-[0.12em] text-white shrink-0">
                ADMISSIONS {academicYear}
              </p>
              <div className="hidden md:flex flex-1 max-w-sm items-center gap-2" aria-hidden="true">
                <span className="h-px flex-1 bg-white/40" />
                <span className="h-2.5 w-2.5 bg-[#F5B400]" />
                <span className="h-2.5 w-2.5 bg-white" />
                <span className="h-px flex-1 bg-white/40" />
              </div>
            </div>

            {/* 3-Column Composition */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-8 items-center">
              {/* Left: Scholars Photo (Desktop) */}
              <div className="lg:col-span-4 hidden lg:block">
                <div className="overflow-hidden rounded-xl border-2 border-white/25 shadow-2xl bg-[#041D54]">
                  <img
                    src="/images/saut/IMG_5839-scaled.jpg"
                    alt="SAUT Arusha Centre academic scholars"
                    className="w-full aspect-[4/3.4] object-cover object-top"
                  />
                </div>
              </div>

              {/* Center: Signature White Speech-Bubble Box */}
              <div className="lg:col-span-5 space-y-3 sm:space-y-4">
                <div className="relative rounded-2xl bg-white px-5 sm:px-7 py-3.5 sm:py-6 shadow-2xl">
                  <p className="text-2xl sm:text-4xl lg:text-[2.6rem] font-black text-[#062C7A] leading-[1.06] tracking-tight text-center">
                    Call for
                    <br />
                    Applications
                  </p>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-2.5 right-10 sm:right-12 h-5 w-5 sm:h-6 sm:w-6 rotate-45 bg-white"
                  />
                </div>

                <div className="pt-1.5 flex items-center justify-center sm:justify-start gap-2.5">
                  <span className="hidden sm:inline-block h-1 w-10 bg-[#F5B400]/70 rounded-full" />
                  <p className="text-base sm:text-xl font-black text-[#F5B400] tracking-tight">
                    {academicYear} Academic Intake
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className="inline-block bg-white text-[#062C7A] px-3 py-1 text-[11px] sm:text-sm font-extrabold shrink-0 self-start">
                    Study Tracks
                  </span>
                  <p className="text-[11px] sm:text-sm italic text-blue-100 leading-snug">
                    Law (LLB), Accounting &amp; Finance, Education, Tourism &amp; Hospitality
                  </p>
                </div>

                <p className="hidden sm:block text-xs sm:text-sm font-bold text-[#60C5FF] leading-snug">
                  “Certificate, Diploma, Bachelor’s &amp; Master’s — HESLB &amp; Evening Programmes Available”
                </p>
              </div>

              {/* Right: Online Application Card + Inquiries */}
              <div className="lg:col-span-3 flex flex-col gap-2.5 sm:gap-3.5">
                <div className="p-3.5 sm:p-4 rounded-lg border border-white/30 bg-white/10 backdrop-blur-xs text-center space-y-2">
                  <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#F5B400]">
                    APPLY ONLINE (OAS)
                  </p>
                  <a
                    href={hero.primaryCtaUrl || 'https://oas.sautarusha.ac.tz/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-white px-4 py-2 sm:py-2.5 text-xs font-black uppercase tracking-wide text-[#062C7A] hover:bg-[#F5B400] transition-colors shadow-sm"
                  >
                    {hero.primaryCtaLabel || 'Apply Online'}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <span className="rounded-md bg-white px-2 py-1.5 text-center text-[10px] sm:text-[11px] font-extrabold text-[#062C7A]">
                    TCU Accredited
                  </span>
                  <span className="rounded-md border border-white/40 px-2 py-1.5 text-center text-[10px] sm:text-[11px] font-extrabold text-[#F5B400]">
                    HESLB Loans
                  </span>
                </div>

                <div className="rounded-md bg-[#F5B400] px-3 py-2 text-[#062C7A] text-[11px] flex sm:block items-center justify-between gap-2">
                  <p className="font-black uppercase flex items-center gap-1 shrink-0">
                    <Phone className="h-3 w-3 shrink-0" /> Inquiries:
                  </p>
                  <p className="font-bold truncate">{phone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Strip */}
          <div className="relative z-10 w-full bg-white text-[#062C7A] px-4 sm:px-12 lg:px-16 py-2 sm:py-2.5 flex items-center justify-between gap-2 text-[11px] font-bold">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <span className="rounded bg-[#F5B400] px-2 py-0.5 text-[10px] font-black uppercase text-[#062C7A] shrink-0">
                FOLLOW US
              </span>
              <span className="truncate">www.sautarusha.ac.tz</span>
              <span className="hidden sm:inline">{email}</span>
            </div>
            <span className="inline-flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#062C7A]/30 text-[10px] font-black">
              2
            </span>
          </div>
        </div>

        {/* ================================================================
            BANNER 3: VALUE-BASED EDUCATION & PRACTICAL EXCELLENCE (Matches Sample #3)
        ================================================================ */}
        <div className="relative w-full shrink-0 bg-gradient-to-br from-[#052E78] via-[#073A94] to-[#042159] flex flex-col justify-between sm:min-h-[460px] lg:min-h-[500px]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.08]" style={GEOMETRIC_BG_STYLE} />

          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-12 lg:px-16 pt-5 sm:pt-9 pb-5 sm:pb-7 flex-1 flex flex-col justify-center">
            {/* Top Centered SAUT Crest + Institution Title */}
            <div className="flex flex-col items-center text-center mb-4 sm:mb-8">
              <div className="h-10 w-10 sm:h-14 sm:w-14 rounded-full bg-white p-0.5 shadow-md overflow-hidden mb-1.5 sm:mb-2">
                <img
                  src="/images/saut/saut-crest.png"
                  alt="SAUT Official Crest"
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="text-[11px] sm:text-sm font-black uppercase tracking-[0.12em] text-white">
                ST. AUGUSTINE UNIVERSITY OF TANZANIA
              </p>
              <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-200">
                ARUSHA CENTRE
              </p>
              <div className="mt-1.5 flex items-center gap-2 w-40 sm:w-48" aria-hidden="true">
                <span className="h-px flex-1 bg-white/40" />
                <span className="h-2 w-2 bg-[#F5B400]" />
                <span className="h-2 w-2 bg-white" />
                <span className="h-px flex-1 bg-white/40" />
              </div>
            </div>

            {/* 2-Column Composition */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center">
              {/* Left: Lightbulb Emblem + Bold Two-Tone Title + Blue Year Pill */}
              <div className="lg:col-span-6 space-y-3.5 sm:space-y-5">
                <div className="flex items-center gap-3.5 sm:gap-5">
                  <div className="flex h-14 w-14 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-full border-2 border-[#F5B400]/50 bg-[#F5B400]/10 text-[#F5B400]">
                    <Lightbulb className="h-7 w-7 sm:h-12 sm:w-12 stroke-[1.75]" />
                  </div>
                  <div className="space-y-1 sm:space-y-1.5">
                    <h2 className="text-xl sm:text-4xl font-black tracking-tight leading-[1.08] text-white">
                      Academic Excellence &amp;
                      <span className="block text-[#F5B400]">Practical Innovation</span>
                    </h2>
                    <span className="inline-block bg-gradient-to-r from-[#0066CC] to-[#00A8E8] px-3 sm:px-4 py-1 sm:py-1.5 text-sm sm:text-2xl font-black tracking-wide text-white shadow-md">
                      (SAUT ARUSHA {academicYear})
                    </span>
                  </div>
                </div>

                {/* Centered Tagline with Gold Side Lines */}
                <div className="hidden sm:flex items-center gap-3 pt-1">
                  <span className="h-px flex-1 bg-[#F5B400]/60" />
                  <div className="text-center text-xs text-blue-100 leading-snug">
                    <p className="font-semibold">Transform Your Future at SAUT Arusha</p>
                    <p className="font-extrabold text-white">“{motto}”</p>
                  </div>
                  <span className="h-px flex-1 bg-[#F5B400]/60" />
                </div>
              </div>

              {/* Right: White Mission Card + Gold Icon Schedule & Location */}
              <div className="lg:col-span-6 space-y-3.5 sm:space-y-5">
                <div className="rounded-l-2xl rounded-tr-2xl bg-white p-3.5 sm:p-6 shadow-2xl flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-3.5">
                  <span className="inline-block rounded-md bg-[#052E78] px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-wider text-white shrink-0 self-start">
                    Mission:
                  </span>
                  <p className="text-[11px] sm:text-sm font-bold text-[#052E78] leading-relaxed">
                    “Equipping ethical, competent graduates in Law, Accounting &amp; Finance, Education, and Tourism &amp; Hospitality to transform society locally and internationally.”
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="flex items-center gap-2.5 sm:gap-3.5">
                    <span className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5B400] text-[#052E78] shadow-md">
                      <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
                    </span>
                    <div className="text-[11px] sm:text-sm leading-snug min-w-0">
                      <p className="font-extrabold text-white truncate">{academicYear} Open</p>
                      <p className="text-blue-200 text-[10px] sm:text-xs truncate">Day &amp; Evening</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 sm:gap-3.5">
                    <span className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5B400] text-[#052E78] shadow-md">
                      <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
                    </span>
                    <div className="text-[11px] sm:text-sm leading-snug min-w-0">
                      <p className="font-extrabold text-white truncate">Ngarenaro</p>
                      <p className="text-blue-200 text-[10px] sm:text-xs truncate">Arusha, Tanzania</p>
                    </div>
                  </div>
                </div>

                <div>
                  <Link
                    to={hero.secondaryCtaUrl || '/academics'}
                    className="inline-flex items-center gap-2 rounded-md bg-[#F5B400] px-4 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-black uppercase tracking-wide text-[#052E78] hover:bg-[#ffd046] transition-colors shadow-sm"
                  >
                    {hero.secondaryCtaLabel || 'Explore All Programmes'}
                    <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Signature Gold Bottom Bar */}
          <div className="relative z-10 w-full bg-[#F5B400] text-[#052E78] px-4 sm:px-12 lg:px-16 py-2 sm:py-2.5 flex items-center justify-between gap-2 text-[11px] font-extrabold">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <span className="inline-flex items-center gap-1.5 truncate">
                <Globe className="h-3.5 w-3.5 shrink-0" /> www.sautarusha.ac.tz
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 shrink-0" /> {email}
              </span>
            </div>
            <span className="inline-flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#052E78]/40 text-[10px] font-black">
              3
            </span>
          </div>
        </div>
      </div>

      {/* Subtle Mobile Swipe Indicator Bar */}
      <div className="sm:hidden flex items-center justify-center gap-1.5 py-2 bg-[#002E6E]">
        {[0, 1, 2].map((idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveIdx(idx)}
            aria-label={`View banner ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === activeIdx ? 'w-6 bg-[#F5B400]' : 'w-1.5 bg-white/35'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
