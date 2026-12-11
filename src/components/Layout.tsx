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
  Facebook,
  Instagram,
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
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#003580] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      {/* ====================================================================
          OFFICIAL 3-TIER UNIVERSITY HEADER (ROYAL BLUE UTILITY BAR + DUAL-CREST MASTHEAD + NAV)
      ==================================================================== */}
      <header className="sticky top-0 z-40 w-full bg-white shadow-[0_2px_8px_rgba(11,31,58,0.08)]">
        {/* Tier 1: Solid Royal Blue Top Utility Bar (Exact Single-Line Alignment) */}
        <div className="w-full bg-[#0066CC] text-white">
          <div className="max-w-[1400px] mx-auto px-3.5 sm:px-6 lg:px-8 h-9 sm:h-10 flex items-center justify-between gap-3 text-[11px] sm:text-[12px] font-normal whitespace-nowrap">
            {/* Left Contact Info */}
            <div className="flex items-center gap-4 sm:gap-5 xl:gap-7 min-w-0">
              <a
                href={`tel:${(inst?.phones?.[0] || '+255768669696').replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 sm:gap-2 text-white hover:text-blue-100 transition-colors shrink-0"
              >
                <Phone className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 fill-white/15" aria-hidden="true" />
                <span>Tel: {inst?.phones?.[0] || '(+255) 768 669 696'}</span>
              </a>
              <span className="hidden lg:inline-flex items-center gap-2 text-white">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Ngarenaro, Father Babu 1 Street, Arusha.</span>
              </span>
              <a
                href={`mailto:${inst?.emailGeneral || 'sautarusha@saut.ac.tz'}`}
                className="hidden sm:inline-flex items-center gap-2 text-white hover:text-blue-100 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{inst?.emailGeneral || 'sautarusha@saut.ac.tz'}</span>
              </a>
            </div>

            {/* Mobile Quick Apply + Professional SARIS Portal Pill */}
            <div className="lg:hidden flex items-center gap-2.5 shrink-0">
              <a
                href="https://oas.sautarusha.ac.tz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-bold text-[#F5B400] hover:text-white transition-colors"
              >
                <span>Apply (OAS)</span>
                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="https://saris.sautarusha.ac.tz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 font-extrabold text-[#003580] hover:bg-[#F5B400] transition-colors shadow-xs"
              >
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 [animation-duration:2s]" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
                </span>
                <span>SARIS</span>
              </a>
            </div>

            {/* Desktop Right Quick Institutional Portals */}
            <div className="hidden lg:flex items-center gap-5 xl:gap-6">
              <a
                href="https://saris.sautarusha.ac.tz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-0.5 font-extrabold text-[#003580] hover:bg-[#F5B400] transition-colors shadow-xs"
              >
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 [animation-duration:2s]" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
                </span>
                <span>SARIS Portal</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
              </a>
              <a
                href="https://library.sautarusha.ac.tz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-white hover:text-blue-100 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>E-Library</span>
              </a>
              <a
                href="https://oas.sautarusha.ac.tz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-white hover:text-blue-100 transition-colors"
              >
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Apply Online</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-white hover:text-blue-100 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Contact Us</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Tier 2: Crisp White Official University Masthead with SAUT Crest Logo on BOTH Sides */}
        <div className="w-full bg-white border-b border-[#ECEEF3]">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-4 flex items-center justify-between gap-2 sm:gap-6">
            {/* Left Official SAUT Crest */}
            <Link to="/" className="shrink-0" aria-label="SAUT Arusha Home">
              <img
                src="/images/saut/saut-crest.png"
                alt="St. Augustine University of Tanzania Official Crest"
                className="h-11 w-11 sm:h-18 sm:w-18 lg:h-20 lg:w-20 object-contain"
              />
            </Link>

            {/* Center Classic Serif University Masthead (Royal Blue + SAUT Crest Red) */}
            <Link to="/" className="flex-1 text-center min-w-0 px-0.5 sm:px-2">
              <p className="font-serif font-bold text-[12px] sm:text-xl lg:text-[1.65rem] tracking-[0.03em] sm:tracking-[0.05em] text-[#0066CC] uppercase leading-tight">
                THE SAINT AUGUSTINE UNIVERSITY OF TANZANIA
              </p>
              <h1 className="font-serif font-bold text-[12px] sm:text-xl lg:text-[1.65rem] tracking-[0.04em] sm:tracking-[0.06em] text-[#D31E26] uppercase leading-tight mt-0.5">
                SAUT — ARUSHA CENTRE
              </h1>
              <p className="font-serif italic font-bold text-[12px] sm:text-xl lg:text-[1.55rem] text-[#003580] leading-tight mt-0.5 truncate">
                “{(inst?.motto || 'Building the City of God').replace(/^[“"]+|[”"]+$/g, '')}”
              </p>
            </Link>

            {/* Right Official SAUT Crest (Both Sides) + Mobile Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <Link to="/" className="hidden sm:block shrink-0" aria-label="SAUT Arusha Crest">
                <img
                  src="/images/saut/saut-crest.png"
                  alt="St. Augustine University of Tanzania Official Crest"
                  className="h-12 w-12 sm:h-18 sm:w-18 lg:h-20 lg:w-20 object-contain"
                />
              </Link>
              <div className="flex lg:hidden items-center gap-1.5">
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
                  className="rounded-md border border-[#E6E8EE] p-2 text-[#0B66C3]"
                  aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                  aria-expanded={mobileOpen}
                >
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tier 3: Clean White Horizontal Navigation Menu Bar */}
        <div className="hidden lg:block w-full bg-white" onMouseLeave={() => setOpenMenu(null)}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">
            <nav className="flex flex-wrap items-center gap-x-1 gap-y-1" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);

                if (!item.children) {
                  return (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      onMouseEnter={() => setOpenMenu(null)}
                      className={`px-3 py-1.5 text-[13px] font-semibold transition-colors rounded ${
                        isActive ? 'text-[#0B66C3]' : 'text-[#141A24] hover:text-[#0B66C3]'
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
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-[13px] font-semibold transition-colors rounded cursor-pointer ${
                        isActive || isOpen ? 'text-[#0B66C3]' : 'text-[#141A24] hover:text-[#0B66C3]'
                      }`}
                    >
                      {item.label}
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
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
                                  <p className="text-xs font-bold text-[#003580]">{sub.label}</p>
                                  <p className="text-[11px] text-slate-500 mt-0.5">{sub.description}</p>
                                </div>
                                <ExternalLink className="h-3 w-3 text-[#0B66C3] shrink-0 mt-0.5" />
                              </a>
                            ) : (
                              <Link
                                key={sub.label}
                                to={sub.to}
                                onClick={() => setOpenMenu(null)}
                                className="block rounded px-3 py-2 hover:bg-[#F6F7F9] transition-colors"
                              >
                                <p className="text-xs font-bold text-[#003580]">{sub.label}</p>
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

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E8EE] px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-[#0B66C3] hover:text-[#0B66C3] transition-colors shrink-0 cursor-pointer"
              aria-label="Open site search"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search</span>
            </button>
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
                        className="flex w-full items-center justify-between py-3 text-sm font-bold text-[#003580]"
                        aria-expanded={mobileSubmenu === item.label}
                      >
                        {item.label}
                        <ChevronDown className={`h-4 w-4 ${mobileSubmenu === item.label ? 'rotate-180 text-[#0052B4]' : ''}`} />
                      </button>
                      {mobileSubmenu === item.label && (
                        <div className="pl-3 pb-3 space-y-1.5 border-l-2 border-[#0052B4] ml-1 mb-2">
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
                                className="block py-1 text-xs font-medium text-slate-600 hover:text-[#0052B4]"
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
                      className="block py-3 text-sm font-bold text-[#003580]"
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
                  className="flex-1 text-center rounded bg-[#0052B4] py-2.5 text-xs font-bold text-white"
                >
                  Apply Online (OAS)
                </a>
                <a
                  href="https://saris.sautarusha.ac.tz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-[#003580] px-4 py-2.5 text-xs font-bold text-[#003580]"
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
      <footer className="bg-gradient-to-br from-[#003580] via-[#0047A3] to-[#042159] text-slate-200">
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
                className="inline-flex items-center gap-1.5 rounded bg-white px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-[#003580] hover:bg-[#F6F7F9] transition-colors"
              >
                Apply Now (OAS) <ArrowUpRight className="h-3.5 w-3.5 text-[#0052B4]" />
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
              <div className="inline-flex items-center gap-2.5 rounded-md bg-white px-3 py-1.5 shadow-xs">
                <img
                  src="/images/saut/saut-crest.png"
                  alt="The Saint Augustine University of Tanzania Official Crest"
                  className="h-8 sm:h-9 w-8 sm:w-9 object-contain"
                />
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#003580]">
                  SAUT Arusha
                </span>
              </div>
              <p className="text-blue-100/90 leading-relaxed max-w-xs line-clamp-4 sm:line-clamp-none">
                The Saint Augustine University of Tanzania — Arusha Centre. Building the City of God through value-based higher learning.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <a
                  href={inst?.facebookUrl || 'https://www.facebook.com/sautarusha'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded bg-white/15 px-3 py-1.5 font-semibold text-white hover:bg-[#F5B400] hover:text-[#003580] transition-colors"
                >
                  <Facebook className="h-3.5 w-3.5" aria-hidden="true" />
                  Facebook
                </a>
                <a
                  href={inst?.instagramUrl || 'https://www.instagram.com/sautarusha'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded bg-white/15 px-3 py-1.5 font-semibold text-white hover:bg-[#F5B400] hover:text-[#003580] transition-colors"
                >
                  <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                  Instagram
                </a>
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
