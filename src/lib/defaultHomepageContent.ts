import type { HomepageContent } from '../types';

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  hero: {
    eyebrow: 'WELCOME TO THE',
    headline: '10TH GRADUATION CEREMONY 2026',
    description:
      'St. Augustine University of Tanzania — Arusha Centre celebrates academic excellence in Law, Accounting & Finance, Education, and Tourism & Hospitality Management.',
    imageUrl: '/images/saut/IMG_0325-scaled.jpg',
    imageAlt: 'Graduating scholars of St. Augustine University of Tanzania — Arusha Centre',
    primaryCtaLabel: 'Apply Online (OAS)',
    primaryCtaUrl: 'https://oas.sautarusha.ac.tz/',
    primaryCtaExternal: true,
    secondaryCtaLabel: 'Explore Programmes',
    secondaryCtaUrl: '/academics',
    inquiryTitle: 'Request Admissions Guidance',
    inquirySubtitle:
      'Questions on entry requirements, fees, or courses? Message our Admissions Desk directly.',
    highlight1Badge: '10TH CONGREGATION',
    highlight1Text: 'Class of 2026 · Arusha Centre',
    highlight2Badge: '2026/2027 INTAKE',
    highlight2Text: 'Cert · Diploma · Degree · Master’s',
    timeLabel: '8:00 AM',
    venueLabel: 'NGARENARO CAMPUS, ARUSHA',
  },
  graduationShowcase: {
    enabled: true,
    badge: '10TH GRADUATION • 2026',
    heading: 'Celebrating Our 10th Graduation Ceremony 2026',
    description:
      'Relive the proudest moments from St. Augustine University of Tanzania — Arusha Centre’s 10th Graduation Ceremony. From the academic procession and conferral of degrees to joyful celebrations with family, faculty, and friends, every frame honors dedication, faith, and academic excellence.',
    ctaLabel: 'Explore Graduation Gallery',
    ctaUrl: '',
    autoPlayMs: 4500,
    photos: [
      {
        id: 'grad-2026-1',
        src: '/images/saut/graduation-2026/grad-1.jpg',
        fallbackSrc: '/images/saut/IMG_0325-scaled.jpg',
        alt: 'SAUT Arusha 10th Graduation Ceremony 2026 — Academic Procession',
        caption: 'Academic Procession & Opening of the 10th Congregation',
        tag: 'Procession',
      },
      {
        id: 'grad-2026-2',
        src: '/images/saut/graduation-2026/grad-2.jpg',
        fallbackSrc: '/images/saut/IMG_5839-scaled.jpg',
        alt: 'SAUT Arusha 10th Graduation Ceremony 2026 — Conferral of Degrees',
        caption: 'Conferral of Bachelor’s, Master’s, Diploma & Certificate Awards',
        tag: 'Conferral',
      },
      {
        id: 'grad-2026-3',
        src: '/images/saut/graduation-2026/grad-3.jpg',
        fallbackSrc: '/images/saut/Law-Day.jpg',
        alt: 'SAUT Arusha 10th Graduation Ceremony 2026 — Celebrating Graduates',
        caption: 'Graduands Celebrating a Milestone of Excellence in Arusha',
        tag: 'Class of 2026',
      },
      {
        id: 'grad-2026-4',
        src: '/images/saut/graduation-2026/grad-4.jpg',
        fallbackSrc: '/images/saut/PIC-2.jpg',
        alt: 'SAUT Arusha 10th Graduation Ceremony 2026 — Faculty & Leadership',
        caption: 'University Leadership, Senate & Distinguished Guests',
        tag: 'Leadership',
      },
      {
        id: 'grad-2026-5',
        src: '/images/saut/graduation-2026/grad-5.jpg',
        fallbackSrc: '/images/saut/TourismLadies-1.jpg',
        alt: 'SAUT Arusha 10th Graduation Ceremony 2026 — Family & Alumni Joy',
        caption: 'Joyful Moments with Family, Friends & New SAUT Alumni',
        tag: 'Celebration',
      },
    ],
  },
  aboutSplit: {
    eyebrow: 'About SAUT Arusha Centre',
    heading: 'Value-Based Education. Built for Impact.',
    body: 'As a campus of St. Augustine University of Tanzania, SAUT Arusha Centre warmly welcomes students of all beliefs and cultures at our Ngarenaro Campus in the heart of Arusha City.',
    ctaLabel: 'About Us',
    ctaUrl: '/about',
    imageUrl: '/images/saut/IMG_5839-scaled.jpg',
    imageAlt: 'St. Augustine University of Tanzania leadership presiding over convocation',
    quoteBox:
      '“Building the City of God — transforming society to become sustainable and inclusive.”',
    pillars: [
      {
        eyebrow: 'Mission',
        title: 'Quality Education',
        text: 'Delivering strategic, practical, and contemporary curricula in an enriching Arusha learning environment.',
      },
      {
        eyebrow: 'Vision',
        title: 'Global Professionals',
        text: 'Forming graduates who contribute actively on local, national, and international scales.',
      },
      {
        eyebrow: 'Core Values',
        title: 'Integrity & Inclusivity',
        text: 'Grounded in moral heritage while warmly welcoming students of all beliefs and backgrounds.',
      },
      {
        eyebrow: 'Location',
        title: 'Heart of Arusha',
        text: 'Situated at Ngarenaro along Father Babu 1 Street, connected to East Africa’s legal & tourism hub.',
      },
    ],
  },
  metricsBanner: {
    eyebrow: 'Verified Institutional Profile',
    heading: 'Accredited Higher Learning in Arusha',
    stats: [
      { value: '11', label: 'Programmes' },
      { value: '4', label: 'Departments' },
      { value: '2,000+', label: 'Alumni' },
      { value: '4 Tiers', label: 'Cert–Master’s' },
    ],
    pdfLabel: '2026/2027 Fee Schedule',
    pdfSublabel: 'Download Official PDF',
    pdfUrl: '/documents/SAUT-ARUSHA-CENTRE-FEES-STRUCTURE-2026-2027.pdf',
  },
  programmesSection: {
    eyebrow: 'Academic Catalog',
    heading: 'Our Academic Programmes',
    ctaLabel: 'View All Programmes',
  },
  pathways: {
    eyebrow: 'Academic Pathways',
    heading: 'How SAUT Arusha Prepares You',
    tabs: [
      {
        id: 'undergraduate',
        tabLabel: 'Degrees (SAA01–SAAM01)',
        eyebrow: 'Degree Programmes',
        title: 'Accredited Degrees in Law, Finance, Education & Tourism.',
        body: 'Pursue Bachelor of Arts with Education (SAA01), BSc in Tourism & Hospitality (SAA02), Bachelor of Laws (SAA03), Bachelor of Accounting & Finance (SAA04), or Master of Arts in Education Management (SAAM01).',
        ctaLabel: 'Explore Degrees',
        ctaUrl: '/academics?level=undergraduate',
        imageUrl: '/images/saut/Law-Day.jpg',
        imageAlt: 'SAUT Arusha School of Law students with judicial officers',
      },
      {
        id: 'evening',
        tabLabel: 'Evening Cert & Diploma',
        eyebrow: 'Department of Business Studies',
        title: 'Flexible Evening Certificate & Diploma Programmes.',
        body: 'Our 1-year Certificates and 2-year Diplomas in Business Administration, Accountancy, and Law run as evening semester modules—offering a direct pathway to degree studies.',
        ctaLabel: 'View Evening Courses',
        ctaUrl: '/academics?level=diploma',
        imageUrl: '/images/saut/IMG_0325-scaled.jpg',
        imageAlt: 'SAUT Arusha graduating students',
      },
      {
        id: 'fees',
        tabLabel: '2026/2027 Fees & HESLB',
        eyebrow: 'Financial Clarity',
        title: 'Transparent 2026/2027 Fees & HESLB Student Loans.',
        body: 'Year 1 total fees start from TSh 1,100,600 (USD 480) for Certificate, TSh 1,550,600 (USD 680) for Bachelor’s, and TSh 2,560,600 (USD 1,110) for MEM, plus TSh 50,400 NHIF capitation.',
        ctaLabel: 'View Complete Fee Table',
        ctaUrl: '/admissions#fees',
        imageUrl: '/images/saut/IMG_5839-scaled.jpg',
        imageAlt: 'SAUT Arusha leadership convocation',
      },
    ],
    industrySplit: {
      eyebrow: 'Practical Industry Exposure',
      title: 'Hands-On Learning in East Africa’s Tourism & Judicial Capital.',
      body: 'From annual School of Law judicial engagements to Tourism & Hospitality cultural exhibitions, SAUT Arusha connects classroom theory directly with Arusha’s institutional and hospitality sectors.',
      ctaLabel: 'Explore Campus Life',
      ctaUrl: '/student-life',
      imageUrl: '/images/saut/TourismLadies-1.jpg',
      imageAlt: 'Tourism and Hospitality Management students showcasing cultural heritage at SAUT Arusha',
    },
  },
  directorSection: {
    eyebrow: 'Message from Leadership',
    heading: 'A Word from the Centre Director',
    quoteOverride:
      'SAUT Arusha Centre has a friendly and welcoming environment where you experience the enthusiasm of a diverse university community. Our ethos of value-based education makes campus life feel like family life—equipping graduates to transform society locally and internationally.',
    pdfLabel: 'Signed Director’s Note (PDF)',
    pdfUrl: '/documents/Directors-Note.pdf',
  },
  portalsSection: {
    eyebrow: 'University Portals',
    heading: 'Connected Digital Services for Students & Staff.',
    body: 'Access all verified SAUT Arusha institutional systems directly from one secure gateway.',
    imageUrl: '/images/saut/IMG_0325-scaled.jpg',
    imageAlt: 'SAUT Arusha student community',
  },
  departmentsSection: {
    eyebrow: 'Academic Structure',
    heading: 'Our Schools & Departments',
  },
  newsSection: {
    heading: 'News & Announcements',
    subtitle:
      'Verified SAUT Arusha Centre admissions notices, academic updates, and upcoming events.',
    ctaLabel: 'Read All Articles',
  },
};

