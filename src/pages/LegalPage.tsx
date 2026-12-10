import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy — SAUT Arusha Centre"
        description="Privacy Policy for St. Augustine University of Tanzania (SAUT) — Arusha Centre official digital platform."
        path="/privacy-policy"
      />
      <section className="bg-[#003580] text-white py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Privacy Policy' }]} light />
          <h1 className="text-3xl sm:text-4xl font-extrabold">Privacy Policy</h1>
        </div>
      </section>
      <section className="py-14 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 prose-academic">
          <p>
            St. Augustine University of Tanzania (SAUT) — Arusha Centre respects the privacy of prospective students, current students, parents, staff, alumni, and visitors interacting with <strong>sautarusha.ac.tz</strong>.
          </p>
          <h2>1. Information We Collect</h2>
          <p>
            We collect personal information only when you voluntarily submit it through our Contact Us form (name, email, phone number, department, inquiry) or Newsletter subscription (email address with explicit opt-in consent).
          </p>
          <h2>2. How We Use Information</h2>
          <p>
            Submitted inquiries are stored securely in our protected institutional database solely to respond to admissions, academic, or administrative questions and to send authorized SAUT Arusha updates when you opt in. We never sell or lease personal data to third parties.
          </p>
          <h2>3. External University Systems</h2>
          <p>
            Online applications (OAS), academic records (SARIS), digital library access, and staff webmail are hosted on dedicated institutional systems with their own authentication controls.
          </p>
          <h2>4. Security &amp; Data Protection</h2>
          <p>
            All administrative endpoints are protected by encrypted sessions, role-based access control, HTTPS transport encryption, and audit logging. For privacy inquiries or data removal requests, email <a href="mailto:sautarusha@saut.ac.tz">sautarusha@saut.ac.tz</a>.
          </p>
        </div>
      </section>
    </>
  );
}

export function AccessibilityPage() {
  return (
    <>
      <SeoHead
        title="Accessibility Statement — SAUT Arusha Centre"
        description="WCAG 2.2 AA accessibility commitment and assistive support statement for SAUT Arusha Centre."
        path="/accessibility"
      />
      <section className="bg-[#003580] text-white py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Accessibility Statement' }]} light />
          <h1 className="text-3xl sm:text-4xl font-extrabold">Accessibility Statement</h1>
        </div>
      </section>
      <section className="py-14 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 prose-academic">
          <p>
            St. Augustine University of Tanzania — Arusha Centre is committed to making our digital platform accessible to all visitors, including people using assistive technologies, aligned with <strong>WCAG 2.2 Level AA</strong> guidelines.
          </p>
          <h2>Implemented Accessibility Measures</h2>
          <ul>
            <li>Full keyboard navigation across menus, dropdowns, search dialogs, and forms with visible focus indicators.</li>
            <li>Skip-to-main-content navigation landmark and logical heading hierarchy (`h1` through `h4`).</li>
            <li>Accessible colour contrast meeting WCAG AA ratios across primary navy, gold, crimson, and light surfaces.</li>
            <li>Descriptive alternative text for genuine institutional photographs and ARIA labels for interactive controls.</li>
            <li>Responsive mobile-first layouts without horizontal overflow across smartphones, tablets, and desktop screens.</li>
          </ul>
          <h2>Feedback &amp; Support</h2>
          <p>
            If you encounter any accessibility barrier on this website or require an admissions document in an alternative accessible format, please contact <a href="mailto:sautarusha@saut.ac.tz">sautarusha@saut.ac.tz</a> or call <strong>+255 768 669 696</strong>.
          </p>
        </div>
      </section>
    </>
  );
}
