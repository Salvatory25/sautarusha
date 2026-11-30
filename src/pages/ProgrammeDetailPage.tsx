import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock, GraduationCap, Mail, Phone, Building2 } from 'lucide-react';
import { apiRequest, formatTsh, formatUsd, levelLabel } from '../lib/api';
import { FALLBACK_PROGRAMMES } from '../lib/fallbackData';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { Programme } from '../types';

export function ProgrammeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [programme, setProgramme] = useState<Programme | null>(
    () => FALLBACK_PROGRAMMES.find((p) => p.slug === slug) || null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    apiRequest<{ programme: Programme }>(`/api/v1/programmes/${encodeURIComponent(slug)}`)
      .then((res) => {
        setProgramme(res.programme);
        setError(null);
      })
      .catch((err) => {
        const fallback = FALLBACK_PROGRAMMES.find((p) => p.slug === slug);
        if (fallback) {
          setProgramme(fallback);
          setError(null);
        } else {
          setError(err instanceof Error ? err.message : 'Programme not found.');
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading && !programme) {
    return <div className="mx-auto max-w-5xl px-4 py-24 text-center text-sm text-slate-500">Loading programme details...</div>;
  }

  if (error || !programme) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Programme Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">{error || 'The requested programme could not be located.'}</p>
        <Link to="/academics" className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Academic Programmes
        </Link>
      </div>
    );
  }

  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: programme.title,
    courseCode: programme.code,
    description: programme.summary,
    provider: {
      '@type': 'CollegeOrUniversity',
      name: 'St. Augustine University of Tanzania — Arusha Centre',
      sameAs: 'https://sautarusha.ac.tz',
    },
  };

  return (
    <>
      <SeoHead
        title={programme.seo_title || `${programme.title} — SAUT Arusha Centre`}
        description={programme.seo_description || programme.summary}
        path={`/academics/${programme.slug}`}
        image={programme.featured_image || '/images/saut/IMG_0325-scaled.jpg'}
        jsonLd={courseJsonLd}
      />

      <section className="bg-[#0B1F3A] text-white py-14 lg:py-20">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <Breadcrumbs
            items={[
              { label: 'Academics', to: '/academics' },
              { label: programme.title },
            ]}
            light
          />
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="rounded bg-[#C89B1E] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-[#071426]">
              {levelLabel(programme.level)}
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Code: {programme.code}
              {programme.tcu_code ? ` · TCU/OAS Code: ${programme.tcu_code}` : ''}
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold max-w-4xl leading-tight">{programme.title}</h1>
          <p className="mt-4 max-w-2xl text-base text-slate-200 leading-relaxed">{programme.summary}</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Programme Specification */}
          <div className="lg:col-span-8 space-y-10">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0B1F3A]">Programme Overview</h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 whitespace-pre-line">{programme.overview}</p>
            </div>

            <div className="card-radius bg-[#F8F7F4] border border-slate-200 p-7">
              <h2 className="text-xl font-extrabold text-[#0B1F3A] flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-[#C89B1E]" />
                Verified Entry Requirements
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-700">{programme.entry_requirements}</p>
            </div>

            {programme.career_prospects && (
              <div>
                <h2 className="text-2xl font-extrabold text-[#0B1F3A]">Career &amp; Progression Pathways</h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600">{programme.career_prospects}</p>
              </div>
            )}

            {/* Official 2026/2027 Fee Schedule */}
            <div>
              <h2 className="text-2xl font-extrabold text-[#0B1F3A]">Official 2026/2027 Fee Summary</h2>
              <p className="mt-2 text-sm text-slate-600">
                Adopted from the official SAUT Arusha Centre 2026/2027 Fee Structure. Administrative charges include Examination Fee, Student ID (Year 1), SAUTSO Union, TCU Quality Assurance, Sustainability Fund, Capitation Fee, Provision Exam Results, and Registration Fee.
              </p>
              <div className="mt-5 overflow-x-auto card-radius border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#0B1F3A] text-white text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3.5">Fee Component</th>
                      <th className="px-5 py-3.5">Tanzanian Students (TSh)</th>
                      <th className="px-5 py-3.5">International Students (USD)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    <tr>
                      <td className="px-5 py-3.5 font-medium text-slate-900">Annual Tuition Fee</td>
                      <td className="px-5 py-3.5">{formatTsh(programme.tuition_tsh)}</td>
                      <td className="px-5 py-3.5">{formatUsd(programme.tuition_usd)}</td>
                    </tr>
                    <tr className="bg-[#F8F7F4]">
                      <td className="px-5 py-3.5 font-bold text-[#0B1F3A]">First Year Total (Tuition + Admin Fees)</td>
                      <td className="px-5 py-3.5 font-bold text-[#0B1F3A]">{formatTsh(programme.total_fee_tsh)}</td>
                      <td className="px-5 py-3.5 font-bold text-[#0B1F3A]">{formatUsd(programme.total_fee_usd)}</td>
                    </tr>
                    {programme.continuing_fee_tsh && (
                      <tr>
                        <td className="px-5 py-3.5 font-medium text-slate-900">Continuing Year(s) Total</td>
                        <td className="px-5 py-3.5">{formatTsh(programme.continuing_fee_tsh)}</td>
                        <td className="px-5 py-3.5">{formatUsd(programme.continuing_fee_usd)}</td>
                      </tr>
                    )}
                    <tr>
                      <td className="px-5 py-3.5 font-medium text-slate-900">Medical Capitation (Payable to NHIF)</td>
                      <td className="px-5 py-3.5">{formatTsh(programme.nhif_fee_tsh || 50400)}</td>
                      <td className="px-5 py-3.5">Per NHIF / Insurance Guidelines</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Key Facts Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="card-radius border border-slate-200 bg-[#F8F7F4] p-6 space-y-4">
              <h2 className="text-base font-extrabold text-[#0B1F3A] border-b border-slate-200 pb-3">
                Key Programme Facts
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <Building2 className="h-4 w-4 text-[#C89B1E] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Department / Faculty</p>
                    <p className="font-semibold text-slate-900">{programme.department_name}</p>
                    {programme.faculty_name && <p className="text-xs text-slate-600">{programme.faculty_name}</p>}
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-[#C89B1E] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Duration &amp; Study Mode</p>
                    <p className="font-semibold text-slate-900">{programme.duration}</p>
                    <p className="text-xs text-slate-600">{programme.study_mode}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <GraduationCap className="h-4 w-4 text-[#C89B1E] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Award Level</p>
                    <p className="font-semibold text-slate-900">{levelLabel(programme.level)}</p>
                  </div>
                </div>
              </div>

              <div className="pt-3 space-y-2.5">
                <a
                  href={programme.apply_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-3 text-sm font-bold text-white hover:bg-[#15345C] transition-colors"
                >
                  Apply Now (OAS Portal)
                  <ArrowUpRight className="h-4 w-4 text-[#E8C55A]" />
                </a>
                <a
                  href="/documents/SAUT-ARUSHA-CENTRE-FEES-STRUCTURE-2026-2027.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-[#0B1F3A] hover:border-[#0B1F3A] transition-colors"
                >
                  Download Full Fee Structure (PDF)
                </a>
              </div>
            </div>

            <div className="card-radius border border-slate-200 bg-white p-6 space-y-3 text-sm">
              <h3 className="font-bold text-[#0B1F3A]">Admissions Enquiries</h3>
              <p className="text-xs text-slate-600">Need guidance on eligibility or transfer credits?</p>
              <p className="flex items-center gap-2 text-xs font-medium text-slate-800">
                <Phone className="h-3.5 w-3.5 text-[#C89B1E]" /> {programme.department_phone || '+255 768 669 696'}
              </p>
              <p className="flex items-center gap-2 text-xs font-medium text-slate-800">
                <Mail className="h-3.5 w-3.5 text-[#C89B1E]" /> {programme.department_email || 'sautarusha@saut.ac.tz'}
              </p>
              <Link
                to={`/contact?programme=${encodeURIComponent(
                  programme.tcu_code ? `${programme.title} (${programme.tcu_code})` : programme.title
                )}&source=programme_inquiry`}
                className="inline-block pt-1 text-xs font-bold text-[#0B1F3A] underline"
              >
                Request Programme Guidance →
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