export function mergeHomepageContent(raw?: Partial<HomepageContent> | null): HomepageContent {
  if (!raw) return DEFAULT_HOMEPAGE_CONTENT;
  return {
    hero: { ...DEFAULT_HOMEPAGE_CONTENT.hero, ...(raw.hero || {}) },
    graduationShowcase: {
      ...DEFAULT_HOMEPAGE_CONTENT.graduationShowcase,
      ...(raw.graduationShowcase || {}),
      photos:
        raw.graduationShowcase?.photos && raw.graduationShowcase.photos.length > 0
          ? raw.graduationShowcase.photos
          : DEFAULT_HOMEPAGE_CONTENT.graduationShowcase.photos,
    },
    aboutSplit: {
      ...DEFAULT_HOMEPAGE_CONTENT.aboutSplit,
      ...(raw.aboutSplit || {}),
      pillars:
        raw.aboutSplit?.pillars && raw.aboutSplit.pillars.length > 0
          ? raw.aboutSplit.pillars
          : DEFAULT_HOMEPAGE_CONTENT.aboutSplit.pillars,
    },
    metricsBanner: {
      ...DEFAULT_HOMEPAGE_CONTENT.metricsBanner,
      ...(raw.metricsBanner || {}),
      stats:
        raw.metricsBanner?.stats && raw.metricsBanner.stats.length > 0
          ? raw.metricsBanner.stats
          : DEFAULT_HOMEPAGE_CONTENT.metricsBanner.stats,
    },
    programmesSection: {
      ...DEFAULT_HOMEPAGE_CONTENT.programmesSection,
      ...(raw.programmesSection || {}),
    },
    pathways: {
      ...DEFAULT_HOMEPAGE_CONTENT.pathways,
      ...(raw.pathways || {}),
      tabs:
        raw.pathways?.tabs && raw.pathways.tabs.length > 0
          ? raw.pathways.tabs
          : DEFAULT_HOMEPAGE_CONTENT.pathways.tabs,
      industrySplit: {
        ...DEFAULT_HOMEPAGE_CONTENT.pathways.industrySplit,
        ...(raw.pathways?.industrySplit || {}),
      },
    },
    directorSection: {
      ...DEFAULT_HOMEPAGE_CONTENT.directorSection,
      ...(raw.directorSection || {}),
    },
    portalsSection: {
      ...DEFAULT_HOMEPAGE_CONTENT.portalsSection,
      ...(raw.portalsSection || {}),
    },
    departmentsSection: {
      ...DEFAULT_HOMEPAGE_CONTENT.departmentsSection,
      ...(raw.departmentsSection || {}),
    },
    newsSection: {
      ...DEFAULT_HOMEPAGE_CONTENT.newsSection,
      ...(raw.newsSection || {}),
    },
  };
}
