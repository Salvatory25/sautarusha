import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Search, ExternalLink } from 'lucide-react';
import { apiRequest, formatDate } from '../lib/api';
import { FALLBACK_EVENTS, FALLBACK_NEWS } from '../lib/fallbackData';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';
import type { NewsArticle, UniversityEvent } from '../types';

const CATEGORIES = [
  'All',
  'University News',
  'Academic News',
  'Student Activities',
  'Research',
  'Announcements',
  'Events',
];

export function NewsPage() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [articles, setArticles] = useState<NewsArticle[]>(FALLBACK_NEWS);
  const [events, setEvents] = useState<UniversityEvent[]>(FALLBACK_EVENTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (query.trim()) params.set('q', query.trim());

    Promise.all([
      apiRequest<{ articles: NewsArticle[] }>(`/api/v1/news?${params.toString()}`),
      apiRequest<{ events: UniversityEvent[] }>('/api/v1/events'),
    ])
      .then(([nRes, eRes]) => {
        setArticles(nRes.articles);
        setEvents(eRes.events);
      })
      .catch(() => {
        const qLower = query.trim().toLowerCase();
        setArticles(
          FALLBACK_NEWS.filter((a) => {
            if (category !== 'All' && a.category !== category) return false;
            if (qLower && !`${a.title} ${a.excerpt} ${a.content || ''}`.toLowerCase().includes(qLower)) return false;
            return true;
          })
        );
        setEvents(FALLBACK_EVENTS);
      })
      .finally(() => setLoading(false));
  }, [category, query]);

  return (
    <>
      <SeoHead
        title="News, Announcements & Events — SAUT Arusha Centre"
        description="Read the latest official university news, admissions announcements, student activities, and upcoming events from St. Augustine University of Tanzania — Arusha Centre."
        path="/news"
      />

      <PageHero
        eyebrow="Official Communications"
        title="News, Announcements & Events"
        subtitle="Stay informed with verified university updates, admission notices, departmental highlights, and upcoming campus events."
        breadcrumbs={[{ label: 'News & Events' }]}
      />

      <section className="bg-[#F8F7F4] border-b border-slate-200 py-6">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20 space-y-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3.5 py-2 text-xs font-bold transition-colors ${
                  category === cat
                    ? 'bg-[#003580] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#003580]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search news and announcements..."
              aria-label="Search news"
              className="w-full rounded-md border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#003580] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <h2 className="text-2xl font-extrabold text-[#003580] mb-8">Latest Articles</h2>
          {loading ? (
            <p className="py-12 text-center text-sm text-slate-500">Loading university news...</p>
          ) : articles.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">No published articles match this category.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="card-radius border border-slate-200 bg-white overflow-hidden hover:shadow-md transition-shadow flex flex-col"
                >
                  <Link to={`/news/${article.slug}`} className="block h-48 bg-slate-100 overflow-hidden">
                    <img
                      src={article.featured_image || '/images/saut/IMG_0325-scaled.jpg'}
                      alt={article.title}
                      className="h-full w-full object-cover hover:scale-103 transition-transform duration-500"
                      loading="lazy"
                    />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                        <span className="font-bold uppercase tracking-wider text-[#0052B4]">{article.category}</span>
                        <span>·</span>
                        <time dateTime={article.published_at || ''}>{formatDate(article.published_at)}</time>
                      </div>
                      <h3 className="text-lg font-bold text-[#003580] leading-snug">
                        <Link to={`/news/${article.slug}`} className="hover:text-[#0052B4] transition-colors">
                          {article.title}
                        </Link>
                      </h3>
                      <p className="mt-2.5 text-sm text-slate-600 line-clamp-3 leading-relaxed">{article.excerpt}</p>
                    </div>
                    <Link
                      to={`/news/${article.slug}`}
                      className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#003580] hover:text-[#0052B4]"
                    >
                      Read Full Story <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* University Events */}
      <section id="events" className="py-16 bg-[#F8F7F4] border-t border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="flex items-center gap-2 mb-8">
            <Calendar className="h-6 w-6 text-[#F5B400]" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#003580]">University Events Calendar</h2>
          </div>

          <div className="space-y-5">
            {events.map((ev) => (
              <article
                key={ev.id}
                className="card-radius bg-white border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-[#003580] px-2.5 py-0.5 font-bold uppercase tracking-wider text-[#F5B400]">
                      {ev.category}
                    </span>
                    <span className="font-semibold text-slate-700">{formatDate(ev.start_date)}</span>
                    {ev.end_date && ev.end_date !== ev.start_date && (
                      <span className="text-slate-500">– {formatDate(ev.end_date)}</span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-[#003580]">{ev.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{ev.summary}</p>
                  <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#F5B400]" /> {ev.location}
                  </p>
                </div>
                {ev.registration_url && (
                  <a
                    href={ev.registration_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#003580] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#15345C] shrink-0 self-start md:self-center"
                  >
                    Event Portal <ExternalLink className="h-3.5 w-3.5 text-[#F5B400]" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
