import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Search,
  Menu,
  X,
  ChevronDown,
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SearchModal } from './SearchModal';

interface NavGroup {
  label: string;
  to: string;
  children?: Array<{ label: string; to: string; description: string; external?: boolean }>;
}

const NAV_ITEMS: NavGroup[] = [
  { label: 'Home', to: '/' },
  {
    label: 'About',
    to: '/about',
    children: [
      { label: 'Overview & Mission', to: '/about', description: 'Institutional vision, values, and heritage' },
      { label: 'Leadership & Administration', to: '/about#leadership', description: 'Centre Director welcome and governance' },
      { label: 'Schools & Departments', to: '/about#departments', description: 'Law, Business Studies, Education & Tourism' },
      { label: 'Alumni Network', to: '/student-life#alumni', description: 'Over 2,000 graduates across Tanzania' },
    ],
  },
  {
    label: 'Academics',
    to: '/academics',
    children: [
      { label: 'All Academic Programmes', to: '/academics', description: 'Browse all 11 verified SAUT Arusha programmes' },
      { label: 'Undergraduate Degrees', to: '/academics?level=undergraduate', description: 'LLB, BAF, BAED, and BScT degrees' },
      { label: 'Postgraduate Studies', to: '/academics?level=postgraduate', description: 'Master of Arts in Education Management (MEM)' },
      { label: 'Certificate & Diploma (Evening)', to: '/academics?level=diploma', description: 'Business Administration, Accountancy & Law' },
      { label: 'Academic Documents', to: '/academics#documents', description: 'Almanac updates, regulations & forms' },
    ],
  },
  {
    label: 'Admissions',
    to: '/admissions',
    children: [
      { label: 'How to Apply & Requirements', to: '/admissions', description: 'Verified entry criteria for 2026/2027' },
      { label: '2026/2027 Fee Structure', to: '/admissions#fees', description: 'Tanzanian (TSh) and International (USD) fees' },
      { label: 'HESLB Loans & Financial Aid', to: '/admissions#financial-aid', description: 'Higher education loans & scholarship desk' },
      { label: 'Forms & Selection Lists', to: '/admissions#documents', description: 'Joining instructions & Round I & II lists' },
      { label: 'Online Application Portal (OAS)', to: 'https://oas.sautarusha.ac.tz/', description: 'Apply directly via official OAS', external: true },
    ],
  },
  { label: 'Research', to: '/research' },
  { label: 'Student Life', to: '/student-life' },
  { label: 'International', to: '/international' },
  { label: 'News & Events', to: '/news' },
  { label: 'Contact', to: '/contact' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { site } = useSite();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileSubmenu, setMobileSubmenu] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') setOpenMenu(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const inst = site?.settings?.institution;
  const services = site?.settings?.external_services || [];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141A24]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#0B1F3A] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      {/* ====================================================================
          INSPIRATION-ALIGNED CRISP DOUBLE-TIER WHITE HEADER (100% FULL WIDTH)
      ==================================================================== */}
      <header className="sticky top-0 z-40 w-full bg-white/98 backdrop-blur-md shadow-[0_1px_0_#E6E8EE]">
        {/* Tier 1: Brand Crest + 4 Airy Institutional Contact Info Blocks (100% Full Width) */}
        <div className="border-b border-[#ECEEF3] w-full">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-6">
            <Link to="/" className="flex items-center shrink-0" aria-label="SAUT Arusha Home">
              <img
                src={inst?.logoUrl || '/images/saut/logo.png'}
                alt="St. Augustine University of Tanzania — Arusha Centre Logo"
                className="h-11 sm:h-12 w-auto object-contain"
              />
            </Link>

            {/* 4 Clean Contact Metadata Columns (Matches Inspiration Top Bar) */}
            <div className="hidden lg:grid grid-cols-4 gap-6 text-[11px] leading-tight">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F6F7F9] text-[#6B1118] shrink-0">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-slate-400 font-medium">Mail us</p>
                  <a
                    href={`mailto:${inst?.emailGeneral || 'sautarusha@saut.ac.tz'}`}
                    className="font-semibold text-[#141A24] hover:text-[#6B1118] transition-colors"
                  >
                    {inst?.emailGeneral || 'sautarusha@saut.ac.tz'}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F6F7F9] text-[#6B1118] shrink-0">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-slate-400 font-medium">Admissions</p>
                  <a
                    href={`tel:${(inst?.phones?.[0] || '+255768669696').replace(/\s+/g, '')}`}
                    className="font-semibold text-[#141A24] hover:text-[#6B1118] transition-colors"
                  >
                    {inst?.phones?.[0] || '+255 768 669 696'}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F6F7F9] text-[#6B1118] shrink-0">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-slate-400 font-medium">Mon – Fri</p>
                  <p className="font-semibold text-[#141A24]">8:00 am – 4:00 pm</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F6F7F9] text-[#6B1118] shrink-0">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-slate-400 font-medium">Campus</p>
                  <p className="font-semibold text-[#141A24]">Ngarenaro, Arusha</p>
                </div>
              </div>
            </div>

            {/* Mobile Controls */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="rounded-md border border-[#E6E8EE] p-2 text-slate-600"
                aria-label="Search website"
              >
                <Search className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="rounded-md border border-[#E6E8EE] p-2 text-[#0B1F3A]"
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Tier 2: Crisp Minimalist Navigation Bar + Portals & Apply CTA (100% Full Width) */}
        <div className="hidden lg:block w-full bg-white" onMouseLeave={() => setOpenMenu(null)}>
          <div className="w-full px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
            <nav className="flex items-center gap-1" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);

                if (!item.children) {
                  return (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      onMouseEnter={() => setOpenMenu(null)}
                      className={`px-3 py-1.5 text-[12.5px] font-semibold transition-colors rounded ${isActive ? 'text-[#6B1118]' : 'text-slate-600 hover:text-[#0B1F3A]'
                        }`}
                    >
                      {item.label}
                    </NavLink>
                  );
                }

                const isOpen = openMenu === item.label;
                return (
                  <div key={item.label} className="relative" onMouseEnter={() => setOpenMenu(item.label)}>
                    <button
                      type="button"
                      onClick={() => setOpenMenu(isOpen ? null : item.label)}
                      aria-expanded={isOpen}
                      aria-haspopup="true"
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-[12.5px] font-semibold transition-colors rounded ${isActive || isOpen ? 'text-[#6B1118]' : 'text-slate-600 hover:text-[#0B1F3A]'
                        }`}
                    >
                      {item.label}
                      <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isOpen && (
                      <div className="absolute left-0 top-full pt-2 w-72 z-50">
                        <div className="rounded-md bg-white border border-[#E6E8EE] shadow-xl p-2 space-y-0.5">
                          {item.children.map((sub) =>
                            sub.external ? (
                              <a
                                key={sub.label}
                                href={sub.to}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-start justify-between gap-2 rounded px-3 py-2 hover:bg-[#F6F7F9] transition-colors"
                              >
                                <div>
                                  <p className="text-xs font-bold text-[#0B1F3A]">{sub.label}</p>
                                  <p className="text-[11px] text-slate-500 mt-0.5">{sub.description}</p>
                                </div>
                                <ExternalLink className="h-3 w-3 text-[#6B1118] shrink-0 mt-0.5" />
                              </a>
                            ) : (
                              <Link
                                key={sub.label}
                                to={sub.to}
                                onClick={() => setOpenMenu(null)}
                                className="block rounded px-3 py-2 hover:bg-[#F6F7F9] transition-colors"
                              >
                                <p className="text-xs font-bold text-[#0B1F3A]">{sub.label}</p>
                                <p className="text-[11px] text-slate-500 mt-0.5">{sub.description}</p>
                              </Link>
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Right Quick Portals + Search + Compact Crimson Apply Button */}
            <div className="flex items-center gap-3 text-[11.5px]">
              <a
                href="https://saris.sautarusha.ac.tz/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-500 hover:text-[#0B1F3A] transition-colors"
              >
                SARIS
              </a>
              <span className="text-slate-300">|</span>
              <a
                href="https://library.sautarusha.ac.tz/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-500 hover:text-[#0B1F3A] transition-colors"
              >
                Library
              </a>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="p-1.5 text-slate-500 hover:text-[#0B1F3A] transition-colors"
                aria-label="Open site search"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
              <a
                href="https://oas.sautarusha.ac.tz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded bg-[#6B1118] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#83161F] transition-colors"
              >
                Apply Now
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#ECEEF3] bg-white max-h-[82vh] overflow-y-auto">
            <nav className="px-5 py-4 space-y-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <div key={item.label} className="border-b border-slate-100 last:border-0">
                  {item.children ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setMobileSubmenu(mobileSubmenu === item.label ? null : item.label)}
                        className="flex w-full items-center justify-between py-3 text-sm font-bold text-[#0B1F3A]"
                        aria-expanded={mobileSubmenu === item.label}
                      >
                        {item.label}
                        <ChevronDown className={`h-4 w-4 ${mobileSubmenu === item.label ? 'rotate-180 text-[#6B1118]' : ''}`} />
                      </button>
                      {mobileSubmenu === item.label && (
                        <div className="pl-3 pb-3 space-y-1.5 border-l-2 border-[#6B1118] ml-1 mb-2">
                          {item.children.map((sub) =>
                            sub.external ? (
                              <a
                                key={sub.label}
                                href={sub.to}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between py-1 text-xs font-medium text-slate-600"
                              >
                                {sub.label} <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : (
                              <Link
                                key={sub.label}
                                to={sub.to}
                                onClick={() => setMobileOpen(false)}
                                className="block py-1 text-xs font-medium text-slate-600 hover:text-[#6B1118]"
                              >
                                {sub.label}
                              </Link>
                            )
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="block py-3 text-sm font-bold text-[#0B1F3A]"
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              ))}
              <div className="pt-3 flex gap-2">
                <a
                  href="https://oas.sautarusha.ac.tz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-center rounded bg-[#6B1118] py-2.5 text-xs font-bold text-white"
                >
                  Apply Online (OAS)
                </a>
                <a
                  href="https://saris.sautarusha.ac.tz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-[#0B1F3A]"
                >
                  SARIS
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* ====================================================================
          INSPIRATION-ALIGNED DEEP BURGUNDY / NAVY CTA + COMPACT 2x2 MOBILE FOOTER
      ==================================================================== */}
      <footer className="bg-gradient-to-br from-[#0B1F3A] via-[#0B1F3A] to-[#4A0C12] text-slate-300">
        {/* Top Integrated CTA Row (Compact on Mobile, Full Width) */}
        <div className="border-b border-white/10 w-full">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-11 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
            <div>
              <h2 className="text-lg sm:text-3xl font-bold text-white leading-snug sm:leading-tight">
                Ready to begin your academic journey
                <br className="hidden sm:block" /> at SAUT Arusha? Let’s connect.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <a
                href="https://oas.sautarusha.ac.tz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded bg-white px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-[#F6F7F9] transition-colors"
              >
                Apply Now (OAS) <ArrowUpRight className="h-3.5 w-3.5 text-[#6B1118]" />
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 rounded border border-white/30 px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-white hover:bg-white/10 transition-colors"
              >
                Contact Admissions
              </Link>
            </div>
          </div>
        </div>

        {/* 2x2 Grid on Mobile, 4-Column Directory on Desktop */}
        <div className="w-full px-4 sm:px-6 lg:px-8 py-7 sm:py-12">
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-5 gap-y-6 sm:gap-9 text-[11px] sm:text-xs">
            <div className="col-span-1 lg:col-span-4 space-y-3 sm:space-y-4">
              <div className="inline-flex items-center gap-2 rounded bg-white px-2.5 py-1 sm:px-3 sm:py-1.5">
                <img
                  src={inst?.logoUrl || '/images/saut/logo.png'}
                  alt="SAUT Arusha Official Crest"
                  className="h-6 sm:h-8 w-auto object-contain"
                />
              </div>
              <p className="text-slate-300 leading-relaxed max-w-xs line-clamp-4 sm:line-clamp-none">
                St. Augustine University of Tanzania — Arusha Centre. Building the City of God through value-based higher learning.
              </p>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-0.5">
                {inst?.facebookUrl && (
                  <a
                    href={inst.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded bg-white/10 px-2.5 py-1 sm:px-3 sm:py-1.5 font-semibold text-white hover:bg-[#6B1118] transition-colors"
                  >
                    Facebook
                  </a>
                )}
                {inst?.instagramUrl && (
                  <a
                    href={inst.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded bg-white/10 px-2.5 py-1 sm:px-3 sm:py-1.5 font-semibold text-white hover:bg-[#6B1118] transition-colors"
                  >
                    Instagram
                  </a>
                )}
              </div>
            </div>

            <div className="col-span-1 lg:col-span-2">
              <h3 className="text-white font-bold uppercase tracking-wider text-[10px] sm:text-[11px] mb-2.5 sm:mb-4">
                University
              </h3>
              <ul className="space-y-1.5 sm:space-y-2.5">
                <li><Link to="/about" className="hover:text-white transition-colors">About SAUT Arusha</Link></li>
                <li><Link to="/academics" className="hover:text-white transition-colors">Academic Programmes</Link></li>
                <li><Link to="/admissions" className="hover:text-white transition-colors">Admissions &amp; Fees</Link></li>
                <li><Link to="/research" className="hover:text-white transition-colors">Research</Link></li>
                <li><Link to="/student-life" className="hover:text-white transition-colors">Student Life</Link></li>
                <li><Link to="/international" className="hover:text-white transition-colors">International</Link></li>
              </ul>
            </div>

            <div className="col-span-1 lg:col-span-3">
              <h3 className="text-white font-bold uppercase tracking-wider text-[10px] sm:text-[11px] mb-2.5 sm:mb-4">
                Portals &amp; Services
              </h3>
              <ul className="space-y-1.5 sm:space-y-2.5">
                {services.map((svc) => (
                  <li key={svc.id}>
                    <a
                      href={svc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-white transition-colors"
                    >
                      <span className="sm:hidden">{svc.shortLabel}</span>
                      <span className="hidden sm:inline">{svc.title}</span>
                      <ExternalLink className="h-3 w-3 opacity-50 shrink-0" />
                    </a>
                  </li>
                ))}
                <li className="pt-1.5 sm:pt-2 border-t border-white/10">
                  <Link to="/admin" className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#E8C55A] shrink-0" /> Staff CMS &amp; CRM
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-1 lg:col-span-3">
              <h3 className="text-white font-bold uppercase tracking-wider text-[10px] sm:text-[11px] mb-2.5 sm:mb-4">
                Hours &amp; Contact
              </h3>
              <ul className="space-y-1.5 sm:space-y-2 text-slate-300">
                <li className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-2">
                  <span className="text-slate-400">Mon – Fri:</span>
                  <span>08:00 – 16:00</span>
                </li>
                <li className="pt-1.5 border-t border-white/10 text-slate-300 leading-snug">
                  Ngarenaro, Father Babu 1 St, P.O. Box 12385, Arusha
                </li>
                <li className="font-semibold text-white leading-snug">
                  {inst?.phones?.[0] || '+255 768 669 696'}
                  <span className="hidden sm:inline"> · {inst?.phones?.[1] || '+255 763 710 924'}</span>
                </li>
                <li className="truncate">
                  <a href={`mailto:${inst?.emailGeneral || 'sautarusha@saut.ac.tz'}`} className="underline hover:text-white">
                    {inst?.emailGeneral || 'sautarusha@saut.ac.tz'}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 sm:mt-10 pt-4 sm:pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4 text-[10px] sm:text-[11px] text-slate-400 text-center sm:text-left">
            <p>© {new Date().getFullYear()} St. Augustine University of Tanzania — Arusha Centre.</p>
            <div className="flex items-center gap-4 sm:gap-5">
              <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
              <Link to="/accessibility" className="hover:text-white">Accessibility</Link>
              <Link to="/contact" className="hover:text-white">Contact Us</Link>
            </div>
          </div>
        </div>
      </footer>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
