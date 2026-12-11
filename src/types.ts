export interface InstitutionSettings {
  name: string;
  shortName: string;
  headerTitle?: string;
  headerSubtitle?: string;
  motto: string;
  parentInstitution: string;
  academicYear: string;
  logoUrl: string;
  postalAddress: string;
  physicalAddress: string;
  topBarAddress?: string;
  officeHours: string;
  emailGeneral: string;
  emailScholarships: string;
  phones: string[];
  facebookUrl: string;
  instagramUrl: string;
  alumniNetworkNote: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  headline: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  primaryCtaExternal?: boolean;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
}

export interface ExternalService {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  url: string;
  category: string;
  showInTopBar?: boolean;
}

export interface Department {
  id: number;
  name: string;
  slug: string;
  faculty: string;
  description: string;
  contact_email: string;
  contact_phone: string;
  head_name: string | null;
  display_order: number;
}

export interface Programme {
  id: number;
  code: string;
  tcu_code?: string | null;
  title: string;
  slug: string;
  level: 'certificate' | 'diploma' | 'undergraduate' | 'postgraduate';
  department_id: number | null;
  department_name?: string;
  department_slug?: string;
  faculty_name?: string;
  department_email?: string;
  department_phone?: string;
  duration: string;
  study_mode: string;
  summary: string;
  overview: string;
  entry_requirements: string;
  career_prospects: string;
  tuition_tsh: number | null;
  total_fee_tsh: number | null;
  continuing_fee_tsh: number | null;
  tuition_usd: number | null;
  total_fee_usd: number | null;
  continuing_fee_usd: number | null;
  nhif_fee_tsh: number | null;
  apply_url: string;
  featured_image: string | null;
  status: 'draft' | 'published' | 'archived';
  is_featured: number;
  display_order: number;
  seo_title: string | null;
  seo_description: string | null;
}

export interface NewsArticle {
  id: number;
  title: string;
  slug: string;
  category: 'University News' | 'Academic News' | 'Student Activities' | 'Research' | 'Announcements' | 'Events';
  excerpt: string;
  content?: string;
  featured_image: string | null;
  author_name: string;
  department_id: number | null;
  department_name?: string;
  status: 'draft' | 'published' | 'scheduled' | 'archived';
  published_at: string | null;
  scheduled_for?: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface UniversityEvent {
  id: number;
  title: string;
  slug: string;
  category: string;
  start_date: string;
  end_date: string | null;
  location: string;
  summary: string;
  description: string;
  featured_image: string | null;
  registration_url: string | null;
  department_id: number | null;
  department_name?: string;
  status: 'draft' | 'published' | 'archived';
}

export interface LeadershipProfile {
  id: number;
  full_name: string;
  designation: string;
  qualifications: string | null;
  bio: string;
  welcome_message: string | null;
  portrait_url: string | null;
  is_director: number;
  display_order: number;
  is_active: number;
}

export interface UniversityDocument {
  id: number;
  title: string;
  category: 'admissions' | 'academics' | 'fees' | 'governance' | 'forms';
  academic_year: string;
  description: string | null;
  file_url: string;
  is_external: number;
  is_active: number;
}

export interface Publication {
  id: number;
  title: string;
  authors: string;
  year: number;
  publication_type: string;
  department_id: number | null;
  department_name?: string;
  abstract: string;
  external_url: string | null;
  pdf_url: string | null;
  status: string;
}

export interface CmsUser {
  id: number;
  email: string;
  full_name: string;
  role: 'super_admin' | 'publisher' | 'content_editor' | 'department_editor';
  department_id: number | null;
  department_name?: string | null;
  is_active?: number;
  totp_enabled: boolean;
  last_login_at?: string | null;
  created_at?: string;
}

export interface CrmSubmission {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  department: string;
  programme_interest?: string | null;
  source: 'admissions_guidance' | 'contact_page' | 'programme_inquiry' | 'eligibility_checker' | string;
  message: string;
  status: 'new' | 'in_progress' | 'read' | 'responded' | 'enrolled' | 'archived';
  priority: 'normal' | 'high' | 'urgent';
  assigned_to?: string | null;
  admin_notes?: string;
  responded_at?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface GraduationPhotoItem {
  id: string;
  src: string;
  fallbackSrc?: string;
  alt: string;
  caption: string;
  tag?: string;
}

export interface HomepagePillar {
  eyebrow: string;
  title: string;
  text: string;
}

export interface HomepageStat {
  value: string;
  label: string;
}

export interface HomepagePathwayTab {
  id: string;
  tabLabel: string;
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
  imageUrl: string;
  imageAlt: string;
}

export interface HomepageContent {
  hero: {
    eyebrow: string;
    headline: string;
    description: string;
    imageUrl: string;
    imageAlt: string;
    primaryCtaLabel: string;
    primaryCtaUrl: string;
    primaryCtaExternal?: boolean;
    secondaryCtaLabel: string;
    secondaryCtaUrl: string;
    inquiryTitle: string;
    inquirySubtitle: string;
    highlight1Badge?: string;
    highlight1Text?: string;
    highlight2Badge?: string;
    highlight2Text?: string;
    timeLabel?: string;
    venueLabel?: string;
  };
  graduationShowcase: {
    enabled: boolean;
    badge: string;
    heading: string;
    description: string;
    ctaLabel: string;
    ctaUrl: string;
    autoPlayMs: number;
    photos: GraduationPhotoItem[];
  };
  aboutSplit: {
    eyebrow: string;
    heading: string;
    body: string;
    ctaLabel: string;
    ctaUrl: string;
    imageUrl: string;
    imageAlt: string;
    quoteBox: string;
    pillars: HomepagePillar[];
  };
  metricsBanner: {
    eyebrow: string;
    heading: string;
    stats: HomepageStat[];
    pdfLabel: string;
    pdfSublabel: string;
    pdfUrl: string;
  };
  programmesSection: {
    eyebrow: string;
    heading: string;
    ctaLabel: string;
  };
  pathways: {
    eyebrow: string;
    heading: string;
    tabs: HomepagePathwayTab[];
    industrySplit: {
      eyebrow: string;
      title: string;
      body: string;
      ctaLabel: string;
      ctaUrl: string;
      imageUrl: string;
      imageAlt: string;
    };
  };
  directorSection: {
    eyebrow: string;
    heading: string;
    quoteOverride: string;
    pdfLabel: string;
    pdfUrl: string;
  };
  portalsSection: {
    eyebrow: string;
    heading: string;
    body: string;
    imageUrl: string;
    imageAlt: string;
  };
  departmentsSection: {
    eyebrow: string;
    heading: string;
  };
  newsSection: {
    heading: string;
    subtitle: string;
    ctaLabel: string;
  };
}

export interface SiteData {
  settings: {
    institution: InstitutionSettings;
    hero_slides: HeroSlide[];
    external_services: ExternalService[];
    homepage_content?: Partial<HomepageContent>;
  };
  director: LeadershipProfile | null;
  departments: Department[];
  documents: UniversityDocument[];
}
