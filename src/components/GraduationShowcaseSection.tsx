import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';

export interface GraduationPhoto {
  id: string;
  src: string;
  fallbackSrc?: string;
  alt: string;
  caption: string;
  tag?: string;
}

/**
 * 10th Graduation Ceremony 2026 — Photo Gallery List
 * --------------------------------------------------
 * Drop your official 2026 graduation photos into:
 *   public/images/saut/graduation-2026/
 * Named grad-1.jpg, grad-2.jpg, grad-3.jpg, etc. (or update the `src` paths below).
 * Existing campus photos are configured as automatic fallbacks until your new photos are added.
 */
export const DEFAULT_GRADUATION_PHOTOS: GraduationPhoto[] = [
  {
    id: 'grad-2026-1',
    src: '/images/saut/graduation-2026/grad-1.jpg',
    fallbackSrc: '/images/saut/IMG_0325-scaled.jpg',
    alt: 'SAUT Arusha 10th Graduation Ceremony 2026 — Academic Procession',
    caption: 'Academic Procession & Opening of the 10th Congregation',
    tag: 'Procession',
  },
  {
    id: 'grad-2026-2',
    src: '/images/saut/graduation-2026/grad-2.jpg',
    fallbackSrc: '/images/saut/IMG_5839-scaled.jpg',
    alt: 'SAUT Arusha 10th Graduation Ceremony 2026 — Conferral of Degrees',
    caption: 'Conferral of Bachelor’s, Master’s, Diploma & Certificate Awards',
    tag: 'Conferral',
  },
  {
    id: 'grad-2026-3',
    src: '/images/saut/graduation-2026/grad-3.jpg',
    fallbackSrc: '/images/saut/Law-Day.jpg',
    alt: 'SAUT Arusha 10th Graduation Ceremony 2026 — Celebrating Graduates',
    caption: 'Graduands Celebrating a Milestone of Excellence in Arusha',
    tag: 'Class of 2026',
  },
  {
    id: 'grad-2026-4',
    src: '/images/saut/graduation-2026/grad-4.jpg',
    fallbackSrc: '/images/saut/PIC-2.jpg',
    alt: 'SAUT Arusha 10th Graduation Ceremony 2026 — Faculty & Leadership',
    caption: 'University Leadership, Senate & Distinguished Guests',
    tag: 'Leadership',
  },
  {
    id: 'grad-2026-5',
    src: '/images/saut/graduation-2026/grad-5.jpg',
    fallbackSrc: '/images/saut/TourismLadies-1.jpg',
    alt: 'SAUT Arusha 10th Graduation Ceremony 2026 — Family & Alumni Joy',
    caption: 'Joyful Moments with Family, Friends & New SAUT Alumni',
    tag: 'Celebration',
  },
];

interface GraduationShowcaseSectionProps {
  badge?: string;
  heading?: string;
  description?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  photos?: GraduationPhoto[];
  autoPlayMs?: number;
}

