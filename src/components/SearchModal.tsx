import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, GraduationCap, Newspaper, Calendar, FileText, ArrowRight, BookOpen } from 'lucide-react';
import { apiRequest, formatDate, levelLabel } from '../lib/api';
import { FALLBACK_DOCUMENTS, filterFallbackProgrammes } from '../lib/fallbackData';

interface SearchResponse {
  query: string;
  programmes: Array<{
    id: number;
    code: string;
    tcu_code?: string | null;
    title: string;
    slug: string;
    level: string;
    duration: string;
  }>;
  news: Array<{ id: number; title: string; slug: string; category: string; published_at: string }>;
  events: Array<{ id: number; title: string; slug: string; start_date: string; location: string }>;
  documents: Array<{ id: number; title: string; category: string; file_url: string; is_external: number }>;
  publications: Array<{ id: number; title: string; authors: string; year: number }>;
}

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
      setResults(null);
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiRequest<SearchResponse>(`/api/v1/search?q=${encodeURIComponent(trimmed)}`);
        setResults(data);
      } catch {
        const lower = trimmed.toLowerCase();
        setResults({
          query: trimmed,
          programmes: filterFallbackProgrammes({ q: trimmed }),
          news: [],
          events: [],
          documents: FALLBACK_DOCUMENTS.filter(
            (d) => d.title.toLowerCase().includes(lower) || (d.description || '').toLowerCase().includes(lower)
          ),
          publications: [],
        });
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  const totalHits = results
    ? results.programmes.length +
      results.news.length +
      results.events.length +
      results.documents.length +
      results.publications.length
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/65 p-4 pt-16 sm:pt-24 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Search SAUT Arusha website"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <Search className="h-5 w-5 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search programmes (e.g., Law, BAF, MEM), admissions, fees, news..."
            className="w-full text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
            aria-label="Search query"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Close search"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5">
          {query.trim().length < 2 ? (
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Popular Institutional Searches</p>
              <div className="flex flex-wrap gap-2">
                {['Bachelor of Laws', 'Accounting', 'Education', 'Tourism', 'Fee Structure', 'MEM', 'Diploma'].map(
                  (term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm text-slate-700 hover:border-[#0B1F3A] hover:text-[#0B1F3A] transition-colors"
                    >
                      {term}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Searching SAUT Arusha records...</p>
          ) : results && totalHits === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-medium text-slate-800">No results found for "{query}".</p>
              <p className="mt-1 text-xs text-slate-500">
                Try searching by programme name (Law, BAF, BAED, BScT, MEM), fees, or admissions.
              </p>
            </div>
          ) : results ? (
            <div className="space-y-6">
              {results.programmes.length > 0 && (
                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <GraduationCap className="h-4 w-4 text-[#C89B1E]" /> Academic Programmes
                  </h3>
                  <ul className="divide-y divide-slate-100">
                    {results.programmes.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={`/academics/${p.slug}`}
                          onClick={onClose}
                          className="flex items-center justify-between py-2.5 hover:text-[#0B1F3A] group"
                        >
                          <div>
                            <p className="font-semibold text-slate-900 group-hover:text-[#0B1F3A]">{p.title}</p>
                            <p className="text-xs text-slate-500">
                              {levelLabel(p.level)} · {p.duration}
                              {p.tcu_code ? ` · ${p.tcu_code}` : ` · ${p.code}`}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#C89B1E]" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.news.length > 0 && (
                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Newspaper className="h-4 w-4 text-[#C89B1E]" /> News & Announcements
                  </h3>
                  <ul className="divide-y divide-slate-100">
                    {results.news.map((n) => (
                      <li key={n.id}>
                        <Link
                          to={`/news/${n.slug}`}
                          onClick={onClose}
                          className="block py-2.5 hover:text-[#0B1F3A]"
                        >
                          <p className="font-medium text-slate-900">{n.title}</p>
                          <p className="text-xs text-slate-500">
                            {n.category} · {formatDate(n.published_at)}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.events.length > 0 && (
                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Calendar className="h-4 w-4 text-[#C89B1E]" /> Events
                  </h3>
                  <ul className="divide-y divide-slate-100">
                    {results.events.map((ev) => (
                      <li key={ev.id}>
                        <Link to={`/news#events`} onClick={onClose} className="block py-2.5 hover:text-[#0B1F3A]">
                          <p className="font-medium text-slate-900">{ev.title}</p>
                          <p className="text-xs text-slate-500">
                            {formatDate(ev.start_date)} · {ev.location}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.documents.length > 0 && (
                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <FileText className="h-4 w-4 text-[#C89B1E]" /> Official Documents
                  </h3>
                  <ul className="divide-y divide-slate-100">
                    {results.documents.map((doc) => (
                      <li key={doc.id}>
                        <a
                          href={doc.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between py-2.5 text-sm font-medium text-slate-900 hover:text-[#0B1F3A]"
                        >
                          <span>{doc.title}</span>
                          <span className="text-xs text-slate-500">PDF</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.publications.length > 0 && (
                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <BookOpen className="h-4 w-4 text-[#C89B1E]" /> Research Publications
                  </h3>
                  <ul className="divide-y divide-slate-100">
                    {results.publications.map((pub) => (
                      <li key={pub.id}>
                        <Link to="/research" onClick={onClose} className="block py-2.5">
                          <p className="font-medium text-slate-900">{pub.title}</p>
                          <p className="text-xs text-slate-500">
                            {pub.authors} ({pub.year})
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
