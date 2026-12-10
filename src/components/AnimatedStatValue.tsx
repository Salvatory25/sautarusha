import { useEffect, useRef, useState } from 'react';

interface AnimatedStatValueProps {
  value: string;
  durationMs?: number;
  className?: string;
}

/**
 * Smoothly animates numeric stat strings (e.g. "11", "4", "2,000+", "4 Tiers")
 * from 0 up to their target value when scrolled into view.
 */
export function AnimatedStatValue({
  value,
  durationMs = 1500,
  className = '',
}: AnimatedStatValueProps) {
  const match = value.match(/^([^0-9]*)([\d,]+)(.*)$/);
  const prefix = match ? match[1] : '';
  const rawNumber = match ? match[2] : '';
  const suffix = match ? match[3] : '';
  const target = rawNumber ? Number(rawNumber.replace(/,/g, '')) : NaN;
  const hasCommas = rawNumber.includes(',');

  const [displayValue, setDisplayValue] = useState<string>(() =>
    !Number.isNaN(target) ? `${prefix}0${suffix}` : value
  );
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (Number.isNaN(target)) {
      setDisplayValue(value);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayValue(value);
      setHasStarted(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, value]);

  useEffect(() => {
    if (!hasStarted || Number.isNaN(target)) return;

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      // Smooth cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      const formatted = hasCommas ? current.toLocaleString('en-US') : String(current);
      setDisplayValue(`${prefix}${formatted}${suffix}`);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [hasStarted, target, durationMs, hasCommas, prefix, suffix, value]);

  return (
    <p ref={ref} className={`tabular-nums ${className}`}>
      {displayValue}
    </p>
  );
}