export function GraduationShowcaseSection({
  badge = '10TH GRADUATION • 2026',
  heading = 'Celebrating Our 10th Graduation Ceremony 2026',
  description = 'Relive the proudest moments from St. Augustine University of Tanzania — Arusha Centre’s 10th Graduation Ceremony. From the academic procession and conferral of degrees to joyful celebrations with family, faculty, and friends, every frame honors dedication, faith, and academic excellence.',
  ctaLabel = 'Explore Graduation Gallery',
  ctaUrl,
  photos = DEFAULT_GRADUATION_PHOTOS,
  autoPlayMs = 4500,
}: GraduationShowcaseSectionProps) {
  const slides = photos.length > 0 ? photos : DEFAULT_GRADUATION_PHOTOS;
  const total = slides.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Smooth auto-sliding (pauses on hover, manual pause, or open lightbox)
  useEffect(() => {
    if (isPaused || lightboxOpen || total <= 1) return;
    const timer = window.setInterval(goNext, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [isPaused, lightboxOpen, total, autoPlayMs, goNext]);

  // Keyboard navigation when lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, goNext, goPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  const getSlideSrc = (slide: GraduationPhoto) => {
    if (failedSrcs[slide.id] && slide.fallbackSrc) return slide.fallbackSrc;
    return slide.src;
  };

  const handleImageError = (slide: GraduationPhoto) => {
    if (!failedSrcs[slide.id] && slide.fallbackSrc) {
      setFailedSrcs((prev) => ({ ...prev, [slide.id]: true }));
    }
  };

  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;
  const activeSlide = slides[activeIndex];

  return (
    <section
      aria-label="10th Graduation Ceremony 2026 Photo Showcase"
      className="w-full py-16 sm:py-20 lg:py-28 bg-white border-b border-[#ECEEF3] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
          {/* ==============================================================
              LEFT: 3D STACKED / COVERFLOW PORTRAIT PHOTO SLIDER
          ============================================================== */}
          <div
            className="lg:col-span-6 flex flex-col items-center"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div
              className="relative w-full max-w-[460px] h-[380px] sm:h-[450px] flex items-center justify-center select-none"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                const isPrev = idx === prevIndex && total > 1;
                const isNext = idx === nextIndex && total > 2;

                let positionClasses =
                  'opacity-0 scale-75 translate-x-0 z-0 pointer-events-none';

                if (isActive) {
                  positionClasses =
                    'opacity-100 scale-100 translate-x-0 z-20 cursor-pointer shadow-[0_24px_54px_rgba(11,31,58,0.24)]';
                } else if (isPrev) {
                  positionClasses =
                    'opacity-80 scale-[0.84] -translate-x-[48%] sm:-translate-x-[54%] z-10 cursor-pointer hover:opacity-95 shadow-lg';
                } else if (isNext) {
                  positionClasses =
                    'opacity-80 scale-[0.84] translate-x-[48%] sm:translate-x-[54%] z-10 cursor-pointer hover:opacity-95 shadow-lg';
                }

                return (
                  <div
                    key={slide.id}
                    role="button"
                    tabIndex={isActive || isPrev || isNext ? 0 : -1}
                    aria-label={
                      isActive
                        ? `View full photo: ${slide.caption}`
                        : isPrev
                          ? 'Previous graduation photo'
                          : isNext
                            ? 'Next graduation photo'
                            : slide.caption
                    }
                    onClick={() => {
                      if (isActive) setLightboxOpen(true);
                      else if (isPrev) goPrev();
                      else if (isNext) goNext();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isActive) setLightboxOpen(true);
                        else if (isPrev) goPrev();
                        else if (isNext) goNext();
                      }
                    }}
                    className={`group absolute w-[225px] sm:w-[275px] md:w-[295px] aspect-[3/4] overflow-hidden bg-[#F6F7F9] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${positionClasses}`}
                  >
                    <img
                      src={getSlideSrc(slide)}
                      alt={slide.alt}
                      onError={() => handleImageError(slide)}
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                      loading={isActive ? 'eager' : 'lazy'}
                    />

                    {/* Soft frost veil on flanking side cards (matches inspiration depth) */}
                    {!isActive && (
                      <div
                        className="absolute inset-0 bg-white/25 backdrop-blur-[0.5px] transition-opacity duration-500"
                        aria-hidden="true"
                      />
                    )}

                    {/* Subtle caption overlay on active card */}
                    {isActive && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071426]/90 via-[#071426]/45 to-transparent p-4 pt-12 text-white">
                        <div className="flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            {slide.tag && (
                              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8C55A]">
                                {slide.tag}
                              </span>
                            )}
                            <p className="mt-0.5 text-xs sm:text-[13px] font-semibold leading-snug line-clamp-2">
                              {slide.caption}
                            </p>
                          </div>
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-xs text-white opacity-80 group-hover:opacity-100 group-hover:bg-[#6B1118] transition-all"
                            aria-hidden="true"
                          >
                            <Maximize2 className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Signature Accent Dot at top-right of center card (from design inspiration) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 sm:top-5 right-[calc(50%-130px)] sm:right-[calc(50%-160px)] md:right-[calc(50%-170px)] z-30 h-4 w-4 rounded-full bg-[#0B1F3A] ring-4 ring-white shadow-sm"
              />
            </div>

            {/* Clean Slider Controls Row */}
            <div className="mt-5 flex items-center gap-4">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous graduation photo"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ECEEF3] bg-white text-[#0B1F3A] hover:border-[#6B1118] hover:bg-[#6B1118] hover:text-white transition-colors shadow-xs cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Select graduation photo">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIndex}
                    aria-label={`Slide ${idx + 1}: ${slide.caption}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeIndex
                        ? 'w-7 bg-[#6B1118]'
                        : 'w-2 bg-slate-300 hover:bg-[#0B1F3A]/50'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next graduation photo"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ECEEF3] bg-white text-[#0B1F3A] hover:border-[#6B1118] hover:bg-[#6B1118] hover:text-white transition-colors shadow-xs cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-[#0B1F3A] transition-colors cursor-pointer"
                title={isPaused ? 'Play slideshow' : 'Pause slideshow'}
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* ==============================================================
              RIGHT: EDITORIAL CONTENT (PILL BADGE, HEADLINE, COPY, PILL CTA)
          ============================================================== */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6 lg:pl-6">
            {/* Outlined Pill Eyebrow Badge */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#0B1F3A]/30 bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B1F3A]">
                <GraduationCap className="h-3.5 w-3.5 text-[#6B1118]" aria-hidden="true" />
                {badge}
              </span>
            </div>

            {/* Bold Modern Headline */}
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#0B1F3A] leading-[1.12] tracking-tight">
              {heading}
            </h2>

            {/* Supporting Narrative */}
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              {description}
            </p>

            {/* Primary Pill CTA Button + Subtle Photo Counter */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              {ctaUrl ? (
                <Link
                  to={ctaUrl}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#0B1F3A] px-7 py-3.5 text-xs sm:text-sm font-bold text-white hover:bg-[#6B1118] transition-colors shadow-sm"
                >
                  {ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#0B1F3A] px-7 py-3.5 text-xs sm:text-sm font-bold text-white hover:bg-[#6B1118] transition-colors shadow-sm cursor-pointer"
                >
                  {ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              <span className="text-xs font-semibold text-slate-400">
                Photo {String(activeIndex + 1).padStart(2, '0')} of{' '}
                {String(total).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ==============================================================
          FULLSCREEN LIGHTBOX MODAL FOR VIEWING GRADUATION PHOTOS
      ============================================================== */}
      {lightboxOpen && activeSlide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="10th Graduation Ceremony 2026 Photo Viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/92 backdrop-blur-sm p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo viewer"
              className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#6B1118] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative w-full overflow-hidden rounded-md bg-black/40 shadow-2xl">
              <img
                src={getSlideSrc(activeSlide)}
                alt={activeSlide.alt}
                onError={() => handleImageError(activeSlide)}
                className="max-h-[75vh] w-full object-contain mx-auto"
              />

              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-[#6B1118] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-[#6B1118] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 w-full text-white px-1">
              <div>
                {activeSlide.tag && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8C55A]">
                    {activeSlide.tag} · 10th Graduation 2026
                  </span>
                )}
                <p className="text-sm font-semibold text-white">{activeSlide.caption}</p>
              </div>
              <span className="text-xs text-slate-300 shrink-0">
                {activeIndex + 1} / {total}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
