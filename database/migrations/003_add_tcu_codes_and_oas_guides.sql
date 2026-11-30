-- ============================================================================
-- Migration 003: Official TCU / OAS Programme Codes & Admission Guide Documents
-- Adds official SAUT Arusha Centre programme codes (SAA01–SAA04, SAAM01)
-- and verified OAS Admission Guide PDFs for Undergraduate and Master's levels.
-- ============================================================================

ALTER TABLE programmes ADD COLUMN tcu_code TEXT DEFAULT NULL;

UPDATE programmes SET tcu_code = 'SAA01' WHERE slug = 'bachelor-of-arts-with-education';
UPDATE programmes SET tcu_code = 'SAA02' WHERE slug = 'bachelor-of-science-in-tourism-and-hospitality-management';
UPDATE programmes SET tcu_code = 'SAA03' WHERE slug = 'bachelor-of-laws';
UPDATE programmes SET tcu_code = 'SAA04' WHERE slug = 'bachelor-of-accounting-and-finance';
UPDATE programmes SET tcu_code = 'SAAM01' WHERE slug = 'master-of-arts-in-education-management';

INSERT OR IGNORE INTO documents (id, title, category, academic_year, description, file_url, is_external, is_active, display_order) VALUES
(9, 'Undergraduate Programmes & Entry Qualifications Guide (SAA01–SAA04)', 'academics', '2026/2027', 'Official SAUT Arusha OAS guide detailing Bachelor''s degree programme codes (SAA01, SAA02, SAA03, SAA04), durations, and entry requirements.', 'https://oas.sautarusha.ac.tz/uploads/docs/17210459947265.pdf', 1, 1, 9),
(10, 'Master of Arts in Education Management (SAAM01) — Programme & Admissions Guide', 'academics', '2026/2027', 'Official SAUT Arusha OAS postgraduate guide for the 2-year Master of Arts in Education Management (SAAM01).', 'https://oas.sautarusha.ac.tz/uploads/docs/17189583914074.pdf', 1, 1, 10);
