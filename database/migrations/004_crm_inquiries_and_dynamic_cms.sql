-- ============================================================================
-- Migration 004: CRM & Admissions Guidance Inquiries Upgrade
-- Extends contact_submissions with lead source, programme interest, priority,
-- staff assignment, internal CRM notes, and expanded lifecycle statuses.
-- Note: SQLite table rebuild updates the CHECK constraint on status cleanly.
-- ============================================================================

CREATE TABLE IF NOT EXISTS contact_submissions_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT NULL,
  subject TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT 'General Enquiries',
  programme_interest TEXT DEFAULT NULL,
  source TEXT NOT NULL DEFAULT 'contact_page',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'read', 'responded', 'enrolled', 'archived')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'high', 'urgent')),
  assigned_to TEXT DEFAULT NULL,
  admin_notes TEXT NOT NULL DEFAULT '',
  ip_hash TEXT DEFAULT NULL,
  responded_at TEXT DEFAULT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO contact_submissions_new (
  id, full_name, email, phone, subject, department, message, status, ip_hash, created_at, updated_at
)
SELECT
  id, full_name, email, phone, subject, department, message, status, ip_hash, created_at, created_at
FROM contact_submissions;

DROP TABLE contact_submissions;
ALTER TABLE contact_submissions_new RENAME TO contact_submissions;

CREATE INDEX IF NOT EXISTS idx_contact_status ON contact_submissions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_source ON contact_submissions(source, created_at DESC);
