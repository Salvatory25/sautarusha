import { Link } from 'react-router-dom';
import { Globe, GraduationCap, Compass, ShieldCheck, ArrowUpRight, Mail } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';

export function InternationalPage() {
  return (
    <>
      <SeoHead
        title="International Relations & Global Students — SAUT Arusha Centre"
        description="International student admissions, USD 2026/2027 fee structure, and global institutional collaboration enquiries at St. Augustine University of Tanzania — Arusha Centre."
        path="/international"
      />

      <PageHero
        eyebrow="Global Academic Engagement"
        title="International Relations"
        subtitle="Located in Arusha — East Africa's diplomatic capital and gateway to global conservation and tourism — SAUT Arusha Centre welcomes international students and institutional collaborations."
        breadcrumbs={[{ label: 'International Relations' }]}
      />

      <section className="py-16 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">Study in Arusha as an International Student</h2>
            <p className="text-base text-slate-600 leading-relaxed">
              SAUT Arusha Centre welcomes applicants from across the East African Community (EAC), Southern African Development Community (SADC), and worldwide. All degree, diploma, and certificate programmes are taught in English and follow transparent international fee schedules published in the official 2026/2027 Fee Structure.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Certificate Programmes (1 Yr)', fee: 'USD 480 total / year' },
                { label: 'Diploma (Business / Accountancy)', fee: 'USD 505 (Yr 1) · USD 500 (Yr 2)' },
                { label: 'Diploma in Law (2 Yrs)', fee: 'USD 550 (Yr 1) · USD 545 (Yr 2)' },
                { label: 'Undergraduate Degrees (LLB, BAF, BAED, BScT)', fee: 'USD 680 (Yr 1) · USD 675 (Cont.)' },
                { label: 'Master of Arts in Education Management (MEM)', fee: 'USD 1,110 (Yr 1) · USD 1,105 (Yr 2)' },
              ].map((row) => (
                <div key={row.label} className="card-radius border border-slate-200 bg-[#F8F7F4] p-4">
                  <p className="text-xs font-bold text-[#0B1F3A]">{row.label}</p>
                  <p className="mt-1 text-sm font-extrabold text-[#A61B22]">{row.fee}</p>
                </div>
              ))}
            </div>

            <div className="card-radius border border-amber-200 bg-amber-50/70 p-5 text-sm text-amber-950">
              <p className="font-bold text-amber-900">Verified Institutional Partnerships Directory (CMS-Managed)</p>
              <p className="mt-1 leading-relaxed">
                SAUT Arusha only publishes formally verified Memoranda of Understanding (MoUs), active academic exchange agreements, and international partners. Partner listings and exchange callouts are managed exclusively through the authenticated CMS once formally verified by the Internationalization Office.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="card-radius border border-slate-200 bg-[#F8F7F4] p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#0B1F3A]">International Applicant Checklist</h3>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <GraduationCap className="h-4 w-4 text-[#C89B1E] mt-1 shrink-0" />
                  Obtain foreign qualification equivalence from NECTA (secondary) or TCU (post-secondary) as required by Tanzanian higher education regulations.
                </li>
                <li className="flex items-start gap-2.5">
                  <Compass className="h-4 w-4 text-[#C89B1E] mt-1 shrink-0" />
                  Submit your online application via the official SAUT Arusha Online Application System (OAS).
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#C89B1E] mt-1 shrink-0" />
                  Coordinate Tanzanian Student Pass / immigration clearance and medical insurance upon issuance of your admission letter.
                </li>
              </ul>
              <div className="pt-2 space-y-2.5">
                <a
                  href="https://oas.sautarusha.ac.tz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-3 text-sm font-bold text-white hover:bg-[#15345C]"
                >
                  Apply Online (OAS) <ArrowUpRight className="h-4 w-4 text-[#E8C55A]" />
                </a>
                <Link
                  to="/contact"
                  className="flex w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-[#0B1F3A]"
                >
                  <Mail className="h-4 w-4" /> International Partnership Enquiries
                </Link>
              </div>
            </div>

            <div className="card-radius border border-slate-200 p-6 bg-white">
              <Globe className="h-6 w-6 text-[#C89B1E] mb-2" />
              <h3 className="font-bold text-[#0B1F3A]">Propose a Collaboration</h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Universities, research centres, and international organizations interested in faculty exchanges, joint research, or student mobility with SAUT Arusha Centre may contact <a href="mailto:sautarusha@saut.ac.tz" className="font-semibold text-[#0B1F3A] underline">sautarusha@saut.ac.tz</a>.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
