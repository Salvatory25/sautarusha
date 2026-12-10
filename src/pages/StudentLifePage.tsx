import { Link } from 'react-router-dom';
import { Users, HeartHandshake, BookOpen, Shield, Award, MapPin, ArrowRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';

export function StudentLifePage() {
  const { site } = useSite();
  const inst = site?.settings?.institution;

  return (
    <>
      <SeoHead
        title="Student Life & Campus Experience — SAUT Arusha Centre"
        description="Discover student life at St. Augustine University of Tanzania — Arusha Centre: SAUTSO student government, campus facilities, welfare, academic exhibitions, and our 2,000+ Alumni Network."
        path="/student-life"
      />

      <PageHero
        eyebrow="Campus Community"
        title="Student Life at SAUT Arusha"
        subtitle="A welcoming, inclusive, value-based university family in the heart of Arusha City where academic growth meets leadership, culture, and service."
        breadcrumbs={[{ label: 'Student Life' }]}
      />

      <section className="py-16 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {[
            {
              icon: Users,
              title: 'SAUTSO Student Government',
              body: 'The St. Augustine University of Tanzania Students’ Organization (SAUTSO) represents student voices across academic, welfare, cultural, and co-curricular initiatives at the Arusha Centre.',
            },
            {
              icon: BookOpen,
              title: 'Academic Societies & Exhibitions',
              body: 'Students engage in Law Day judicial activities, moot court advocacy, Tourism & Hospitality cultural exhibitions, and departmental academic seminars.',
            },
            {
              icon: HeartHandshake,
              title: 'Student Welfare & Healthcare (NHIF)',
              body: 'Student well-being is supported through campus counseling, value-based mentorship, and mandatory National Health Insurance Fund (NHIF) medical capitation coverage.',
            },
            {
              icon: Shield,
              title: 'Inclusive Community of All Beliefs',
              body: 'Rooted in SAUT’s Catholic heritage while warmly welcoming students of all faiths, traditions, and nationalities in an atmosphere of mutual respect.',
            },
            {
              icon: MapPin,
              title: 'Ngarenaro Campus & Arusha City',
              body: 'Located along Father Babu 1 Street near Kilombero Market, the campus provides accessible commuting and connection to Arusha’s civic, legal, and hospitality life.',
            },
            {
              icon: Award,
              title: 'Accommodation & Living Guidance',
              body: 'Guidance on approved nearby off-campus student residences and campus facilities is provided through the Office of the Dean of Students upon admission. [Housing details editable via CMS.]',
            },
          ].map((card) => (
            <div key={card.title} className="card-radius border border-slate-200 bg-[#F8F7F4] p-6">
              <card.icon className="h-6 w-6 text-[#F5B400] mb-3" />
              <h2 className="text-lg font-bold text-[#003580]">{card.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Authentic Photography Showcase */}
      <section className="py-16 bg-[#F8F7F4] border-y border-slate-200">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#003580] mb-8">Moments from Campus Life</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                img: '/images/saut/Law-Day.jpg',
                label: 'School of Law Day Observance',
                desc: 'Law students engaging directly with judges and advocates in Arusha.',
              },
              {
                img: '/images/saut/TourismLadies-1.jpg',
                label: 'Tourism & Cultural Heritage Showcase',
                desc: 'Practical exhibitions hosted by the Department of Tourism and Hospitality Management.',
              },
              {
                img: '/images/saut/IMG_0325-scaled.jpg',
                label: 'SAUT Arusha Graduation Ceremony',
                desc: 'Graduating cohorts celebrating academic completion with families and faculty.',
              },
            ].map((item) => (
              <figure key={item.label} className="card-radius bg-white border border-slate-200 overflow-hidden">
                <img src={item.img} alt={item.desc} className="h-56 w-full object-cover" loading="lazy" />
                <figcaption className="p-5">
                  <h3 className="font-bold text-[#003580] text-base">{item.label}</h3>
                  <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Alumni Network */}
      <section id="alumni" className="py-16 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="card-radius bg-[#003580] text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F5B400]">SAUT Arusha Alumni Network</p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold">Connected Beyond Graduation</h2>
              <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed">
                From your time as a student to your postgraduate career, SAUT Arusha support continues through the SAUT Arusha Alumni Network — connecting over 2,000 graduates serving in law, accounting, education, tourism, and public leadership.
              </p>
              {inst?.alumniNetworkNote && (
                <p className="mt-2 text-xs text-slate-400">{inst.alumniNetworkNote}</p>
              )}
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-md bg-[#F5B400] px-5 py-3 text-sm font-bold text-[#042159] hover:bg-[#F5B400] transition-colors shrink-0"
            >
              Connect With Alumni Office
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
