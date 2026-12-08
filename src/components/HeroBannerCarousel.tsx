import React, { useEffect, useState } from 'react';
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

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % totalSlides);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const email = inst?.emailGeneral || 'sautarusha@saut.ac.tz';
  const phone = inst?.phones?.[0] || '+255 768 669 696';
  const motto = inst?.motto || 'Building the City of God';

  return (
    <section
      aria-label="SAUT Arusha Featured Banners"
      className="relative w-full bg-[#00449E] text-white overflow-hidden"
    >
      {/* Left / Right Subtle Banner Chevrons */}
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
        <div className="relative w-full shrink-0 bg-gradient-to-br from-[#0052B4] via-[#0047A3] to-[#003580] flex flex-col justify-between min-h-[450px] lg:min-h-[500px]">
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
          <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-12 lg:px-16 pt-7 sm:pt-9 pb-7 flex-1 flex flex-col justify-center">
            {/* Top-Left Crest + University Name + Gold/White Square Divider */}
            <div className="flex items-center gap-4 mb-6 sm:mb-8">
              <div className="flex items-center gap-3 shrink-0">
                <div className="h-11 w-11 sm:h-13 sm:w-13 rounded-full bg-white p-0.5 shadow-md overflow-hidden">
                  <img
                    src="/images/saut/saut-crest.png"
                    alt="SAUT Official Crest"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="leading-tight">
                  <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                    ST. AUGUSTINE UNIVERSITY
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] text-blue-100">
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
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Graduates Showcase Photo */}
              <div className="lg:col-span-5 order-2 lg:order-1">
                <div className="relative mx-auto max-w-md lg:max-w-none overflow-hidden rounded-xl border-2 border-white/25 shadow-[0_24px_54px_rgba(0,22,64,0.45)] bg-[#002E6E]">
                  <img
                    src={hero.imageUrl || '/images/saut/IMG_0325-scaled.jpg'}
                    alt={hero.imageAlt}
                    className="w-full aspect-[4/3] object-cover object-top"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#003580]/85 to-transparent"
                  />
                </div>
              </div>

              {/* Right: Giant Gold + White Display Headline & Info Strip */}
              <div className="lg:col-span-7 order-1 lg:order-2 space-y-5 sm:space-y-6">
                <div className="space-y-1.5">
                  <p className="text-2xl sm:text-4xl lg:text-[2.75rem] font-black uppercase tracking-tight leading-none text-[#F5B400] drop-shadow-xs">
                    {hero.eyebrow || 'WELCOME TO THE'}
                  </p>
                  <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-black uppercase tracking-tight leading-[1.04] text-white drop-shadow-xs">
                    {hero.headline || '10TH GRADUATION CEREMONY'}
                  </h1>
                </div>

                {/* 3-Column Highlights Row (Cluster 1 / Cluster 2 / Time & Venue) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-1">
                  <div className="space-y-2">
                    <span className="inline-block bg-[#F5B400] text-[#003580] px-3 py-1 text-xs font-black uppercase tracking-wider shadow-xs">
                      {hero.highlight1Badge || '10TH CONGREGATION'}
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-white leading-relaxed">
                      {hero.highlight1Text || 'Class of 2026 · Law, Business, Education & Tourism'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="inline-block bg-[#F5B400] text-[#003580] px-3 py-1 text-xs font-black uppercase tracking-wider shadow-xs">
                      {hero.highlight2Badge || `${academicYear} INTAKE`}
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-white leading-relaxed">
                      {hero.highlight2Text || 'Certificate · Diploma · Bachelor’s & Master’s'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 text-sm sm:text-base font-extrabold text-white">
                      <Clock className="h-4 w-4 text-white shrink-0" />
                      <span>{hero.timeLabel || '8:00 AM'}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="inline-block rounded-md bg-white px-4 py-1 text-xs font-black uppercase tracking-widest text-[#0047A3] shadow-xs">
                        VENUE:
                      </span>
                      <p className="text-xs sm:text-sm font-black uppercase tracking-wide text-[#F5B400] leading-snug">
                        {hero.venueLabel || 'NGARENARO CAMPUS, ARUSHA'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Signature Bottom Bar (White Social/Web Strip + Gold University Motto Ribbon) */}
          <div className="relative z-10 w-full mt-2">
            <div className="max-w-7xl mx-auto px-5 sm:px-12 lg:px-16">
              <span className="inline-block rounded-t bg-[#F5B400] px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#003580]">
                FOLLOW US
              </span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 bg-white text-[#003580] px-5 sm:px-12 lg:pl-16 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#0052B4]" /> www.sautarusha.ac.tz
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#0052B4]" /> {email}
                </span>
              </div>
              <div className="lg:col-span-7 bg-[#F5B400] text-[#002E6E] px-5 sm:px-10 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold">
                <span>
                  Transform Your Future at SAUT Arusha{' '}
                  <span className="mx-2 opacity-50">|</span> “{motto}”
                </span>
                <span className="hidden sm:inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#003580]/40 text-[10px] font-black">
                  1
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================
            BANNER 2: CALL FOR APPLICATIONS 2026/2027 (Matches Sample #1)
        ================================================================ */}
        <div className="relative w-full shrink-0 bg-gradient-to-br from-[#062C7A] via-[#093B9E] to-[#052366] flex flex-col justify-between min-h-[450px] lg:min-h-[500px]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.09]" style={GEOMETRIC_BG_STYLE} />

          <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-12 lg:px-16 pt-7 sm:pt-9 pb-7 flex-1 flex flex-col justify-center">
            {/* Top-Left White Crest Pill + Title + Gold/White Square Divider */}
            <div className="flex items-center gap-4 mb-6 sm:mb-8">
              <div className="inline-flex items-center gap-2.5 rounded-full bg-white px-3.5 py-1.5 shadow-md shrink-0">
                <img
                  src="/images/saut/saut-crest.png"
                  alt="SAUT Official Crest"
                  className="h-9 w-9 object-contain"
                />
                <span className="text-[11px] font-black uppercase tracking-wider text-[#062C7A] pr-1">
                  SAUT ARUSHA
                </span>
              </div>
              <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-white shrink-0">
                ADMISSIONS {academicYear}
              </p>
              <div className="hidden md:flex flex-1 max-w-sm items-center gap-2" aria-hidden="true">
                <span className="h-px flex-1 bg-white/40" />
                <span className="h-2.5 w-2.5 bg-[#F5B400]" />
                <span className="h-2.5 w-2.5 bg-white" />
                <span className="h-px flex-1 bg-white/40" />
              </div>
            </div>

            {/* 3-Column Composition: Photo | Speech-Bubble Callout | Apply & Inquiries Box */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
              {/* Left: Scholars Photo */}
              <div className="lg:col-span-4 hidden lg:block">
                <div className="overflow-hidden rounded-xl border-2 border-white/25 shadow-2xl bg-[#041D54]">
                  <img
                    src="/images/saut/IMG_5839-scaled.jpg"
                    alt="SAUT Arusha Centre academic scholars"
                    className="w-full aspect-[4/3.4] object-cover object-top"
                  />
                </div>
              </div>

              {/* Center: Signature White Speech-Bubble Box + Gold Track Subtitle */}
              <div className="lg:col-span-5 space-y-4">
                <div className="relative rounded-2xl bg-white px-7 py-5 sm:py-6 shadow-2xl">
                  <p className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-[#062C7A] leading-[1.06] tracking-tight text-center">
                    Call for
                    <br />
                    Applications
                  </p>
                  {/* Speech-Bubble Pointer Triangle */}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-3 right-12 h-6 w-6 rotate-45 bg-white"
                  />
                </div>

                <div className="pt-2 flex items-center justify-center sm:justify-start gap-2.5">
                  <span className="hidden sm:inline-block h-1 w-10 bg-[#F5B400]/70 rounded-full" />
                  <p className="text-lg sm:text-xl font-black text-[#F5B400] tracking-tight">
                    {academicYear} Academic Intake
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <span className="inline-block bg-white text-[#062C7A] px-3.5 py-1.5 text-xs sm:text-sm font-extrabold shrink-0 self-start">
                    Study Tracks
                  </span>
                  <p className="text-xs sm:text-sm italic text-blue-100 leading-snug">
                    Law (LLB), Accounting &amp; Finance, Education, Tourism &amp; Hospitality
                  </p>
                </div>

                <p className="text-xs sm:text-sm font-bold text-[#60C5FF] leading-snug">
                  “Certificate, Diploma, Bachelor’s &amp; Master’s — HESLB &amp; Evening Programmes Available”
                </p>
              </div>

              {/* Right: Corner-Bracketed Online Application Card + Inquiries Strip */}
              <div className="lg:col-span-3 flex flex-col items-stretch sm:items-center lg:items-stretch gap-3.5">
                <div className="relative p-4 rounded-lg border-2 border-white/30 bg-white/10 backdrop-blur-xs text-center space-y-2.5">
                  <p className="text-[11px] font-black uppercase tracking-wider text-[#F5B400]">
                    APPLY ONLINE (OAS)
                  </p>
                  <p className="text-xs text-blue-100 leading-snug">
                    Submit your application directly via our official Online Application System.
                  </p>
                  <a
                    href={hero.primaryCtaUrl || 'https://oas.sautarusha.ac.tz/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-white px-4 py-2.5 text-xs font-black uppercase tracking-wide text-[#062C7A] hover:bg-[#F5B400] transition-colors shadow-sm"
                  >
                    {hero.primaryCtaLabel || 'Apply Online'}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <span className="flex-1 rounded-md bg-white px-2.5 py-1.5 text-center text-[11px] font-extrabold text-[#062C7A]">
                    TCU Accredited
                  </span>
                  <span className="flex-1 rounded-md border border-white/40 px-2.5 py-1.5 text-center text-[11px] font-extrabold text-[#F5B400]">
                    HESLB Loans
                  </span>
                </div>

                <div className="rounded-md bg-[#F5B400] px-3.5 py-2.5 text-[#062C7A] text-[11px] leading-snug">
                  <p className="font-black uppercase flex items-center gap-1.5">
                    <Phone className="h-3 w-3 shrink-0" /> For Inquiries:
                  </p>
                  <p className="font-bold mt-0.5 truncate">{email}</p>
                  <p className="font-bold">{phone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Strip */}
          <div className="relative z-10 w-full bg-white text-[#062C7A] px-5 sm:px-12 lg:px-16 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
            <div className="flex flex-wrap items-center gap-4">
              <span className="rounded bg-[#F5B400] px-2.5 py-0.5 text-[10px] font-black uppercase text-[#062C7A]">
                FOLLOW US
              </span>
              <span>www.sautarusha.ac.tz</span>
              <span>oas.sautarusha.ac.tz</span>
              <span>{email}</span>
            </div>
            <span className="hidden sm:inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#062C7A]/30 text-[10px] font-black">
              2
            </span>
          </div>
        </div>

        {/* ================================================================
            BANNER 3: VALUE-BASED EDUCATION & PRACTICAL EXCELLENCE (Matches Sample #3)
        ================================================================ */}
        <div className="relative w-full shrink-0 bg-gradient-to-br from-[#052E78] via-[#073A94] to-[#042159] flex flex-col justify-between min-h-[450px] lg:min-h-[500px]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.08]" style={GEOMETRIC_BG_STYLE} />

          <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-12 lg:px-16 pt-7 sm:pt-9 pb-7 flex-1 flex flex-col justify-center">
            {/* Top Centered SAUT Crest + Institution Title */}
            <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
              <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-white p-0.5 shadow-md overflow-hidden mb-2">
                <img
                  src="/images/saut/saut-crest.png"
                  alt="SAUT Official Crest"
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="text-xs sm:text-sm font-black uppercase tracking-[0.14em] text-white">
                ST. AUGUSTINE UNIVERSITY OF TANZANIA
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-200">
                ARUSHA CENTRE
              </p>
              <div className="mt-2 flex items-center gap-2 w-48" aria-hidden="true">
                <span className="h-px flex-1 bg-white/40" />
                <span className="h-2 w-2 bg-[#F5B400]" />
                <span className="h-2 w-2 bg-white" />
                <span className="h-px flex-1 bg-white/40" />
              </div>
            </div>

            {/* 2-Column Composition: Left Lightbulb + Two-Tone Title | Right White Theme Box + Gold Icon Info */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Golden Lightbulb Emblem + Bold Two-Tone Title + Blue Year Pill */}
              <div className="lg:col-span-6 space-y-5">
                <div className="flex items-center gap-4 sm:gap-5">
                  <div className="hidden sm:flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-[#F5B400]/50 bg-[#F5B400]/10 text-[#F5B400] shadow-inner">
                    <Lightbulb className="h-12 w-12 stroke-[1.75]" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-[1.08] text-white">
                      Academic Excellence &amp;
                      <span className="block text-[#F5B400]">Practical Innovation</span>
                    </h2>
                    <span className="inline-block bg-gradient-to-r from-[#0066CC] to-[#00A8E8] px-4 py-1.5 text-lg sm:text-2xl font-black tracking-wide text-white shadow-md">
                      (SAUT ARUSHA {academicYear})
                    </span>
                  </div>
                </div>

                {/* Centered Tagline with Gold Side Lines */}
                <div className="flex items-center gap-3 pt-1">
                  <span className="h-px flex-1 bg-[#F5B400]/60" />
                  <div className="text-center text-xs text-blue-100 leading-snug">
                    <p className="font-semibold">Transform Your Future at SAUT Arusha</p>
                    <p className="font-extrabold text-white">“{motto}”</p>
                  </div>
                  <span className="h-px flex-1 bg-[#F5B400]/60" />
                </div>
              </div>

              {/* Right: Signature White Rounded Theme Card + Gold Icon Schedule & Location */}
              <div className="lg:col-span-6 space-y-5">
                <div className="rounded-l-2xl rounded-tr-2xl bg-white p-5 sm:p-6 shadow-2xl flex flex-col sm:flex-row sm:items-start gap-3.5">
                  <span className="inline-block rounded-md bg-[#052E78] px-3.5 py-1.5 text-xs font-black uppercase tracking-wider text-white shrink-0 self-start">
                    Mission:
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-[#052E78] leading-relaxed">
                    “Equipping ethical, competent graduates in Law, Accounting &amp; Finance, Education, and Tourism &amp; Hospitality to transform society locally and internationally.”
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5B400] text-[#052E78] shadow-md">
                      <Calendar className="h-5 w-5" />
                    </span>
                    <div className="text-xs sm:text-sm leading-snug">
                      <p className="font-extrabold text-white">{academicYear} Intake Open</p>
                      <p className="text-blue-200 text-xs">Day &amp; Evening Modules</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5B400] text-[#052E78] shadow-md">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <div className="text-xs sm:text-sm leading-snug">
                      <p className="font-extrabold text-white">Ngarenaro Campus</p>
                      <p className="text-blue-200 text-xs">Arusha City, Tanzania</p>
                    </div>
                  </div>
                </div>

                <div className="pt-1">
                  <Link
                    to={hero.secondaryCtaUrl || '/academics'}
                    className="inline-flex items-center gap-2 rounded-md bg-[#F5B400] px-5 py-2.5 text-xs font-black uppercase tracking-wide text-[#052E78] hover:bg-[#ffd046] transition-colors shadow-sm"
                  >
                    {hero.secondaryCtaLabel || 'Explore All Programmes'}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Signature Gold Bottom Bar */}
          <div className="relative z-10 w-full bg-[#F5B400] text-[#052E78] px-5 sm:px-12 lg:px-16 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" /> www.sautarusha.ac.tz
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> {email}
              </span>
            </div>
            <span className="hidden sm:inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#052E78]/40 text-[10px] font-black">
              3
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
