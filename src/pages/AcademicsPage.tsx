import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  Search,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { apiRequest, formatTsh, levelLabel } from '../lib/api';
import { filterFallbackProgrammes } from '../lib/fallbackData';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';
import type { Programme } from '../types';

const LEVELS = [
  { id: 'all', label: 'All Programmes (11)' },
  { id: 'undergraduate', label: 'Bachelor’s Degrees (SAA01–SAA04)' },
  { id: 'postgraduate', label: 'Master’s Degree (SAAM01)' },
  { id: 'diploma', label: 'Diploma (2 Yrs, Evening)' },
  { id: 'certificate', label: 'Certificate (1 Yr, Evening)' },
];

type EligibilityLevel = 'certificate' | 'diploma' | 'undergraduate' | 'postgraduate';
type QualificationRoute =
  | 'csee'
  | 'acsee_diploma'
  | 'nta4'
  | 'acsee_degree'
  | 'diploma_gpa'
  | 'out_foundation'
  | 'bachelor_edu'
  | 'pgde';

const ROUTE_OPTIONS: Record<EligibilityLevel, Array<{ id: QualificationRoute; label: string }>> = {
  certificate: [{ id: 'csee', label: 'CSEE (Form IV Results)' }],
  diploma: [
    { id: 'acsee_diploma', label: 'ACSEE (Form VI Results)' },
    { id: 'nta4', label: 'Basic Technician Certificate (NTA Level 4)' },
  ],
  undergraduate: [
    { id: 'acsee_degree', label: 'ACSEE (Form VI Principal Passes)' },
    { id: 'diploma_gpa', label: 'Ordinary Diploma (NTA Level 6 GPA)' },
    { id: 'out_foundation', label: 'Open Foundation Programme (OUT)' },
  ],
  postgraduate: [
    { id: 'bachelor_edu', label: 'Bachelor’s Degree in Education (GPA)' },
    { id: 'pgde', label: 'Postgraduate Diploma in Education (GPA)' },
  ],
};

