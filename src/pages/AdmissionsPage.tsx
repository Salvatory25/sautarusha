import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  Phone,
  Mail,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';

const FAQS = [
  {
    q: 'How do I submit my application to SAUT Arusha Centre?',
    a: 'All prospective students can apply online via the official SAUT Arusha Online Application System (https://oas.sautarusha.ac.tz/). Official downloadable forms for Certificate, Diploma, and Master of Arts in Education Management (MEM) programmes are also available in the Admissions Documents section below.',
  },
  {
    q: 'Are Certificate and Diploma programmes offered full-time or in the evening?',
    a: 'All Certificate (1 year) and Diploma (2 years) programmes in Business Administration, Accountancy, and Law are conducted in semester modules as Evening Programmes under the Department of Business Studies.',
  },
  {
    q: 'Are scholarships or student loans available?',
    a: 'Tanzanian students are strongly encouraged to apply for higher education financing through the Higher Education Students’ Loans Board (HESLB). Direct SAUT Arusha Centre institutional scholarships are currently not yet open; inquiries regarding government scholarships and partner grants can be directed to scholarships@sautarusha.ac.tz.',
  },
  {
    q: 'Is NHIF medical insurance mandatory for registering students?',
    a: 'Yes. As indicated in the official 2026/2027 Fee Structure, a Medical Capitation fee of TSh 50,400 is payable directly to NHIF for eligible students without existing NHIF coverage, alongside submission of the Student Medical Examination Form.',
  },
];

