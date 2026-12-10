import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { apiRequest, formatDate } from '../lib/api';
import { FALLBACK_NEWS } from '../lib/fallbackData';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { NewsArticle } from '../types';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<NewsArticle | null>(
    () => FALLBACK_NEWS.find((a) => a.slug === slug) || null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    apiRequest<{ article: NewsArticle }>(`/api/v1/news/${encodeURIComponent(slug)}`)
      .then((res) => setArticle(res.article))
      .catch(() => setArticle(FALLBACK_NEWS.find((a) => a.slug === slug) || null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading && !article) {
    return <div className="mx-auto max-w-4xl px-4 py-24 text-center text-sm text-slate-500">Loading article...</div>;
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold text-[#003580]">Article Not Found</h1>
        <Link to="/news" className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#003580] px-5 py-2.5 text-sm font-bold text-white">
          <ArrowLeft className="h-4 w-4" /> Back to News &amp; Events
        </Link>
      </div>
    );
  }

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.published_at,
    author: { '@type': 'Organization', name: article.author_name },
    publisher: {
      '@type': 'CollegeOrUniversity',
      name: 'St. Augustine University of Tanzania — Arusha Centre',
    },
  };

  return (
    <>
      <SeoHead
        title={article.seo_title || article.title}
        description={article.seo_description || article.excerpt}
        path={`/news/${article.slug}`}
        image={article.featured_image || '/images/saut/IMG_0325-scaled.jpg'}
        type="article"
        jsonLd={articleJsonLd}
      />

      <article className="bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'News & Events', to: '/news' },
              { label: article.title },
            ]}
          />

          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0052B4]">{article.category}</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#003580] leading-tight">{article.title}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-slate-500 border-b border-slate-200 pb-6">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-[#F5B400]" /> {article.author_name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#F5B400]" /> {formatDate(article.published_at)}
            </span>
          </div>

          {article.featured_image && (
            <figure className="my-8">
              <img
                src={article.featured_image}
                alt={article.title}
                className="w-full rounded-lg object-cover max-h-[460px] shadow-xs"
              />
            </figure>
          )}

          {/* Sanitized server-side HTML content */}
          <div
            className="prose-academic text-base"
            dangerouslySetInnerHTML={{ __html: article.content || '' }}
          />

          <div className="mt-12 pt-8 border-t border-slate-200">
            <Link
              to="/news"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#003580] hover:text-[#0052B4]"
            >
              <ArrowLeft className="h-4 w-4" /> Back to All News &amp; Announcements
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}