export function AcademicsPage() {
  const { site } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLevel = searchParams.get('level') || 'all';
  const initialDept = searchParams.get('department') || '';
  const initialQuery = searchParams.get('q') || '';

  const [level, setLevel] = useState(initialLevel);
  const [department, setDepartment] = useState(initialDept);
  const [query, setQuery] = useState(initialQuery);
  const [programmes, setProgrammes] = useState<Programme[]>(() =>
    filterFallbackProgrammes({ level: initialLevel, department: initialDept, q: initialQuery })
  );
  const [loading, setLoading] = useState(true);

  // Interactive Eligibility Checker state
  const [eligLevel, setEligLevel] = useState<EligibilityLevel>('undergraduate');
  const [qualRoute, setQualRoute] = useState<QualificationRoute>('acsee_degree');
  const [cseePasses, setCseePasses] = useState<number>(4);
  const [cseeEnglishPass, setCseeEnglishPass] = useState<boolean>(true);
  const [acseePrincipals, setAcseePrincipals] = useState<number>(2);
  const [acseeSubsidiaries, setAcseeSubsidiaries] = useState<number>(1);
  const [acseePoints, setAcseePoints] = useState<number>(4.5);
  const [hasNta4, setHasNta4] = useState<boolean>(true);
  const [diplomaGpa, setDiplomaGpa] = useState<number>(3.2);
  const [hasOutFoundation, setHasOutFoundation] = useState<boolean>(true);
  const [bachelorGpa, setBachelorGpa] = useState<number>(3.0);
  const [pgdeGpa, setPgdeGpa] = useState<number>(4.0);

  useEffect(() => {
    setLevel(searchParams.get('level') || 'all');
    setDepartment(searchParams.get('department') || '');
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (level !== 'all') params.set('level', level);
    if (department) params.set('department', department);
    if (query.trim()) params.set('q', query.trim());

    apiRequest<{ programmes: Programme[] }>(`/api/v1/programmes?${params.toString()}`)
      .then((res) => setProgrammes(res.programmes))
      .catch(() => setProgrammes(filterFallbackProgrammes({ level, department, q: query })))
      .finally(() => setLoading(false));
  }, [level, department, query]);

  const handleLevelChange = (next: string) => {
    setLevel(next);
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'all') nextParams.delete('level');
    else nextParams.set('level', next);
    setSearchParams(nextParams);
  };

  const handleEligLevelChange = (next: EligibilityLevel) => {
    setEligLevel(next);
    setQualRoute(ROUTE_OPTIONS[next][0].id);
  };

  const eligibilityOutcome = useMemo(() => {
    if (eligLevel === 'certificate') {
      const ok = cseePasses >= 4 && cseeEnglishPass;
      return {
        eligible: ok,
        requirementSummary:
          'Minimum of four (4) passes (Grade D or above) in CSEE in non-religious subjects, including a compulsory minimum pass of Grade D in English.',
        verdict: ok
          ? 'You meet the standard CSEE entry requirements for SAUT Arusha 1-Year Evening Certificate programmes.'
          : !cseeEnglishPass
            ? 'A minimum pass of Grade D in CSEE English is compulsory for Certificate admission at SAUT Arusha.'
            : 'At least four (4) CSEE passes in non-religious subjects (plus Grade D in English) are required.',
        courses: [
          { label: 'Certificate in Business Administration (1 Year, Evening)', slug: 'certificate-in-business-administration' },
          { label: 'Certificate in Accountancy (1 Year, Evening)', slug: 'certificate-in-accountancy' },
          { label: 'Certificate in Law (1 Year, Evening)', slug: 'certificate-in-law' },
        ],
      };
    }

    if (eligLevel === 'diploma') {
      const ok =
        qualRoute === 'acsee_diploma'
          ? acseePrincipals >= 1 && (acseePrincipals >= 2 || acseeSubsidiaries >= 1)
          : hasNta4;
      return {
        eligible: ok,
        requirementSummary:
          'Minimum of One (1) principal pass and One (1) subsidiary pass in ACSEE, OR an accredited Basic Technician Certificate (NTA Level 4) in the respective field.',
        verdict: ok
          ? 'You meet the standard entry criteria for SAUT Arusha 2-Year Evening Diploma programmes.'
          : qualRoute === 'acsee_diploma'
            ? 'Diploma entry via ACSEE requires at least 1 principal pass and 1 subsidiary pass (or you may start with a 1-Year Certificate).'
            : 'An NTA Level 4 Certificate in a relevant discipline (or ACSEE with 1 principal + 1 subsidiary) is required.',
        courses: [
          { label: 'Diploma in Business Administration (2 Years, Evening)', slug: 'diploma-in-business-administration' },
          { label: 'Diploma in Accountancy (2 Years, Evening)', slug: 'diploma-in-accountancy' },
          { label: 'Diploma in Law (2 Years, Evening)', slug: 'diploma-in-law' },
        ],
      };
    }

    if (eligLevel === 'undergraduate') {
      const ok =
        qualRoute === 'acsee_degree'
          ? acseePrincipals >= 2 && acseePoints >= 4.0
          : qualRoute === 'diploma_gpa'
            ? diplomaGpa >= 3.0
            : hasOutFoundation;
      return {
        eligible: ok,
        requirementSummary:
          'Two (2) principal passes in ACSEE with a minimum of 4.0 points, OR an accredited Ordinary Diploma (NTA Level 6) with at least 3.0 GPA, OR a recognized Open Foundation Programme from the Open University of Tanzania (OUT).',
        verdict: ok
          ? 'You meet the TCU-aligned general entry criteria for SAUT Arusha Bachelor’s Degree programmes (SAA01–SAA04).'
          : qualRoute === 'acsee_degree'
            ? 'Bachelor’s degree direct entry requires at least 2 principal passes in ACSEE totaling a minimum of 4.0 points. You may alternatively qualify via a 2-Year Diploma pathway.'
            : qualRoute === 'diploma_gpa'
              ? 'Equivalent Bachelor’s degree entry requires a relevant Diploma (NTA Level 6) with a minimum GPA of 3.0.'
              : 'Completion of the Open University of Tanzania (OUT) Foundation Programme meeting TCU entry points is required.',
        courses: [
          { label: 'Bachelor of Arts with Education (SAA01) – 3 Years', slug: 'bachelor-of-arts-with-education' },
          {
            label: 'Bachelor of Science in Tourism & Hospitality Management (SAA02) – 3 Years',
            slug: 'bachelor-of-science-in-tourism-and-hospitality-management',
          },
          { label: 'Bachelor of Laws (SAA03) – 4 Years', slug: 'bachelor-of-laws' },
          { label: 'Bachelor of Accounting and Finance (SAA04) – 3 Years', slug: 'bachelor-of-accounting-and-finance' },
        ],
      };
    }

    const ok = qualRoute === 'bachelor_edu' ? bachelorGpa >= 2.7 : pgdeGpa >= 4.0;
    return {
      eligible: ok,
      requirementSummary:
        'Second Class First Degree in Education with a minimum GPA of 2.7, OR a Postgraduate Diploma in Education with a minimum GPA of 4.0.',
      verdict: ok
        ? 'You meet the entry requirements for the Master of Arts in Education Management (SAAM01).'
        : qualRoute === 'bachelor_edu'
          ? 'Direct entry into SAAM01 requires a Second Class Bachelor’s degree in Education with at least a 2.7 GPA.'
          : 'Entry via a Postgraduate Diploma in Education requires a minimum GPA of 4.0.',
      courses: [
        { label: 'Master of Arts in Education Management (SAAM01) – 2 Years', slug: 'master-of-arts-in-education-management' },
      ],
    };
  }, [
    eligLevel,
    qualRoute,
    cseePasses,
    cseeEnglishPass,
    acseePrincipals,
    acseeSubsidiaries,
    acseePoints,
    hasNta4,
    diplomaGpa,
    hasOutFoundation,
    bachelorGpa,
    pgdeGpa,
  ]);

  const departments = site?.departments || [];
  const documents = site?.documents || [];

  return (
    <>
      <SeoHead
        title="Academic Programmes — SAUT Arusha Centre"
        description="St. Augustine University of Tanzania (SAUT) Arusha Centre offers Certificate, Diploma, Bachelor's Degree (SAA01–SAA04), and Master's Degree (SAAM01) programmes across business, law, education, and tourism."
        path="/academics"
      />

      <PageHero
        eyebrow="Academic Directory · SAUT Arusha Centre"
        title="Academic Programmes"
        subtitle="St. Augustine University of Tanzania (SAUT) Arusha Centre offers accredited certificate, diploma, bachelor’s degree, and master’s degree programmes across business, law, education, and tourism."
        breadcrumbs={[{ label: 'Academics' }]}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://oas.sautarusha.ac.tz/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#B88A1E] px-5 py-3 font-ui text-xs font-bold uppercase tracking-[0.14em] text-[#06101F] hover:bg-[#DFB952] transition-colors"
            >
              Check Intake &amp; Apply (OAS)
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href="#eligibility-checker"
              className="inline-flex items-center justify-center gap-2 border border-white/35 bg-white/10 px-5 py-3 font-ui text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-white/20 transition-colors"
            >
              Check Your Eligibility
            </a>
          </div>
        }
      />

      {/* Official Programme Catalogue Overview by Level */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A61B22]">
                Verified Institutional Course List
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
                Programmes Offered at SAUT Arusha Centre
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Browse our complete hierarchy of Certificate, Diploma, Undergraduate Bachelor’s, and Postgraduate Master’s courses with official TCU/OAS admission codes.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 text-xs font-bold">
              <a
                href="https://oas.sautarusha.ac.tz/uploads/docs/17210459947265.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-[#F8F7F4] px-3.5 py-2 text-[#0B1F3A] hover:border-[#0B1F3A] transition-colors"
              >
                <FileText className="h-3.5 w-3.5 text-[#A61B22]" />
                Bachelor’s Guide (SAA01–SAA04) ↗
              </a>
              <a
                href="https://oas.sautarusha.ac.tz/uploads/docs/17189583914074.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-[#F8F7F4] px-3.5 py-2 text-[#0B1F3A] hover:border-[#0B1F3A] transition-colors"
              >
                <FileText className="h-3.5 w-3.5 text-[#A61B22]" />
                Master’s Guide (SAAM01) ↗
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {/* Certificate Programmes */}
            <div className="card-radius border border-slate-200 bg-[#F8F7F4] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="rounded bg-[#0B1F3A] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E8C55A]">
                    Certificate
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">1 Year · Evening</span>
                </div>
                <h3 className="text-base font-extrabold text-[#0B1F3A]">Certificate Programmes</h3>
                <ul className="mt-3.5 space-y-2.5 text-sm">
                  <li>
                    <Link
                      to="/academics/certificate-in-business-administration"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <BookOpen className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>Certificate in Business Administration</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/academics/certificate-in-accountancy"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <BookOpen className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>Certificate in Accountancy</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/academics/certificate-in-law"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <BookOpen className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>Certificate in Law</span>
                    </Link>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => handleLevelChange('certificate')}
                className="mt-5 pt-3 border-t border-slate-200 text-left text-xs font-bold text-[#0B1F3A] hover:text-[#A61B22] inline-flex items-center gap-1"
              >
                Filter Certificate Courses <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Diploma Programmes */}
            <div className="card-radius border border-slate-200 bg-[#F8F7F4] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="rounded bg-[#0B1F3A] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E8C55A]">
                    Diploma
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">2 Years · Evening</span>
                </div>
                <h3 className="text-base font-extrabold text-[#0B1F3A]">Diploma Programmes</h3>
                <ul className="mt-3.5 space-y-2.5 text-sm">
                  <li>
                    <Link
                      to="/academics/diploma-in-business-administration"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <BookOpen className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>Diploma in Business Administration</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/academics/diploma-in-accountancy"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <BookOpen className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>Diploma in Accountancy</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/academics/diploma-in-law"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <BookOpen className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>Diploma in Law</span>
                    </Link>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => handleLevelChange('diploma')}
                className="mt-5 pt-3 border-t border-slate-200 text-left text-xs font-bold text-[#0B1F3A] hover:text-[#A61B22] inline-flex items-center gap-1"
              >
                Filter Diploma Courses <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Bachelor's Degree Programmes */}
            <div className="card-radius border border-slate-200 bg-[#F8F7F4] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="rounded bg-[#0B1F3A] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E8C55A]">
                    Bachelor’s Degree
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">3–4 Years · Full-Time</span>
                </div>
                <h3 className="text-base font-extrabold text-[#0B1F3A]">Bachelor’s Degree Programmes</h3>
                <ul className="mt-3.5 space-y-2.5 text-sm">
                  <li>
                    <Link
                      to="/academics/bachelor-of-arts-with-education"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <GraduationCap className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>
                        Bachelor of Arts with Education <strong className="text-[#0B1F3A]">(SAA01)</strong> – 3 years
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/academics/bachelor-of-science-in-tourism-and-hospitality-management"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <GraduationCap className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>
                        Bachelor of Science in Tourism / Tourism &amp; Hospitality Management{' '}
                        <strong className="text-[#0B1F3A]">(SAA02)</strong> – 3 years
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/academics/bachelor-of-laws"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <GraduationCap className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>
                        Bachelor of Laws <strong className="text-[#0B1F3A]">(SAA03)</strong> – 4 years
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/academics/bachelor-of-accounting-and-finance"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <GraduationCap className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>
                        Bachelor of Accounting and Finance <strong className="text-[#0B1F3A]">(SAA04)</strong> – 3 years
                      </span>
                    </Link>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => handleLevelChange('undergraduate')}
                className="mt-5 pt-3 border-t border-slate-200 text-left text-xs font-bold text-[#0B1F3A] hover:text-[#A61B22] inline-flex items-center gap-1"
              >
                Filter Bachelor’s Degrees <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Master's Degree Programme */}
            <div className="card-radius border border-slate-200 bg-[#F8F7F4] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="rounded bg-[#6B1118] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    Master’s Degree
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">2 Years · Postgraduate</span>
                </div>
                <h3 className="text-base font-extrabold text-[#0B1F3A]">Master’s Degree Programme</h3>
                <ul className="mt-3.5 space-y-2.5 text-sm">
                  <li>
                    <Link
                      to="/academics/master-of-arts-in-education-management"
                      className="font-semibold text-slate-800 hover:text-[#A61B22] transition-colors flex items-start gap-2"
                    >
                      <GraduationCap className="h-4 w-4 text-[#C89B1E] shrink-0 mt-0.5" />
                      <span>
                        Master of Arts in Education Management <strong className="text-[#0B1F3A]">(SAAM01)</strong> – 2 years
                      </span>
                    </Link>
                  </li>
                </ul>
                <p className="mt-4 text-xs text-slate-600 leading-relaxed">
                  Check specific entry qualifications and live intake status on the{' '}
                  <a
                    href="https://oas.sautarusha.ac.tz/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#0B1F3A] underline hover:text-[#A61B22]"
                  >
                    SAUT Arusha Online Application System (OAS)
                  </a>{' '}
                  or review{' '}
                  <Link to="/admissions" className="font-bold text-[#0B1F3A] underline hover:text-[#A61B22]">
                    Admissions &amp; Entry Requirements
                  </Link>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleLevelChange('postgraduate')}
                className="mt-5 pt-3 border-t border-slate-200 text-left text-xs font-bold text-[#0B1F3A] hover:text-[#A61B22] inline-flex items-center gap-1"
              >
                View Master’s Programme <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="bg-[#F8F7F4] border-b border-slate-200 py-6 sticky top-20 z-30">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20 space-y-4">
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => handleLevelChange(l.id)}
                className={`rounded-md px-4 py-2 text-xs font-bold transition-colors ${
                  level === l.id
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-[#0B1F3A]'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by title or code (e.g., SAA01, SAA03, SAAM01, LLB, BAF, MEM)..."
                aria-label="Filter programmes"
                className="w-full rounded-md border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#0B1F3A] focus:outline-none"
              />
            </div>

            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                const p = new URLSearchParams(searchParams);
                if (e.target.value) p.set('department', e.target.value);
                else p.delete('department');
                setSearchParams(p);
              }}
              aria-label="Filter by academic department"
              className="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 focus:border-[#0B1F3A] focus:outline-none"
            >
              <option value="">All Academic Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Programme Listing */}
      <section className="py-16 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          {loading && programmes.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">Loading academic programmes...</p>
          ) : programmes.length === 0 ? (
            <div className="card-radius border border-slate-200 bg-[#F8F7F4] p-12 text-center">
              <GraduationCap className="h-10 w-10 text-slate-400 mx-auto mb-3" />
              <p className="font-bold text-[#0B1F3A]">No programmes matched your filter.</p>
              <button
                type="button"
                onClick={() => {
                  setLevel('all');
                  setDepartment('');
                  setQuery('');
                  setSearchParams({});
                }}
                className="mt-4 rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {programmes.map((p) => (
                <article
                  key={p.id}
                  className="flex flex-col justify-between card-radius border border-slate-200 bg-white overflow-hidden hover:border-[#0B1F3A]/40 hover:shadow-md transition-all"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="rounded bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E8C55A]">
                        {levelLabel(p.level)}
                      </span>
                      <span className="text-xs font-bold text-slate-600">
                        {p.tcu_code ? `${p.code} · ${p.tcu_code}` : p.code}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-[#0B1F3A] leading-snug">
                      <Link to={`/academics/${p.slug}`} className="hover:text-[#A61B22] transition-colors">
                        {p.title}
                      </Link>
                    </h2>
                    <p className="mt-1.5 text-xs font-semibold text-slate-500">
                      {p.department_name} · {p.study_mode}
                    </p>
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">{p.summary}</p>

                    <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="text-slate-400 font-medium">Duration</p>
                        <p className="font-bold text-slate-800 mt-0.5 inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#C89B1E]" /> {p.duration}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400 font-medium">Annual Tuition (TZ)</p>
                        <p className="font-bold text-slate-800 mt-0.5">{formatTsh(p.tuition_tsh)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-4 bg-[#F8F7F4] border-t border-slate-200 flex items-center justify-between text-xs font-bold">
                    <Link
                      to={`/academics/${p.slug}`}
                      className="inline-flex items-center gap-1 text-[#0B1F3A] hover:text-[#A61B22]"
                    >
                      Programme Details <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={p.apply_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-[#0B1F3A]"
                    >
                      Apply Online <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive Eligibility & Entry Requirements Checker */}
      <section id="eligibility-checker" className="py-16 bg-[#0B1F3A] text-white border-t border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E8C55A]">
                Self-Assessment Tool
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Check Your Eligibility &amp; Entry Requirements
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed">
                Select the programme level you are interested in and your academic qualifications (such as CSEE, ACSEE, Diploma, or Degree results) to check your eligibility and view specific SAUT Arusha entry requirements.
              </p>

              <div className="space-y-4 pt-2">
                <div>
                  <label htmlFor="elig-level" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    1. Select Programme Level
                  </label>
                  <select
                    id="elig-level"
                    value={eligLevel}
                    onChange={(e) => handleEligLevelChange(e.target.value as EligibilityLevel)}
                    className="w-full rounded-md border border-white/25 bg-[#122B4D] px-4 py-2.5 text-sm text-white focus:border-[#E8C55A] focus:outline-none"
                  >
                    <option value="certificate">Certificate Programmes (1 Year, Evening)</option>
                    <option value="diploma">Diploma Programmes (2 Years, Evening)</option>
                    <option value="undergraduate">Bachelor’s Degree Programmes (SAA01–SAA04)</option>
                    <option value="postgraduate">Master’s Degree Programme (SAAM01)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="elig-route" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    2. Select Your Qualification Pathway
                  </label>
                  <select
                    id="elig-route"
                    value={qualRoute}
                    onChange={(e) => setQualRoute(e.target.value as QualificationRoute)}
                    className="w-full rounded-md border border-white/25 bg-[#122B4D] px-4 py-2.5 text-sm text-white focus:border-[#E8C55A] focus:outline-none"
                  >
                    {ROUTE_OPTIONS[eligLevel].map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Qualification Inputs */}
                {qualRoute === 'csee' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label htmlFor="csee-passes" className="block text-xs text-slate-300 mb-1">
                        CSEE Non-Religious Passes (D+)
                      </label>
                      <input
                        id="csee-passes"
                        type="number"
                        min={0}
                        max={12}
                        value={cseePasses}
                        onChange={(e) => setCseePasses(Number(e.target.value) || 0)}
                        className="w-full rounded-md border border-white/25 bg-[#122B4D] px-3.5 py-2 text-sm text-white focus:border-[#E8C55A] focus:outline-none"
                      />
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cseeEnglishPass}
                          onChange={(e) => setCseeEnglishPass(e.target.checked)}
                          className="accent-[#E8C55A] h-4 w-4"
                        />
                        Grade D or better in CSEE English
                      </label>
                    </div>
                  </div>
                )}

                {qualRoute === 'acsee_diploma' && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label htmlFor="acsee-dip-prin" className="block text-xs text-slate-300 mb-1">
                        ACSEE Principal Passes
                      </label>
                      <input
                        id="acsee-dip-prin"
                        type="number"
                        min={0}
                        max={5}
                        value={acseePrincipals}
                        onChange={(e) => setAcseePrincipals(Number(e.target.value) || 0)}
                        className="w-full rounded-md border border-white/25 bg-[#122B4D] px-3.5 py-2 text-sm text-white focus:border-[#E8C55A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="acsee-dip-sub" className="block text-xs text-slate-300 mb-1">
                        ACSEE Subsidiary Passes
                      </label>
                      <input
                        id="acsee-dip-sub"
                        type="number"
                        min={0}
                        max={5}
                        value={acseeSubsidiaries}
                        onChange={(e) => setAcseeSubsidiaries(Number(e.target.value) || 0)}
                        className="w-full rounded-md border border-white/25 bg-[#122B4D] px-3.5 py-2 text-sm text-white focus:border-[#E8C55A] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {qualRoute === 'nta4' && (
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={hasNta4}
                      onChange={(e) => setHasNta4(e.target.checked)}
                      className="accent-[#E8C55A] h-4 w-4"
                    />
                    I hold an accredited Basic Technician Certificate (NTA Level 4) in a relevant field
                  </label>
                )}

                {qualRoute === 'acsee_degree' && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label htmlFor="acsee-deg-prin" className="block text-xs text-slate-300 mb-1">
                        ACSEE Principal Passes
                      </label>
                      <input
                        id="acsee-deg-prin"
                        type="number"
                        min={0}
                        max={5}
                        value={acseePrincipals}
                        onChange={(e) => setAcseePrincipals(Number(e.target.value) || 0)}
                        className="w-full rounded-md border border-white/25 bg-[#122B4D] px-3.5 py-2 text-sm text-white focus:border-[#E8C55A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="acsee-deg-pts" className="block text-xs text-slate-300 mb-1">
                        Total ACSEE Points
                      </label>
                      <input
                        id="acsee-deg-pts"
                        type="number"
                        step="0.5"
                        min={0}
                        max={15}
                        value={acseePoints}
                        onChange={(e) => setAcseePoints(Number(e.target.value) || 0)}
                        className="w-full rounded-md border border-white/25 bg-[#122B4D] px-3.5 py-2 text-sm text-white focus:border-[#E8C55A] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {qualRoute === 'diploma_gpa' && (
                  <div className="pt-1">
                    <label htmlFor="dip-gpa" className="block text-xs text-slate-300 mb-1">
                      Ordinary Diploma (NTA Level 6) GPA
                    </label>
                    <input
                      id="dip-gpa"
                      type="number"
                      step="0.1"
                      min={0}
                      max={5}
                      value={diplomaGpa}
                      onChange={(e) => setDiplomaGpa(Number(e.target.value) || 0)}
                      className="w-full rounded-md border border-white/25 bg-[#122B4D] px-3.5 py-2 text-sm text-white focus:border-[#E8C55A] focus:outline-none"
                    />
                  </div>
                )}

                {qualRoute === 'out_foundation' && (
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={hasOutFoundation}
                      onChange={(e) => setHasOutFoundation(e.target.checked)}
                      className="accent-[#E8C55A] h-4 w-4"
                    />
                    I hold a recognized Open Foundation Programme certificate from OUT
                  </label>
                )}

                {qualRoute === 'bachelor_edu' && (
                  <div className="pt-1">
                    <label htmlFor="bach-gpa" className="block text-xs text-slate-300 mb-1">
                      Bachelor’s Degree in Education GPA
                    </label>
                    <input
                      id="bach-gpa"
                      type="number"
                      step="0.1"
                      min={0}
                      max={5}
                      value={bachelorGpa}
                      onChange={(e) => setBachelorGpa(Number(e.target.value) || 0)}
                      className="w-full rounded-md border border-white/25 bg-[#122B4D] px-3.5 py-2 text-sm text-white focus:border-[#E8C55A] focus:outline-none"
                    />
                  </div>
                )}

                {qualRoute === 'pgde' && (
                  <div className="pt-1">
                    <label htmlFor="pgde-gpa" className="block text-xs text-slate-300 mb-1">
                      Postgraduate Diploma in Education GPA
                    </label>
                    <input
                      id="pgde-gpa"
                      type="number"
                      step="0.1"
                      min={0}
                      max={5}
                      value={pgdeGpa}
                      onChange={(e) => setPgdeGpa(Number(e.target.value) || 0)}
                      className="w-full rounded-md border border-white/25 bg-[#122B4D] px-3.5 py-2 text-sm text-white focus:border-[#E8C55A] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Assessment Outcome Card */}
            <div className="lg:col-span-7 card-radius bg-white text-slate-900 p-7 sm:p-8 shadow-xl space-y-5">
              <div
                className={`flex items-start gap-3 rounded-md p-4 border ${
                  eligibilityOutcome.eligible
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                {eligibilityOutcome.eligible ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <Info className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider">
                    {eligibilityOutcome.eligible ? 'Preliminary Eligibility: Qualified' : 'Additional Pathway Recommended'}
                  </p>
                  <p className="mt-1 text-sm font-medium leading-relaxed">{eligibilityOutcome.verdict}</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-[#0B1F3A] uppercase tracking-wider">
                  Official Entry Requirements for This Level
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{eligibilityOutcome.requirementSummary}</p>
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-[#0B1F3A] uppercase tracking-wider">
                  Applicable SAUT Arusha Programmes
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {eligibilityOutcome.courses.map((c) => (
                    <li key={c.slug}>
                      <Link
                        to={`/academics/${c.slug}`}
                        className="flex items-center justify-between rounded-md border border-slate-200 bg-[#F8F7F4] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0B1F3A] hover:border-[#0B1F3A] transition-colors"
                      >
                        <span>{c.label}</span>
                        <ArrowRight className="h-4 w-4 text-[#A61B22] shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Final verification of transcripts and intake slots is completed through OAS.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href="https://oas.sautarusha.ac.tz/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15345C] transition-colors"
                  >
                    Apply on OAS Portal <ExternalLink className="h-3.5 w-3.5 text-[#E8C55A]" />
                  </a>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:border-[#0B1F3A] transition-colors"
                  >
                    Ask Admissions Desk
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Academic Documents & Calendar */}
      <section id="documents" className="py-16 bg-[#F8F7F4] border-t border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A61B22]">Academic Governance</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
              Academic Guides, Regulations &amp; Official Documents
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Download official 2026/2027 institutional schedules, OAS programme qualification guides, and application forms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documents.map((doc) => (
              <a
                key={doc.id}
                href={doc.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-4 card-radius bg-white border border-slate-200 p-5 hover:border-[#0B1F3A] transition-colors"
              >
                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 text-[#A61B22] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-sm text-[#0B1F3A]">{doc.title}</p>
                    {doc.description && <p className="text-xs text-slate-600 mt-1">{doc.description}</p>}
                  </div>
                </div>
                <span className="text-xs font-bold text-[#0B1F3A] shrink-0">PDF ↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
