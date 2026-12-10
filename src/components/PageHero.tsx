import React from 'react';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  breadcrumbs: BreadcrumbItem[];
  actions?: React.ReactNode;
}

export function PageHero({ eyebrow, title, subtitle, breadcrumbs, actions }: PageHeroProps) {
  return (
    <section className="relative bg-[#003580] text-white overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-[#042159] via-[#003580] to-[#0052B4]/35 pointer-events-none" />
      <div className="relative w-full px-4 sm:px-8 lg:px-14 xl:px-20 py-8 sm:py-16 lg:py-20">
        <Breadcrumbs items={breadcrumbs} light />
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-8 pt-1 sm:pt-2">
          <div className="max-w-2xl">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5B400]">
              {eyebrow}
            </p>
            <h1 className="mt-2 sm:mt-3 text-2xl sm:text-4xl lg:text-[2.85rem] font-bold leading-[1.14] tracking-tight text-white">
              {title}
            </h1>
            <p className="mt-2.5 sm:mt-4 text-xs sm:text-base text-slate-300 leading-relaxed max-w-xl">
              {subtitle}
            </p>
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      </div>
    </section>
  );
}
