import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Mail, MapPin, Phone, ShieldCheck, Building2, BookOpen, ArrowRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { apiRequest } from '../lib/api';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';
import type { LeadershipProfile } from '../types';

export function AboutPage() {
  const { site } = useSite();
  const [leaders, setLeaders] = useState<LeadershipProfile[]>([]);

  useEffect(() => {
    apiRequest<{ leadership: LeadershipProfile[] }>('/api/v1/leadership')
      .then((res) => setLeaders(res.leadership))
      .catch(() => {});
  }, []);

  const inst = site?.settings?.institution;
  const departments = site?.departments || [];
  const director = leaders.find((l) => l.is_director) || site?.director;
  const otherLeaders = leaders.filter((l) => !l.is_director);

  return (
    <>
      <SeoHead
        title="About Us — SAUT Arusha Centre"
        description="Learn about St. Augustine University of Tanzania (SAUT) — Arusha Centre: our institutional identity, motto 'Building the City of God', Centre leadership, and academic departments."
        path="/about"
      />

      <PageHero
        eyebrow="Institutional Profile"
        title="About SAUT Arusha Centre"
        subtitle="Part of St. Augustine University of Tanzania (SAUT), advancing value-based higher education, ethical scholarship, and community transformation in Arusha City."
        breadcrumbs={[{ label: 'About Us' }]}
      />

      {/* Institutional Overview & History */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#003580]">Who We Are</h2>
            <p className="text-base leading-relaxed text-slate-600">
              St. Augustine University of Tanzania (SAUT) — Arusha Centre is an established higher-learning centre of St. Augustine University of Tanzania, strategically located at Ngarenaro along Father Babu 1 Street in the heart of Arusha City.
            </p>
            <p className="text-base leading-relaxed text-slate-600">
              Guided by the SAUT motto, <strong className="text-[#003580]">"Building the City of God"</strong>, the Centre warmly welcomes students of all beliefs, faiths, and cultural traditions. Our academic programmes combine rigorous theoretical foundations with practical, contemporary professional training tailored to East Africa's legal, commercial, educational, and tourism sectors.
            </p>

            {/* Institutional History Transparency Box */}
            <div className="card-radius border border-amber-200 bg-amber-50/70 p-5 text-sm text-amber-950">
              <p className="font-bold text-amber-900">Institutional Archive &amp; Historical Milestones (CMS-Managed)</p>
              <p className="mt-1 leading-relaxed text-amber-900/90">
                To maintain strict institutional accuracy, formal charter dates, Arusha Centre establishment chronology, and official TCU accreditation certificate references are maintained directly by the Office of the Centre Director through the CMS. Administrators can update this section at <Link to="/admin" className="underline font-semibold">/admin</Link>.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src="/images/saut/IMG_5839-scaled.jpg"
              alt="SAUT University leadership during academic convocation"
              className="w-full card-radius shadow-md object-cover aspect-[16/11]"
            />
            <div className="mt-6 card-radius bg-[#F8F7F4] border border-slate-200 p-6 space-y-3 text-sm">
              <h3 className="font-bold text-[#003580] text-base">Quick Institutional Facts</h3>
              <p><span className="font-semibold text-slate-900">Parent University:</span> St. Augustine University of Tanzania (SAUT)</p>
              <p><span className="font-semibold text-slate-900">Official Motto:</span> Building the City of God</p>
              <p><span className="font-semibold text-slate-900">Campus Location:</span> {inst?.physicalAddress}</p>
              <p><span className="font-semibold text-slate-900">Academic Focus:</span> Law, Business Studies, Education, Tourism &amp; Hospitality Management</p>
              <p><span className="font-semibold text-slate-900">Alumni Network:</span> Over 2,000 graduates (SAUT Arusha Alumni Network)</p>
            </div>
          </div>
        </div>
      </section>

      {/* Vision, Mission & Core Values */}
      <section className="py-16 bg-[#F8F7F4] border-y border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            <div className="card-radius bg-white border border-slate-200 p-7 border-t-4 border-t-[#003580]">
              <h2 className="text-xl font-extrabold text-[#003580]">Our Vision</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                To be a leading educational institution that enables students to become principled professionals who contribute actively on a local, national, and international scale and help transform society to become sustainable and inclusive.
              </p>
            </div>
            <div className="card-radius bg-white border border-slate-200 p-7 border-t-4 border-t-[#F5B400]">
              <h2 className="text-xl font-extrabold text-[#003580]">Our Mission</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                To promote high-quality, affordable, value-based university education through a wide-ranging, strategic, practical, and contemporary curriculum delivered in a culturally diverse and enriching learning environment at the heart of Arusha City.
              </p>
            </div>
            <div className="card-radius bg-white border border-slate-200 p-7 border-t-4 border-t-[#0052B4]">
              <h2 className="text-xl font-extrabold text-[#003580]">Core Institutional Ethos</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#F5B400]" /> Academic Excellence &amp; Practical Relevance</li>
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#F5B400]" /> Integrity &amp; Value-Based Formation</li>
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#F5B400]" /> Inclusivity Across All Beliefs &amp; Cultures</li>
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#F5B400]" /> Service to Society &amp; Sustainable Impact</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Centre Leadership & Director's Welcome */}
      <section id="leadership" className="py-16 lg:py-20 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0052B4]">Governance &amp; Administration</p>
            <h2 className="mt-2 text-3xl font-extrabold text-[#003580]">Centre Leadership</h2>
          </div>

          {director && (
            <div className="card-radius border border-slate-200 bg-[#F8F7F4] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-3">
                <img
                  src={director.portrait_url || '/images/saut/PIC-2.jpg'}
                  alt={director.full_name}
                  className="w-full max-w-[260px] card-radius object-cover shadow-md aspect-[4/5]"
                />
                <div className="mt-4">
                  <h3 className="text-lg font-bold text-[#003580]">{director.full_name}</h3>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0052B4] mt-0.5">
                    {director.designation}
                  </p>
                  {director.qualifications && (
                    <p className="text-xs text-slate-600 mt-1">{director.qualifications}</p>
                  )}
                </div>
              </div>
              <div className="lg:col-span-9 space-y-4">
                <h3 className="text-2xl font-bold text-[#003580]">Welcome Address from the Centre Director</h3>
                <p className="text-sm sm:text-base leading-relaxed text-slate-700 whitespace-pre-line">
                  {director.welcome_message}
                </p>
                <div className="pt-2">
                  <a
                    href="/documents/Directors-Note.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#003580] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15345C] transition-colors"
                  >
                    <FileText className="h-4 w-4 text-[#F5B400]" />
                    Download Signed Director's Note (PDF)
                  </a>
                </div>
              </div>
            </div>
          )}

          {otherLeaders.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherLeaders.map((leader) => (
                <div key={leader.id} className="card-radius border border-slate-200 p-6 bg-white">
                  <h3 className="text-base font-bold text-[#003580]">{leader.full_name}</h3>
                  <p className="text-xs font-semibold text-[#0052B4] mt-0.5">{leader.designation}</p>
                  {leader.qualifications && <p className="text-xs text-slate-500 mt-1">{leader.qualifications}</p>}
                  <p className="mt-3 text-sm text-slate-600">{leader.bio}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 card-radius border border-dashed border-slate-300 p-6 bg-slate-50 text-sm text-slate-600">
              <strong className="text-[#003580]">Additional Centre Administrative Officers &amp; Organogram:</strong> Verified names and portraits for Deputy Directors, Academic Registrar, Bursar, Dean of Students, and Heads of Department can be added directly via the protected CMS Leadership Manager without exposing unverified placeholder names.
            </div>
          )}
        </div>
      </section>

      {/* Academic Departments */}
      <section id="departments" className="py-16 lg:py-20 bg-[#F8F7F4] border-t border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0052B4]">Academic Structure</p>
              <h2 className="mt-2 text-3xl font-extrabold text-[#003580]">Schools &amp; Academic Departments</h2>
            </div>
            <Link to="/academics" className="inline-flex items-center gap-1 text-sm font-bold text-[#003580] hover:text-[#0052B4]">
              Browse All Programmes <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {departments.map((dept) => (
              <div key={dept.id} className="card-radius bg-white border border-slate-200 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5B400]">
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                    {dept.faculty}
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-[#003580]">{dept.name}</h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{dept.description}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1"><Mail className="h-3.5 w-3.5 text-[#003580]" /> {dept.contact_email}</span>
                    <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-[#003580]" /> {dept.contact_phone}</span>
                  </div>
                  <Link
                    to={`/academics?department=${dept.slug}`}
                    className="inline-flex items-center gap-1 font-bold text-[#003580] hover:text-[#0052B4]"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Programmes
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Direct Contact Strip */}
          <div className="mt-12 card-radius bg-[#003580] text-white p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#F5B400] shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-base">Visit SAUT Arusha Centre</h3>
                <p className="text-sm text-slate-300 mt-0.5">{inst?.physicalAddress} · {inst?.postalAddress}</p>
              </div>
            </div>
            <Link
              to="/contact"
              className="rounded-md bg-[#F5B400] px-5 py-2.5 text-sm font-bold text-[#042159] hover:bg-[#F5B400] transition-colors shrink-0"
            >
              Contact Administration
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
