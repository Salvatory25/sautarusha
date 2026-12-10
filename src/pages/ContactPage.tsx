import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { submitPublicInquiry } from '../lib/crmClient';
import { FALLBACK_PROGRAMMES } from '../lib/fallbackData';
import { SeoHead } from '../components/SeoHead';
import { PageHero } from '../components/PageHero';

export function ContactPage() {
  const { site } = useSite();
  const [searchParams] = useSearchParams();
  const inst = site?.settings?.institution;
  const departments = site?.departments || [];

  const prefilledProg = searchParams.get('programme') || '';
  const prefilledSource =
    searchParams.get('source') === 'programme_inquiry' ? ('programme_inquiry' as const) : ('contact_page' as const);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    department: 'Admissions Office',
    programme_interest: prefilledProg,
    subject: prefilledProg ? `Inquiry: ${prefilledProg}` : '',
    message: '',
    website: '', // Honeypot anti-spam trap
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (prefilledProg) {
      setForm((prev) => ({
        ...prev,
        programme_interest: prefilledProg,
        subject: prev.subject || `Inquiry: ${prefilledProg}`,
      }));
    }
  }, [prefilledProg]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await submitPublicInquiry({
        ...form,
        source: form.programme_interest ? prefilledSource : 'contact_page',
      });
      setFeedback({ type: 'ok', text: res.message });
      setForm({
        full_name: '',
        email: '',
        phone: '',
        department: 'Admissions Office',
        programme_interest: '',
        subject: '',
        message: '',
        website: '',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send message. Please check your inputs.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact Us — SAUT Arusha Centre"
        description="Contact St. Augustine University of Tanzania (SAUT) — Arusha Centre. Verified campus address at Ngarenaro, Father Babu 1 Street, Arusha, phone numbers, email, and inquiry form."
        path="/contact"
      />

      <PageHero
        eyebrow="Get in Touch"
        title="Contact SAUT Arusha Centre"
        subtitle="Reach our Admissions Office, Academic Departments, or Centre Administration at Ngarenaro Campus in Arusha, Tanzania."
        breadcrumbs={[{ label: 'Contact Us' }]}
      />

      <section className="py-16 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-14 xl:px-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Verified Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-2xl font-extrabold text-[#003580]">Official Contact Information</h2>

            <div className="card-radius border border-slate-200 bg-[#F8F7F4] p-6 space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#F5B400] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#003580]">Campus &amp; Postal Address</p>
                  <p className="text-slate-600 mt-0.5">
                    {inst?.physicalAddress || 'Ngarenaro Area, Father Babu 1 Street (near Kilombero Market), Arusha, Tanzania'}
                  </p>
                  <p className="text-slate-500 mt-1">{inst?.postalAddress || 'P.O. Box 12385, Arusha, Tanzania, East Africa'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-[#F5B400] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#003580]">Verified Admissions &amp; Centre Lines</p>
                  <div className="mt-1 space-y-1">
                    {(inst?.phones || ['+255 768 669 696', '+255 763 710 924', '+255 757 918 033']).map((ph) => (
                      <a key={ph} href={`tel:${ph.replace(/\s+/g, '')}`} className="block text-slate-700 hover:text-[#003580] font-medium">
                        {ph}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#F5B400] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#003580]">Official Email Addresses</p>
                  <p className="mt-1">
                    General: <a href={`mailto:${inst?.emailGeneral || 'sautarusha@saut.ac.tz'}`} className="underline text-[#003580] font-medium">{inst?.emailGeneral || 'sautarusha@saut.ac.tz'}</a>
                  </p>
                  <p className="mt-0.5">
                    Scholarships: <a href={`mailto:${inst?.emailScholarships || 'scholarships@sautarusha.ac.tz'}`} className="underline text-[#003580] font-medium">{inst?.emailScholarships || 'scholarships@sautarusha.ac.tz'}</a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-[#F5B400] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#003580]">Office Hours</p>
                  <p className="text-slate-600 mt-0.5">{inst?.officeHours}</p>
                </div>
              </div>
            </div>

            {/* Department Contacts */}
            <div className="card-radius border border-slate-200 p-6">
              <h3 className="font-bold text-[#003580] text-base mb-4">Academic Department Contacts</h3>
              <ul className="divide-y divide-slate-100 text-sm">
                {departments.map((d) => (
                  <li key={d.id} className="py-2.5">
                    <p className="font-semibold text-[#003580]">{d.name}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {d.contact_email} · {d.contact_phone}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Campus Map Verification Note */}
            <div className="card-radius border border-dashed border-slate-300 bg-slate-50 p-5 text-xs text-slate-600">
              <p className="font-bold text-[#003580]">Campus Map Pin (Ngarenaro, Father Babu 1 Street, Arusha)</p>
              <p className="mt-1 leading-relaxed">
                An interactive Google Maps embed will be activated once exact verified GPS coordinates and an authorized university Maps key are approved by SAUT Arusha IT.
              </p>
            </div>
          </div>

          {/* Secure Contact Form */}
          <div className="lg:col-span-7">
            <div className="card-radius border border-slate-200 bg-[#F8F7F4] p-7 sm:p-10">
              <h2 className="text-2xl font-extrabold text-[#003580]">Send an Official Inquiry</h2>
              <p className="mt-2 text-sm text-slate-600">
                Complete the form below. Messages are securely logged in the SAUT Arusha administration system for follow-up.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* Anti-spam honeypot */}
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#003580] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#003580] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Telephone (Optional)
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+255 ..."
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#003580] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-dept" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Office / Department
                    </label>
                    <select
                      id="contact-dept"
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#003580] focus:outline-none"
                    >
                      <option value="Admissions Office">Admissions Office</option>
                      <option value="General Enquiries">General Enquiries</option>
                      <option value="Department of Law">Department of Law</option>
                      <option value="Department of Business Studies">Department of Business Studies</option>
                      <option value="Department of Education">Department of Education</option>
                      <option value="Department of Tourism & Hospitality">Department of Tourism &amp; Hospitality</option>
                      <option value="Scholarships & Financial Aid">Scholarships &amp; Financial Aid</option>
                      <option value="International Relations">International Relations</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-programme" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Programme of Interest (Optional)
                    </label>
                    <select
                      id="contact-programme"
                      value={form.programme_interest}
                      onChange={(e) => setForm({ ...form, programme_interest: e.target.value })}
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#003580] focus:outline-none"
                    >
                      <option value="">General / Not Programme-Specific</option>
                      {FALLBACK_PROGRAMMES.map((p) => (
                        <option key={p.slug} value={p.tcu_code ? `${p.title} (${p.tcu_code})` : p.title}>
                          {p.tcu_code ? `${p.title} (${p.tcu_code})` : p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Subject *
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      minLength={3}
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#003580] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    minLength={10}
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#003580] focus:outline-none"
                  />
                </div>

                {feedback && (
                  <div
                    role="alert"
                    className={`flex items-start gap-2.5 rounded-md p-4 text-sm ${
                      feedback.type === 'ok'
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border border-red-200 text-red-900'
                    }`}
                  >
                    {feedback.type === 'ok' ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#003580] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#15345C] disabled:opacity-60 transition-colors"
                >
                  <Send className="h-4 w-4 text-[#F5B400]" />
                  {submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
