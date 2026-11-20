import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock, ExternalLink, FileText, GraduationCap, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { apiRequest, formatTsh, levelLabel } from '../lib/api';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';
import type { Programme } from '../types';

const LEVELS = [
  { id: 'all', label: 'All Programmes' },
  { id: 'undergraduate', label: 'Undergraduate Degrees' },
  { id: 'postgraduate', label: 'Postgraduate (Master’s)' },
  { id: 'diploma', label: 'Diploma (Evening)' },
  { id: 'certificate', label: 'Certificate (Evening)' },
];

export function AcademicsPage() {
  const { site } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLevel = searchParams.get('level') || 'all';
  const initialDept = searchParams.get('department') || '';
  const initialQuery = searchParams.get('q') || '';

  const [level, setLevel] = useState(initialLevel);
  const [department, setDepartment] = useState(initialDept);
  const [query, setQuery] = useState(initialQuery);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [loading, setLoading] = useState(true);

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
      .catch(() => setProgrammes([]))
      .finally(() => setLoading(false));
  }, [level, department, query]);

  const handleLevelChange = (next: string) => {
    setLevel(next);
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'all') nextParams.delete('level');
    else nextParams.set('level', next);
    setSearchParams(nextParams);
  };

  const departments = site?.departments || [];
  const documents = site?.documents || [];

  return (
    <>
      <SeoHead
        title="Academic Programmes — SAUT Arusha Centre"
        description="Browse accredited Certificate, Diploma, Undergraduate Bachelor, and Master's programmes at St. Augustine University of Tanzania — Arusha Centre."
        path="/academics"
      />

      <PageHero
        eyebrow="Academic Directory"
        title="Academic Programmes"
        subtitle="Explore our accredited Certificate, Diploma, Undergraduate, and Postgraduate courses offered across Law, Business Studies, Education, and Tourism & Hospitality Management."
        breadcrumbs={[{ label: 'Academics' }]}
      />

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
                placeholder="Filter programmes by title or code (e.g., LLB, BAF, MEM)..."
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
          {loading ? (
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
                      <span className="text-xs font-bold text-slate-500">{p.code}</span>
                    </div>
                    <h2 className="text-xl font-bold text-[#0B1F3A] leading-snug">
                      <Link to={`/academics/${p.slug}`} className="hover:text-[#A61B22] transition-colors">
                        {p.title}
                      </Link>
                    </h2>
                    <p className="mt-1.5 text-xs font-semibold text-slate-500">{p.department_name}</p>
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

      {/* Academic Documents & Calendar */}
      <section id="documents" className="py-16 bg-[#F8F7F4] border-t border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A61B22]">Academic Governance</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
              Academic Calendar, Regulations &amp; Official Documents
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Download official 2026/2027 institutional schedules and forms. Note: The current official 2026/2027 University Almanac PDF is pending upload by the Academic Registrar (the legacy site linked an outdated 2024/2025 PDF).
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
