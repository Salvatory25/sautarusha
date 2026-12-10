import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ExternalLink, FileText, Search, Microscope, Users } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';
import type { Publication } from '../types';

export function ResearchPage() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [query, setQuery] = useState('');
  const [pubType, setPubType] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (pubType !== 'All') params.set('type', pubType);

    apiRequest<{ publications: Publication[] }>(`/api/v1/publications?${params.toString()}`)
      .then((res) => setPublications(res.publications))
      .catch(() => setPublications([]))
      .finally(() => setLoading(false));
  }, [query, pubType]);

  return (
    <>
      <SeoHead
        title="Research & Publications — SAUT Arusha Centre"
        description="Explore academic research focus areas, institutional scholarship, faculty publications, and library resources at St. Augustine University of Tanzania — Arusha Centre."
        path="/research"
      />

      <PageHero
        eyebrow="Scholarship & Innovation"
        title="Research & Publications"
        subtitle="Advancing applied scholarship across Tanzanian jurisprudence, sustainable tourism & hospitality, financial governance, and educational leadership."
        breadcrumbs={[{ label: 'Research & Publications' }]}
      />

      {/* Core Research Pillars (grounded in actual SAUT Arusha academic departments) */}
      <section className="py-16 bg-[#F8F7F4] border-b border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <h2 className="text-2xl font-extrabold text-[#003580] mb-8">Departmental Research Focus Areas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Law & Regional Justice',
                desc: 'Constitutional governance, human rights, East African Community legal integration, and access to justice.',
              },
              {
                title: 'Education Management',
                desc: 'School leadership effectiveness, curriculum quality, teacher formation, and inclusive educational policy (MEM & BAED).',
              },
              {
                title: 'Accounting & Public Finance',
                desc: 'Financial accountability, SME governance, taxation, and sustainable enterprise development in Northern Tanzania.',
              },
              {
                title: 'Tourism & Cultural Heritage',
                desc: 'Eco-tourism sustainability, hospitality service excellence, and community-based heritage preservation in Arusha.',
              },
            ].map((area) => (
              <div key={area.title} className="card-radius bg-white border border-slate-200 p-6">
                <Microscope className="h-5 w-5 text-[#F5B400] mb-3" />
                <h3 className="text-base font-bold text-[#003580]">{area.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{area.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Institutional Publications Repository (CMS-Backed) */}
      <section className="py-16 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#003580]">Publications Repository</h2>
              <p className="mt-2 text-sm text-slate-600">
                Faculty research outputs, working papers, and conference proceedings managed directly by authorized SAUT Arusha academic staff.
              </p>
            </div>
            <a
              href="https://library.sautarusha.ac.tz/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-[#003580] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15345C] self-start md:self-auto"
            >
              <BookOpen className="h-4 w-4 text-[#F5B400]" />
              Access SAUT Arusha Digital Library
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
            <div className="relative sm:col-span-2">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search publications by title, author, or keyword..."
                className="w-full rounded-md border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-[#003580] focus:outline-none"
              />
            </div>
            <select
              value={pubType}
              onChange={(e) => setPubType(e.target.value)}
              aria-label="Filter publication type"
              className="rounded-md border border-slate-300 px-4 py-2.5 text-sm focus:border-[#003580] focus:outline-none"
            >
              <option value="All">All Publication Types</option>
              <option value="Journal Article">Journal Article</option>
              <option value="Conference Paper">Conference Paper</option>
              <option value="Research Project">Research Project</option>
              <option value="Working Paper">Working Paper</option>
              <option value="Book Chapter">Book Chapter</option>
            </select>
          </div>

          {loading ? (
            <p className="py-10 text-center text-sm text-slate-500">Loading repository...</p>
          ) : publications.length === 0 ? (
            <div className="card-radius border border-dashed border-slate-300 bg-[#F8F7F4] p-10 text-center max-w-3xl mx-auto">
              <FileText className="h-10 w-10 text-[#F5B400] mx-auto mb-3" />
              <h3 className="text-lg font-bold text-[#003580]">Verified Faculty Publications Awaiting Upload</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                To maintain strict scholarly integrity, no synthetic or unverified academic papers are displayed here. Authorized SAUT Arusha researchers and department editors can publish verified journal articles, conference papers, and research projects directly through the{' '}
                <Link to="/admin" className="font-bold text-[#003580] underline">
                  SAUT Arusha CMS Research Module
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {publications.map((pub) => (
                <article key={pub.id} className="card-radius border border-slate-200 p-6 hover:border-[#003580]/40 transition-colors">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0052B4]">
                    <span>{pub.publication_type}</span>
                    <span>·</span>
                    <span>{pub.year}</span>
                    {pub.department_name && (
                      <>
                        <span>·</span>
                        <span className="text-slate-500">{pub.department_name}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-[#003580]">{pub.title}</h3>
                  <p className="mt-1 text-xs font-medium text-slate-600 flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#F5B400]" /> {pub.authors}
                  </p>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">{pub.abstract}</p>
                  <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold">
                    {pub.pdf_url && (
                      <a href={pub.pdf_url} target="_blank" rel="noopener noreferrer" className="text-[#003580] hover:text-[#0052B4] underline">
                        Download PDF
                      </a>
                    )}
                    {pub.external_url && (
                      <a href={pub.external_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#003580] hover:text-[#0052B4] underline">
                        External DOI / Link <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
