-- ============================================================================
-- PostgreSQL / Supabase Production Parity Migration + Row Level Security (RLS)
-- Use this schema when deploying SAUT Arusha CMS to Supabase or managed Postgres.
-- Public visitors can ONLY read published public records and submit public forms.
-- Administrative tables (users, sessions, contact_submissions, audit_logs, drafts)
-- are strictly protected by server-enforced Row Level Security policies.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS departments (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  faculty TEXT NOT NULL,
  description TEXT NOT NULL,
  contact_email TEXT NOT NULL DEFAULT 'sautarusha@saut.ac.tz',
  contact_phone TEXT NOT NULL DEFAULT '+255 768 669 696',
  head_name TEXT,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_profiles (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'publisher', 'content_editor', 'department_editor')),
  department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programmes (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL,
  tcu_code TEXT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  level TEXT NOT NULL CHECK (level IN ('certificate', 'diploma', 'undergraduate', 'postgraduate')),
  department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
  duration TEXT NOT NULL,
  study_mode TEXT NOT NULL,
  summary TEXT NOT NULL,
  overview TEXT NOT NULL,
  entry_requirements TEXT NOT NULL,
  career_prospects TEXT NOT NULL DEFAULT '',
  tuition_tsh INT,
  total_fee_tsh INT,
  continuing_fee_tsh INT,
  tuition_usd INT,
  total_fee_usd INT,
  continuing_fee_usd INT,
  nhif_fee_tsh INT DEFAULT 50400,
  apply_url TEXT NOT NULL DEFAULT 'https://oas.sautarusha.ac.tz/',
  featured_image TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INT NOT NULL DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS news_articles (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  featured_image TEXT,
  author_name TEXT NOT NULL,
  author_id UUID REFERENCES cms_profiles(id) ON DELETE SET NULL,
  department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled', 'archived')),
  published_at TIMESTAMPTZ,
  scheduled_for TIMESTAMPTZ,
  seo_title TEXT,
  seo_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  location TEXT NOT NULL,
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  featured_image TEXT,
  registration_url TEXT,
  department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leadership (
  id BIGSERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  designation TEXT NOT NULL,
  qualifications TEXT,
  bio TEXT NOT NULL,
  welcome_message TEXT,
  portrait_url TEXT,
  is_director BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS documents (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  academic_year TEXT NOT NULL DEFAULT '2026/2027',
  description TEXT,
  file_url TEXT NOT NULL,
  is_external BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS publications (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  authors TEXT NOT NULL,
  year INT NOT NULL,
  publication_type TEXT NOT NULL,
  department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
  abstract TEXT NOT NULL,
  external_url TEXT,
  pdf_url TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value_json JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by UUID REFERENCES cms_profiles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS contact_submissions (
  id BIGSERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT 'General Enquiries',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'responded', 'archived')),
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  consent_given BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'unsubscribed')),
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES cms_profiles(id) ON DELETE SET NULL,
  user_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details_json JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Enable Row Level Security (RLS) on ALL exposed tables
-- ============================================================================
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE cms_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE programmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE leadership ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function checking CMS role securely via SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cms_user_role()
RETURNS TEXT LANGUAGE SQL STABLE SECURITY DEFINER AS $$
  SELECT role FROM cms_profiles WHERE id = auth.uid() AND is_active = TRUE;
$$;

CREATE OR REPLACE FUNCTION public.cms_user_department()
RETURNS BIGINT LANGUAGE SQL STABLE SECURITY DEFINER AS $$
  SELECT department_id FROM cms_profiles WHERE id = auth.uid() AND is_active = TRUE;
$$;

-- Public read-only policies (published/active content ONLY)
CREATE POLICY "public_read_departments" ON departments FOR SELECT USING (TRUE);
CREATE POLICY "public_read_published_programmes" ON programmes FOR SELECT USING (status = 'published');
CREATE POLICY "public_read_published_news" ON news_articles FOR SELECT USING (status = 'published');
CREATE POLICY "public_read_published_events" ON events FOR SELECT USING (status = 'published');
CREATE POLICY "public_read_active_leadership" ON leadership FOR SELECT USING (is_active = TRUE);
CREATE POLICY "public_read_active_documents" ON documents FOR SELECT USING (is_active = TRUE);
CREATE POLICY "public_read_published_publications" ON publications FOR SELECT USING (status = 'published');
CREATE POLICY "public_read_site_settings" ON site_settings FOR SELECT USING (TRUE);

-- Public write-only submission policies (cannot read other visitors' submissions)
CREATE POLICY "public_insert_contact" ON contact_submissions FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "public_insert_newsletter" ON newsletter_subscribers FOR INSERT WITH CHECK (consent_given = TRUE);

-- Super Admin & Publisher / Editor RBAC policies
CREATE POLICY "admin_manage_profiles" ON cms_profiles
  FOR ALL USING (public.cms_user_role() = 'super_admin');
CREATE POLICY "self_read_profile" ON cms_profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "staff_read_submissions" ON contact_submissions
  FOR SELECT USING (public.cms_user_role() IN ('super_admin', 'publisher'));
CREATE POLICY "admin_update_submissions" ON contact_submissions
  FOR UPDATE USING (public.cms_user_role() IN ('super_admin', 'publisher'));

CREATE POLICY "admin_read_audit_logs" ON audit_logs
  FOR SELECT USING (public.cms_user_role() = 'super_admin');

CREATE POLICY "editor_manage_news" ON news_articles
  FOR ALL USING (
    public.cms_user_role() IN ('super_admin', 'publisher', 'content_editor')
    OR (public.cms_user_role() = 'department_editor' AND department_id = public.cms_user_department())
  )
  WITH CHECK (
    public.cms_user_role() IN ('super_admin', 'publisher')
    OR (public.cms_user_role() = 'content_editor' AND status = 'draft')
    OR (public.cms_user_role() = 'department_editor' AND department_id = public.cms_user_department() AND status = 'draft')
  );

CREATE POLICY "admin_manage_settings" ON site_settings
  FOR ALL USING (public.cms_user_role() = 'super_admin');