export function AdmissionsPage() {
  const { site } = useSite();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const inst = site?.settings?.institution;
  const documents = site?.documents || [];

  return (
    <>
      <SeoHead
        title="Admissions & 2026/2027 Fee Structure — SAUT Arusha Centre"
        description="Official 2026/2027 admission requirements, how to apply via OAS, transparent Tanzanian and international tuition fee tables, and downloadable joining instructions for SAUT Arusha Centre."
        path="/admissions"
      />

      <PageHero
        eyebrow={`Academic Year ${inst?.academicYear || '2026/2027'}`}
        title="Admissions & Fee Structure"
        subtitle="Clear, verified entry criteria, transparent Tanzanian and international fee schedules, and direct access to the SAUT Arusha Online Application System (OAS)."
        breadcrumbs={[{ label: 'Admissions' }]}
        actions={
          <a
            href="https://oas.sautarusha.ac.tz/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#B88A1E] px-6 py-3.5 font-ui text-xs font-bold uppercase tracking-[0.14em] text-[#06101F] hover:bg-[#DFB952] transition-colors"
          >
            Open Online Application (OAS)
            <ArrowUpRight className="h-4 w-4" />
          </a>
        }
      />

      {/* Step-by-Step How to Apply */}
      <section className="py-10 sm:py-16 bg-white border-b border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <h2 className="text-xl sm:text-3xl font-extrabold text-[#0B1F3A] mb-5 sm:mb-8">How to Apply</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6">
            {[
              {
                step: '01',
                title: 'Verify Eligibility',
                text: 'Check entry requirements for Certificate, Diploma, Bachelor, or Master’s programmes below.',
              },
              {
                step: '02',
                title: 'Apply Online via OAS',
                text: 'Create an applicant account at oas.sautarusha.ac.tz and select your preferred SAUT Arusha programme(s).',
              },
              {
                step: '03',
                title: 'Confirm Selection',
                text: 'Monitor Single & Multiple Admission lists (Round I & II) and confirm your slot per TCU guidelines.',
              },
              {
                step: '04',
                title: 'Register on Campus',
                text: 'Download Joining Instructions, complete the Medical Form, settle fees, and report to Ngarenaro Campus.',
              },
            ].map((s) => (
              <div key={s.step} className="card-radius border border-slate-200 bg-[#F8F7F4] p-6">
                <span className="text-2xl font-extrabold text-[#C89B1E]">{s.step}</span>
                <h3 className="mt-2 text-base font-bold text-[#0B1F3A]">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Entry Requirements */}
      <section className="py-16 bg-[#F8F7F4] border-b border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A61B22]">Eligibility Criteria</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mb-8">
            Verified Entry Requirements
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card-radius bg-white border border-slate-200 p-7">
              <h3 className="text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#C89B1E]" />
                Certificate Programmes (1 Year — Evening)
              </h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Minimum of <strong>four (4) passes in CSEE</strong> in non-religious subjects. A minimum pass of <strong>Grade D in English</strong> in CSEE is compulsory.
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Applies to: Certificate in Business Administration, Certificate in Accountancy, Certificate in Law.
              </p>
            </div>

            <div className="card-radius bg-white border border-slate-200 p-7">
              <h3 className="text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#C89B1E]" />
                Diploma Programmes (2 Years — Evening)
              </h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Minimum of <strong>One (1) principal pass and One (1) subsidiary in ACSEE</strong>, OR an <strong>NTA Level 4 Certificate</strong> in the respective course.
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Applies to: Diploma in Business Administration, Diploma in Accountancy, Diploma in Law.
              </p>
            </div>

            <div className="card-radius bg-white border border-slate-200 p-7">
              <h3 className="text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#C89B1E]" />
                Undergraduate Bachelor Degrees (3–4 Years)
              </h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                <strong>Two principal passes in ACSEE with a minimum of four (4) points</strong>, OR a relevant <strong>Diploma with a minimum 3.0 GPA</strong>, OR an <strong>Open Foundation Programme</strong> from the Open University of Tanzania (OUT).
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Applies to: Bachelor of Arts with Education (SAA01 — 3 yrs), Tourism &amp; Hospitality Management (SAA02 — 3 yrs), Bachelor of Laws (SAA03 — 4 yrs), Accounting &amp; Finance (SAA04 — 3 yrs).
              </p>
            </div>

            <div className="card-radius bg-white border border-slate-200 p-7">
              <h3 className="text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#C89B1E]" />
                Master of Arts in Education Management (SAAM01 — 2 Years)
              </h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                <strong>Second Class First Degree in Education with a minimum 2.7 GPA</strong>, OR a <strong>Postgraduate Diploma in Education with a minimum 4.0 GPA</strong>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Official 2026/2027 Fee Structure Table */}
      <section id="fees" className="py-16 bg-white border-b border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A61B22]">Financial Transparency</p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
                Official 2026/2027 Fee Structure
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Verified directly from the adopted SAUT Arusha Centre Academic Year 2026/2027 Fee Schedule. All categories include a separate NHIF Medical Capitation of <strong>TSh 50,400</strong> payable to NHIF.
              </p>
            </div>
            <a
              href="/documents/SAUT-ARUSHA-CENTRE-FEES-STRUCTURE-2026-2027.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15345C] self-start md:self-auto"
            >
              <FileText className="h-4 w-4 text-[#E8C55A]" />
              Download Official PDF
            </a>
          </div>

          <div className="overflow-x-auto card-radius border border-slate-200 shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0B1F3A] text-white text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-4">Programme Category</th>
                  <th className="px-5 py-4">Annual Tuition (TZ)</th>
                  <th className="px-5 py-4">Year 1 Total (TZ)</th>
                  <th className="px-5 py-4">Continuing Yr Total (TZ)</th>
                  <th className="px-5 py-4">Year 1 Total (Foreign)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="px-5 py-4 font-bold text-[#0B1F3A]">Certificate Programmes (1 Year)</td>
                  <td className="px-5 py-4">TSh 810,000</td>
                  <td className="px-5 py-4 font-semibold">TSh 1,100,600</td>
                  <td className="px-5 py-4 text-slate-400">N/A</td>
                  <td className="px-5 py-4 font-semibold">USD 480</td>
                </tr>
                <tr className="bg-[#F8F7F4]">
                  <td className="px-5 py-4 font-bold text-[#0B1F3A]">Diploma (Business Admin / Accountancy)</td>
                  <td className="px-5 py-4">TSh 860,000</td>
                  <td className="px-5 py-4 font-semibold">TSh 1,150,600</td>
                  <td className="px-5 py-4">TSh 1,140,600</td>
                  <td className="px-5 py-4 font-semibold">USD 505 (Yr 2: USD 500)</td>
                </tr>
                <tr>
                  <td className="px-5 py-4 font-bold text-[#0B1F3A]">Diploma in Law</td>
                  <td className="px-5 py-4">TSh 960,000</td>
                  <td className="px-5 py-4 font-semibold">TSh 1,250,600</td>
                  <td className="px-5 py-4">TSh 1,240,600</td>
                  <td className="px-5 py-4 font-semibold">USD 550 (Yr 2: USD 545)</td>
                </tr>
                <tr className="bg-[#F8F7F4]">
                  <td className="px-5 py-4 font-bold text-[#0B1F3A]">Undergraduate Bachelor Degrees (LLB, BAF, BAED, BScT)</td>
                  <td className="px-5 py-4">TSh 1,260,000</td>
                  <td className="px-5 py-4 font-semibold">TSh 1,550,600</td>
                  <td className="px-5 py-4">TSh 1,540,600</td>
                  <td className="px-5 py-4 font-semibold">USD 680 (Cont: USD 675)</td>
                </tr>
                <tr>
                  <td className="px-5 py-4 font-bold text-[#0B1F3A]">Master’s Programme (MEM)</td>
                  <td className="px-5 py-4">TSh 2,220,000 (Yr 2: 2,420,000)</td>
                  <td className="px-5 py-4 font-semibold">TSh 2,560,600</td>
                  <td className="px-5 py-4">TSh 2,750,600</td>
                  <td className="px-5 py-4 font-semibold">USD 1,110 (Yr 2: USD 1,105)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Financial Aid & Scholarships */}
      <section id="financial-aid" className="py-16 bg-[#F8F7F4] border-b border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A61B22]">Financial Aid</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">HESLB Loans &amp; Scholarships</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Eligible Tanzanian undergraduate students admitted to SAUT Arusha Centre are strongly encouraged to apply for higher education financing through the <strong>Higher Education Students’ Loans Board (HESLB)</strong>.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Please note: Per verified SAUT Arusha admissions guidance, a direct internal SAUT Arusha Centre scholarship programme is currently not open; prospective applicants may explore government scholarships or external partner grant programmes.
            </p>
            <div className="pt-2">
              <a
                href="https://www.heslb.go.tz/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white transition-colors"
              >
                Visit HESLB Official Portal <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 card-radius bg-white border border-slate-200 p-6 space-y-3 text-sm">
            <h3 className="font-bold text-[#0B1F3A] text-base">Admissions &amp; Scholarships Desk</h3>
            <p className="text-xs text-slate-600">{inst?.officeHours}</p>
            <div className="space-y-2 pt-2">
              {(inst?.phones || []).map((ph) => (
                <p key={ph} className="flex items-center gap-2 text-slate-800 font-medium">
                  <Phone className="h-4 w-4 text-[#C89B1E]" /> {ph}
                </p>
              ))}
              <p className="flex items-center gap-2 text-slate-800 font-medium">
                <Mail className="h-4 w-4 text-[#C89B1E]" /> {inst?.emailScholarships || 'scholarships@sautarusha.ac.tz'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Downloadable Admissions Documents & Selection Lists */}
      <section id="documents" className="py-16 bg-white border-b border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mb-6">
            Downloadable Forms, Joining Instructions &amp; Selection Lists
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documents.map((doc) => (
              <a
                key={doc.id}
                href={doc.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between gap-4 card-radius border border-slate-200 bg-[#F8F7F4] p-5 hover:border-[#0B1F3A] transition-colors"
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

      {/* Admissions FAQ */}
      <section className="py-16 bg-[#F8F7F4]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-6">
            <HelpCircle className="h-5 w-5 text-[#C89B1E]" />
            <h2 className="text-2xl font-extrabold text-[#0B1F3A]">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="card-radius border border-slate-200 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  aria-expanded={openFaq === idx}
                  className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-bold text-[#0B1F3A]"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#0B1F3A] hover:text-[#A61B22]"
            >
              <CheckCircle2 className="h-4 w-4 text-[#C89B1E]" />
              Still have an admissions question? Contact our Admissions Desk →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
