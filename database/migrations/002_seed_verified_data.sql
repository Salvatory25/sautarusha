-- ============================================================================
-- Migration 002: Verified SAUT Arusha Centre Institutional Data Seed
-- Source: Official sautarusha.ac.tz pages, Directors-Note.pdf, and
--         SAUT-ARUSHA-CENTRE-FEES-STRUCTURE-2026-2027.pdf
-- Strictly no invented statistics, staff, tuition figures, or partnerships.
-- ============================================================================

INSERT OR IGNORE INTO departments (id, name, slug, faculty, description, contact_email, contact_phone, head_name, display_order) VALUES
(1, 'Department of Law', 'department-of-law', 'School of Law', 'Offers legal education grounded in ethical jurisprudence, Tanzanian statutory and constitutional law, advocacy, and moot court practice at the Arusha Centre.', 'sautarusha@saut.ac.tz', '+255 768 669 696', NULL, 1),
(2, 'Department of Business Studies', 'department-of-business-studies', 'Faculty of Business and Economics', 'Delivers undergraduate degree, diploma, and certificate programmes in Accounting, Finance, Business Administration, and Law.', 'sautarusha@saut.ac.tz', '+255 768 669 696', NULL, 2),
(3, 'Department of Education', 'department-of-education', 'Faculty of Education', 'Prepares qualified educators and academic leaders through the Bachelor of Arts with Education (BAED) and Master of Arts in Education Management (MEM).', 'sautarusha@saut.ac.tz', '+255 763 710 924', NULL, 3),
(4, 'Department of Tourism and Hospitality Management', 'department-of-tourism-hospitality', 'Faculty of Business and Economics', 'Strategically positioned in Arusha, Tanzania''s tourism gateway, equipping students with practical and scientific expertise in tourism and hospitality management.', 'sautarusha@saut.ac.tz', '+255 757 918 033', NULL, 4);

-- Verified Programmes & Official 2026/2027 SAUT Arusha Fee Structure
INSERT OR IGNORE INTO programmes (
  code, title, slug, level, department_id, duration, study_mode,
  summary, overview, entry_requirements, career_prospects,
  tuition_tsh, total_fee_tsh, continuing_fee_tsh, tuition_usd, total_fee_usd, continuing_fee_usd, nhif_fee_tsh,
  apply_url, featured_image, status, is_featured, display_order, seo_title, seo_description
) VALUES
(
  'LLB',
  'Bachelor of Laws (LLB)',
  'bachelor-of-laws',
  'undergraduate',
  1,
  '4 Years',
  'Full-Time / Semester Module',
  'A four-year undergraduate legal degree training principled legal practitioners, magistrates, corporate counsel, and human rights advocates.',
  'The Bachelor of Laws (LLB) at SAUT Arusha Centre provides rigorous grounding in Tanzanian and international legal frameworks, legal research, ethics, and courtroom advocacy. Situated in Arusha—home to regional and international judicial institutions—students benefit from practical exposure including annual Law Day engagements with members of the bench and bar.',
  'Two principal passes in ACSEE with a minimum of four (4) points, OR a relevant Diploma with a minimum GPA of 3.0, OR an Open Foundation Programme from the Open University of Tanzania (OUT).',
  'Advocate (subject to Law School of Tanzania completion), State Attorney, Corporate Legal Counsel, Judicial Officer, Legal Researcher, Compliance Officer.',
  1260000, 1550600, 1540600, 550, 680, 675, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/Law-Day.jpg',
  'published', 1, 1,
  'Bachelor of Laws (LLB) — SAUT Arusha Centre',
  'Explore the 4-year Bachelor of Laws (LLB) at St. Augustine University of Tanzania, Arusha Centre. Verified entry requirements and 2026/2027 fee structure.'
),
(
  'BAF',
  'Bachelor of Accounting and Finance (BAF)',
  'bachelor-of-accounting-and-finance',
  'undergraduate',
  2,
  '3 Years',
  'Full-Time / Semester Module',
  'A three-year degree preparing ethical accountants, auditors, financial analysts, and public finance managers.',
  'Offered under the Department of Business Studies at SAUT Arusha Centre, the Bachelor of Accounting and Finance (BAF) builds analytical competence in financial reporting, auditing, taxation, corporate finance, and ethical stewardship across private and public institutions.',
  'Two principal passes in ACSEE with a minimum of four (4) points, OR a relevant Diploma with a minimum GPA of 3.0, OR an Open Foundation Programme from the Open University of Tanzania (OUT).',
  'Accountant, External/Internal Auditor, Tax Consultant, Financial Analyst, Treasury & Banking Officer, Public Sector Financial Manager.',
  1260000, 1550600, 1540600, 550, 680, 675, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/IMG_0325-scaled.jpg',
  'published', 1, 2,
  'Bachelor of Accounting and Finance (BAF) — SAUT Arusha Centre',
  'Study Bachelor of Accounting and Finance (BAF) at SAUT Arusha Centre. View verified entry requirements, 2026/2027 tuition fees, and apply online.'
),
(
  'BAED',
  'Bachelor of Arts with Education (BAED)',
  'bachelor-of-arts-with-education',
  'undergraduate',
  3,
  '3 Years',
  'Full-Time / Semester Module',
  'A three-year professional teaching degree combining humanities disciplines with pedagogical training and educational leadership.',
  'The Bachelor of Arts with Education (BAED) equips aspiring secondary school educators and curriculum specialists with subject mastery, classroom pedagogy, educational psychology, and value-based instruction aligned with national education standards in Tanzania.',
  'Two principal passes in ACSEE with a minimum of four (4) points, OR a relevant Diploma with a minimum GPA of 3.0, OR an Open Foundation Programme from the Open University of Tanzania (OUT).',
  'Secondary School Teacher, Curriculum Developer, Education Officer, Academic Coordinator, Educational Consultant.',
  1260000, 1550600, 1540600, 550, 680, 675, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/IMG_5839-scaled.jpg',
  'published', 1, 3,
  'Bachelor of Arts with Education (BAED) — SAUT Arusha Centre',
  'Explore the Bachelor of Arts with Education (BAED) programme at SAUT Arusha Centre with verified TCU-aligned entry criteria and 2026/2027 fees.'
),
(
  'BScT',
  'Bachelor of Science in Tourism and Hospitality Management (BScT)',
  'bachelor-of-science-in-tourism-and-hospitality-management',
  'undergraduate',
  4,
  '3 Years',
  'Full-Time / Semester Module',
  'A practical and scientific three-year degree in tourism and hospitality management at the heart of Tanzania''s northern safari circuit.',
  'Bachelor of Science in Tourism and Hospitality Management (BScT) is designed for students who wish to gain strong practical and academic experience in the nature and science of tourism and hospitality. Located in Arusha City, students engage directly with tourism industry exhibitions, cultural heritage initiatives, and hospitality operations.',
  'Two principal passes in ACSEE with a minimum of four (4) points, OR a relevant Diploma with a minimum GPA of 3.0, OR an Open Foundation Programme from the Open University of Tanzania (OUT).',
  'Hotel & Resort Manager, Tour Operations Manager, Destination Marketing Specialist, Eco-Tourism & Conservation Planner, Hospitality Entrepreneur.',
  1260000, 1550600, 1540600, 550, 680, 675, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/TourismLadies-1.jpg',
  'published', 1, 4,
  'BSc in Tourism and Hospitality Management (BScT) — SAUT Arusha',
  'Study Bachelor of Science in Tourism and Hospitality Management (BScT) in Arusha City at SAUT Arusha Centre.'
),
(
  'MEM',
  'Master of Arts in Education Management (MEM)',
  'master-of-arts-in-education-management',
  'postgraduate',
  3,
  '2 Years',
  'Postgraduate / Semester Module',
  'A two-year postgraduate programme developing strategic leadership, policy analysis, and institutional administration skills in education.',
  'The Master of Arts in Education Management (MEM) prepares senior educators, school heads, education planners, and researchers to lead modern educational institutions effectively. The programme blends strategic management, educational policy, research methodology, and dissertation scholarship.',
  'Second Class First Degree in Education with a minimum GPA of 2.7, OR a Postgraduate Diploma in Education with a minimum GPA of 4.0.',
  'Head of Educational Institution, District/Regional Education Officer, Education Policy Analyst, University Lecturer, Academic Quality Assurance Specialist.',
  2220000, 2560600, 2750600, 965, 1110, 1105, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/IMG_5839-scaled.jpg',
  'published', 1, 5,
  'Master of Arts in Education Management (MEM) — SAUT Arusha Centre',
  'Advance your leadership in education with the 2-year Master of Arts in Education Management (MEM) at SAUT Arusha Centre.'
),
(
  'DLW',
  'Diploma in Law',
  'diploma-in-law',
  'diploma',
  1,
  '2 Years',
  'Evening Programme / Semester Module',
  'A two-year evening diploma providing practical paralegal and foundational legal competencies under the Department of Business Studies.',
  'Conducted in semester modules as an Evening Programme, the Diploma in Law equips working professionals and secondary school graduates with foundational knowledge of Tanzanian legal systems, court procedures, and legal drafting, providing a pathway to Bachelor of Laws studies.',
  'Minimum of One (1) principal pass and One (1) subsidiary in ACSEE, OR an NTA Level 4 Certificate in the respective course.',
  'Paralegal Officer, Court Clerk, Legal Assistant, Compliance Support Officer, Pathway to Bachelor of Laws (LLB).',
  960000, 1250600, 1240600, 420, 550, 545, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/Law-Day.jpg',
  'published', 1, 6,
  'Diploma in Law — SAUT Arusha Centre',
  'Two-year evening Diploma in Law at SAUT Arusha Centre. Verified entry criteria and 2026/2027 fee structure.'
),
(
  'DBA',
  'Diploma in Business Administration',
  'diploma-in-business-administration',
  'diploma',
  2,
  '2 Years',
  'Evening Programme / Semester Module',
  'A two-year evening diploma covering management principles, entrepreneurship, marketing, and organizational operations.',
  'Offered under the Department of Business Studies in semester modules as an Evening Programme, the Diploma in Business Administration builds practical supervisory and entrepreneurial capabilities for Tanzania''s growing commercial sector.',
  'Minimum of One (1) principal pass and One (1) subsidiary in ACSEE, OR an NTA Level 4 Certificate in the respective course.',
  'Administrative Officer, Business Supervisor, Sales & Operations Coordinator, Small Business Entrepreneur, Pathway to Undergraduate Business Degrees.',
  860000, 1150600, 1140600, 375, 505, 500, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/IMG_0325-scaled.jpg',
  'published', 0, 7,
  'Diploma in Business Administration — SAUT Arusha Centre',
  'Two-year evening Diploma in Business Administration at SAUT Arusha Centre.'
),
(
  'DAC',
  'Diploma in Accountancy',
  'diploma-in-accountancy',
  'diploma',
  2,
  '2 Years',
  'Evening Programme / Semester Module',
  'A two-year evening diploma in bookkeeping, financial accounting, costing, and public-sector financial procedures.',
  'Offered under the Department of Business Studies in semester modules as an Evening Programme, the Diploma in Accountancy prepares accounting technicians with solid quantitative and financial record-keeping skills.',
  'Minimum of One (1) principal pass and One (1) subsidiary in ACSEE, OR an NTA Level 4 Certificate in the respective course.',
  'Accounts Assistant, Bookkeeper, Audit Clerk, Finance Officer Assistant, Pathway to Bachelor of Accounting and Finance (BAF).',
  860000, 1150600, 1140600, 375, 505, 500, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/IMG_0325-scaled.jpg',
  'published', 0, 8,
  'Diploma in Accountancy — SAUT Arusha Centre',
  'Two-year evening Diploma in Accountancy at SAUT Arusha Centre.'
),
(
  'CBA',
  'Certificate in Business Administration',
  'certificate-in-business-administration',
  'certificate',
  2,
  '1 Year',
  'Evening Programme / Semester Module',
  'A one-year evening foundation certificate in office administration, business communication, and commercial fundamentals.',
  'Offered under the Department of Business Studies in semester modules as an Evening Programme, the Certificate in Business Administration provides essential operational business skills and progression toward Diploma studies.',
  'Minimum of four (4) passes in CSEE in non-religious subjects. A minimum pass of grade D in English in CSEE is compulsory.',
  'Office Assistant, Front Desk & Operations Clerk, Retail Coordinator, Progression to Diploma in Business Administration.',
  810000, 1100600, NULL, 350, 480, NULL, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/IMG_0325-scaled.jpg',
  'published', 0, 9,
  'Certificate in Business Administration — SAUT Arusha Centre',
  'One-year evening Certificate in Business Administration at SAUT Arusha Centre.'
),
(
  'CAC',
  'Certificate in Accountancy',
  'certificate-in-accountancy',
  'certificate',
  2,
  '1 Year',
  'Evening Programme / Semester Module',
  'A one-year evening foundation certificate in basic accounting, ledger management, and commercial numeracy.',
  'Offered under the Department of Business Studies in semester modules as an Evening Programme, the Certificate in Accountancy lays a structured technical foundation for careers in finance support and progression to Diploma in Accountancy.',
  'Minimum of four (4) passes in CSEE in non-religious subjects. A minimum pass of grade D in English in CSEE is compulsory.',
  'Junior Accounts Clerk, Cashier, Inventory & Billing Assistant, Progression to Diploma in Accountancy.',
  810000, 1100600, NULL, 350, 480, NULL, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/IMG_0325-scaled.jpg',
  'published', 0, 10,
  'Certificate in Accountancy — SAUT Arusha Centre',
  'One-year evening Certificate in Accountancy at SAUT Arusha Centre.'
),
(
  'CLW',
  'Certificate in Law',
  'certificate-in-law',
  'certificate',
  1,
  '1 Year',
  'Evening Programme / Semester Module',
  'A one-year evening foundation certificate introducing Tanzanian legal institutions, civic rights, and legal documentation.',
  'Offered under the Department of Business Studies in semester modules as an Evening Programme, the Certificate in Law equips learners with foundational legal literacy and qualifies graduates to pursue the Diploma in Law.',
  'Minimum of four (4) passes in CSEE in non-religious subjects. A minimum pass of grade D in English in CSEE is compulsory.',
  'Legal Registry Assistant, Community Paralegal Support, Administrative Clerk, Progression to Diploma in Law.',
  810000, 1100600, NULL, 350, 480, NULL, 50400,
  'https://oas.sautarusha.ac.tz/',
  '/images/saut/Law-Day.jpg',
  'published', 0, 11,
  'Certificate in Law — SAUT Arusha Centre',
  'One-year evening Certificate in Law at SAUT Arusha Centre.'
);

-- Verified Leadership (Centre Director from official homepage & Directors-Note.pdf)
INSERT OR IGNORE INTO leadership (id, full_name, designation, qualifications, bio, welcome_message, portrait_url, is_director, display_order, is_active) VALUES
(
  1,
  'Rev. Dr. Charles G. Rufyiriza (Fr. Dr. Charles R. Gervas)',
  'Director, SAUT Arusha Centre',
  'PhD (Chem), MSc (Chem), BSc Ed (Hons), BA (Theol)',
  'Centre Director of St. Augustine University of Tanzania (SAUT) — Arusha Centre, guiding academic quality, student formation, and institutional growth in the heart of Arusha City.',
  'It is my humble honour to welcome students, parents, national and international partners and all our distinguished viewers of SAUT Arusha Centre website. SAUT Arusha Centre is part of St. Augustine University of Tanzania (SAUT). As SAUT family, we continue to be a fast growing and affordable university that warmly welcomes students of all beliefs and cultures. The Centre strives to be a leading educational institution that enables students to become professionals who in turn contribute actively on a local, national and international scale and help to transform society to become sustainable and inclusive. Strategically located with committed staff, we offer training across diverse academic disciplines that connect students with the global need for academic excellence. Our objective is to promote high quality university education with a curriculum that is wide-ranging, strategic, practical and contemporary. Located at the heart of Arusha City, the Centre currently offers over nine programmes ranging from certificate and diploma to undergraduate and postgraduate courses in Education, Tourism and Hospitality Management, Law, and Business Studies. SAUT Arusha Centre has a friendly and welcoming environment where the ethos of value-based education makes campus life feel like family life. You are all welcome to be part of the SAUT Arusha family.',
  '/images/saut/PIC-2.jpg',
  1,
  1,
  1
);

-- Verified Official Documents (2026/2027 & institutional forms)
INSERT OR IGNORE INTO documents (id, title, category, academic_year, description, file_url, is_external, is_active, display_order) VALUES
(1, 'SAUT Arusha Centre Fee Structure (2026/2027)', 'fees', '2026/2027', 'Official adopted tuition and administrative fee schedule for Certificate, Diploma, Bachelor, and Master''s programmes.', '/documents/SAUT-ARUSHA-CENTRE-FEES-STRUCTURE-2026-2027.pdf', 0, 1, 1),
(2, 'Director''s Welcome Note', 'governance', '2026/2027', 'Official welcome address from the Director of SAUT Arusha Centre.', '/documents/Directors-Note.pdf', 0, 1, 2),
(3, 'Joining Instructions (2026/2027)', 'admissions', '2026/2027', 'Official onboarding and reporting instructions for newly admitted students.', 'https://sautarusha.ac.tz/wp-content/uploads/2026/09/JOINING-INSTRUCTION-2026-2027-1.pdf', 1, 1, 3),
(4, 'Application Form — Certificate & Diploma Programmes (2026/2027)', 'forms', '2026/2027', 'Downloadable application form for Certificate and Diploma evening programmes.', 'https://sautarusha.ac.tz/wp-content/uploads/2026/09/APPLICATION-FORM-2026-2027.pdf', 1, 1, 4),
(5, 'Application Form — Master of Arts in Education Management (2026/2027)', 'forms', '2026/2027', 'Downloadable postgraduate application form for the MEM programme.', 'https://sautarusha.ac.tz/wp-content/uploads/2026/09/MEM_APPLICATION_FORM_2026_-_2027.pdf', 1, 1, 5),
(6, 'Student Medical Examination Form', 'forms', '2026/2027', 'Mandatory medical examination form for student registration.', 'https://sautarusha.ac.tz/wp-content/uploads/2024/09/MEDICAL-FORM.pdf', 1, 1, 6),
(7, 'Single Admission Selection List — Round I & II (2026/2027)', 'admissions', '2026/2027', 'Official selection list for single-admission applicants.', 'https://sautarusha.ac.tz/wp-content/uploads/2026/10/SINGLE-ROUND-12.pdf', 1, 1, 7),
(8, 'Multiple Admissions Selection List — Round I & II (2026/2027)', 'admissions', '2026/2027', 'Official selection list for multiple-admission applicants requiring TCU confirmation.', 'https://sautarusha.ac.tz/wp-content/uploads/2026/10/MULTIPLE-ROUND-1-2.pdf', 1, 1, 8);

-- Verified Institutional News & Announcements (strictly grounded in real SAUT Arusha facts)
INSERT OR IGNORE INTO news_articles (
  id, title, slug, category, excerpt, content, featured_image, author_name, department_id, status, published_at, seo_title, seo_description
) VALUES
(
  1,
  'Applications Open for Academic Year 2026/2027 Across Certificate, Diploma, Degree and Master''s Programmes',
  'applications-open-academic-year-2026-2027',
  'Announcements',
  'St. Augustine University of Tanzania — Arusha Centre invites qualified Tanzanian and international applicants to apply for the 2026/2027 academic intake via the Online Application System (OAS).',
  '<p>St. Augustine University of Tanzania (SAUT) — Arusha Centre announces the opening of admissions for the <strong>2026/2027 Academic Year</strong> across its accredited Certificate, Diploma, Undergraduate Bachelor, and Master''s programmes.</p><h3>Available Programmes</h3><ul><li><strong>Certificate Programmes (1 Year, Evening):</strong> Business Administration, Accountancy, and Law.</li><li><strong>Diploma Programmes (2 Years, Evening):</strong> Business Administration, Accountancy, and Law.</li><li><strong>Undergraduate Bachelor Degrees:</strong> Bachelor of Laws (LLB — 4 Years), Bachelor of Accounting and Finance (BAF — 3 Years), Bachelor of Arts with Education (BAED — 3 Years), and Bachelor of Science in Tourism and Hospitality Management (BScT — 3 Years).</li><li><strong>Postgraduate Programme:</strong> Master of Arts in Education Management (MEM — 2 Years).</li></ul><h3>How to Apply</h3><p>Prospective students should submit applications through the official <a href="https://oas.sautarusha.ac.tz/" target="_blank" rel="noopener noreferrer">SAUT Arusha Online Application System (OAS)</a> or download the official 2026/2027 application forms from the Admissions section. Eligible Tanzanian students are encouraged to apply for higher education financing through the Higher Education Students'' Loans Board (HESLB).</p><p>For admissions guidance, visit the Admissions Office at Ngarenaro Campus, Father Babu 1 Street, Arusha, or contact <strong>+255 768 669 696</strong>, <strong>+255 763 710 924</strong>, or <strong>+255 757 918 033</strong>.</p>',
  '/images/saut/IMG_0325-scaled.jpg',
  'Admissions Office, SAUT Arusha',
  2,
  'published',
  '2026-09-15T09:00:00Z',
  '2026/2027 Admissions Open — SAUT Arusha Centre',
  'Apply for the 2026/2027 academic year at SAUT Arusha Centre across Certificate, Diploma, Undergraduate, and MEM programmes.'
),
(
  2,
  '2026/2027 Adopted Fee Structure & Selection Lists (Round I & II) Published',
  'fee-structure-and-selection-lists-2026-2027',
  'Academic News',
  'The official 2026/2027 Fee Structure adopted by SAUT Arusha Centre, Joining Instructions, and Round I & II admission selection lists are now available for download.',
  '<p>Newly admitted and continuing students at SAUT Arusha Centre can now access the official <strong>2026/2027 Fee Structure</strong>, <strong>Joining Instructions</strong>, and <strong>Single & Multiple Admission Selection Lists (Round I & II)</strong> through the Admissions Documents portal.</p><p>Applicants listed under Multiple Admissions are reminded to complete their confirmation steps within the stipulated Tanzania Commission for Universities (TCU) window. All registering students must also complete the mandatory Student Medical Examination Form and ensure active NHIF medical capitation coverage (TSh 50,400).</p><p>Full fee schedules for Tanzanian and international students are published transparently on our <a href="/admissions">Admissions & Fees page</a>.</p>',
  '/images/saut/IMG_5839-scaled.jpg',
  'Office of the Registrar, SAUT Arusha',
  3,
  'published',
  '2026-10-12T10:00:00Z',
  '2026/2027 Fee Structure & Selection Lists — SAUT Arusha',
  'Download the official 2026/2027 SAUT Arusha Centre Fee Structure, Joining Instructions, and Round I & II admission lists.'
),
(
  3,
  'School of Law Students Participate in Law Day Judicial Engagement in Arusha',
  'school-of-law-day-judicial-engagement',
  'Student Activities',
  'Bachelor of Laws (LLB) students and faculty members from SAUT Arusha Centre joined members of the Judiciary during Law Day observances, reinforcing practical legal training.',
  '<p>Students from the Department of Law at St. Augustine University of Tanzania — Arusha Centre participated alongside judges and legal practitioners during Law Day commemorations in Arusha.</p><p>Situated in Arusha, a prominent centre for national and regional jurisprudence, the SAUT Arusha School of Law emphasizes ethical advocacy, constitutional literacy, and direct engagement with judicial institutions so graduates are prepared for both legal practice and public service.</p>',
  '/images/saut/Law-Day.jpg',
  'Department of Law, SAUT Arusha',
  1,
  'published',
  '2026-08-20T11:30:00Z',
  'School of Law Day Engagement — SAUT Arusha Centre',
  'SAUT Arusha School of Law students engage with members of the judiciary during Law Day commemorations.'
),
(
  4,
  'Tourism and Hospitality Management Students Showcase Cultural Heritage at Campus Exhibition',
  'tourism-department-exhibition-saut-campus',
  'Student Activities',
  'Students in the Bachelor of Science in Tourism and Hospitality Management (BScT) hosted a vibrant cultural and industry showcase celebrating Tanzania''s hospitality heritage.',
  '<p>Students from the Department of Tourism and Hospitality Management at SAUT Arusha Centre organized a campus exhibition highlighting Tanzanian cultural heritage, hospitality operations, and sustainable destination management.</p><p>The exhibition reflects the practical orientation of the Bachelor of Science in Tourism and Hospitality Management (BScT), connecting classroom theory with Arusha''s dynamic tourism and hospitality ecosystem.</p>',
  '/images/saut/TourismLadies-1.jpg',
  'Department of Tourism & Hospitality Management',
  4,
  'published',
  '2026-07-18T08:00:00Z',
  'Tourism Department Campus Exhibition — SAUT Arusha Centre',
  'SAUT Arusha Tourism and Hospitality Management students showcase Tanzanian cultural heritage and practical hospitality skills.'
);

-- Institutional Events (CMS-managed; clearly marked where exact dates are confirmed by Registrar)
INSERT OR IGNORE INTO events (
  id, title, slug, category, start_date, end_date, location, summary, description, featured_image, registration_url, department_id, status
) VALUES
(
  1,
  '2026/2027 Academic Year Orientation & Student Registration',
  'academic-year-2026-2027-orientation',
  'Admissions & Orientation',
  '2026-11-30T08:30:00Z',
  '2026-12-04T16:00:00Z',
  'Ngarenaro Campus, Father Babu 1 Street, Arusha',
  'Campus orientation, academic advising, library induction, and SARIS portal onboarding for newly admitted 2026/2027 students. [Exact reporting dates editable by Registrar via CMS.]',
  'All newly admitted Certificate, Diploma, Undergraduate, and Postgraduate students are invited to attend campus orientation. Bring original academic certificates, completed Medical Examination Form, Joining Instructions acknowledgement, and fee payment receipts. Exact departmental session times are updated by the Office of the Academic Registrar via the CMS.',
  '/images/saut/IMG_0325-scaled.jpg',
  'https://oas.sautarusha.ac.tz/',
  2,
  'published'
),
(
  2,
  'SAUT Arusha Annual Academic Convocation & Graduation Ceremony',
  'annual-academic-convocation-graduation',
  'Ceremony',
  '2026-12-12T09:00:00Z',
  '2026-12-12T15:00:00Z',
  'SAUT Arusha Centre Grounds, Ngarenaro, Arusha',
  'Annual conferral of Certificates, Diplomas, Bachelor''s Degrees, and Master''s Degrees to graduating cohorts of SAUT Arusha Centre. [Final date confirmed via official University Almanac.]',
  'Families, alumni, partners, and members of the SAUT community gather to celebrate graduating scholars across Law, Accounting & Finance, Education, and Tourism & Hospitality Management. Graduands should verify clearance status via SARIS and consult the official graduation notice published by the Centre administration.',
  '/images/saut/IMG_5839-scaled.jpg',
  NULL,
  3,
  'published'
),
(
  3,
  'School of Law Moot Court & Legal Aid Open Seminar',
  'school-of-law-moot-court-open-seminar',
  'Academic Seminar',
  '2027-01-22T10:00:00Z',
  '2027-01-22T15:00:00Z',
  'SAUT Arusha Centre Main Lecture Hall, Arusha',
  'Public moot court advocacy demonstration and legal ethics dialogue hosted by the Department of Law. [Schedule managed by Department of Law via CMS.]',
  'Join LLB and Diploma in Law scholars for structured legal argument demonstrations, constitutional rights discussions, and mentorship sessions with legal practitioners.',
  '/images/saut/Law-Day.jpg',
  NULL,
  1,
  'published'
);

-- Seed media library entries for verified SAUT images
INSERT OR IGNORE INTO media_assets (filename, original_name, mime_type, size_bytes, url, alt_text) VALUES
('logo.png', 'SAUT Arusha Official Logo.png', 'image/png', 91028, '/images/saut/logo.png', 'Official crest and logo of St. Augustine University of Tanzania — Arusha Centre'),
('PIC-2.jpg', 'Centre Director Portrait.jpg', 'image/jpeg', 13276, '/images/saut/PIC-2.jpg', 'Portrait of the Director of SAUT Arusha Centre'),
('IMG_0325-scaled.jpg', 'SAUT Arusha Graduation Cohort.jpg', 'image/jpeg', 483147, '/images/saut/IMG_0325-scaled.jpg', 'SAUT Arusha Centre graduates dressed in academic regalia during graduation ceremony'),
('IMG_5839-scaled.jpg', 'SAUT Leadership Convocation.jpg', 'image/jpeg', 350917, '/images/saut/IMG_5839-scaled.jpg', 'St. Augustine University of Tanzania leadership and Chancellor presiding at convocation'),
('Law-Day.jpg', 'SAUT Arusha Law Day.jpg', 'image/jpeg', 66021, '/images/saut/Law-Day.jpg', 'SAUT Arusha School of Law students with members of the Judiciary during Law Day'),
('TourismLadies-1.jpg', 'SAUT Tourism Exhibition.jpg', 'image/jpeg', 67173, '/images/saut/TourismLadies-1.jpg', 'SAUT Arusha Tourism and Hospitality Management students during campus cultural exhibition');

-- Verified Site Settings (Editable via CMS)
INSERT OR IGNORE INTO site_settings (key, value_json) VALUES
('institution', '{
  "name": "The Saint Augustine University of Tanzania — Arusha Centre",
  "shortName": "SAUT Arusha",
  "headerTitle": "THE SAINT AUGUSTINE UNIVERSITY OF TANZANIA",
  "headerSubtitle": "SAUT — ARUSHA CENTRE",
  "motto": "Building the City of God",
  "parentInstitution": "The Saint Augustine University of Tanzania (SAUT)",
  "academicYear": "2026/2027",
  "logoUrl": "/images/saut/saut-crest.png",
  "postalAddress": "P.O. Box 12385, Arusha, Tanzania, East Africa",
  "physicalAddress": "Ngarenaro Area, Father Babu 1 Street (near Kilombero Market), Arusha, Tanzania",
  "topBarAddress": "Ngarenaro, Father Babu 1 Street, Arusha.",
  "officeHours": "Monday – Friday, 08:00 AM – 04:00 PM EAT (Admissions Desk consultations 11:00 AM – 03:00 PM, excluding public holidays)",
  "emailGeneral": "sautarusha@saut.ac.tz",
  "emailScholarships": "scholarships@sautarusha.ac.tz",
  "phones": ["+255 768 669 696", "+255 763 710 924", "+255 757 918 033"],
  "facebookUrl": "https://www.facebook.com/Sautarusha1",
  "instagramUrl": "https://www.instagram.com/saut_arusha_centre/?hl=en",
  "alumniNetworkNote": "Over 2,000 members connected through the SAUT Arusha Alumni Network (source: official SAUT Arusha Alumni page)."
}'),
('hero_slides', '[
  {
    "id": "slide-1",
    "eyebrow": "St. Augustine University of Tanzania · Arusha Centre",
    "headline": "Building the City of God Through Academic Excellence",
    "description": "Value-based, practical, and internationally oriented university education located at the heart of Arusha City. Admissions for the 2026/2027 Academic Year are open.",
    "imageUrl": "/images/saut/IMG_0325-scaled.jpg",
    "imageAlt": "Graduating scholars of SAUT Arusha Centre in academic regalia",
    "primaryCtaLabel": "Apply Online (OAS)",
    "primaryCtaUrl": "https://oas.sautarusha.ac.tz/",
    "primaryCtaExternal": true,
    "secondaryCtaLabel": "Explore Programmes",
    "secondaryCtaUrl": "/academics"
  },
  {
    "id": "slide-2",
    "eyebrow": "School of Law · Arusha Judicial Hub",
    "headline": "Preparing Ethical Legal Practitioners and Public Leaders",
    "description": "Pursue our four-year Bachelor of Laws (LLB), Diploma in Law, or Certificate in Law in East Africa''s premier hub for regional justice and diplomacy.",
    "imageUrl": "/images/saut/Law-Day.jpg",
    "imageAlt": "SAUT Arusha School of Law students and judicial officers at Law Day",
    "primaryCtaLabel": "View Law Programmes",
    "primaryCtaUrl": "/academics/bachelor-of-laws",
    "primaryCtaExternal": false,
    "secondaryCtaLabel": "Admission Requirements",
    "secondaryCtaUrl": "/admissions"
  },
  {
    "id": "slide-3",
    "eyebrow": "Academic Leadership · Postgraduate & Undergraduate Studies",
    "headline": "Welcoming Students of All Beliefs, Cultures, and Nations",
    "description": "Explore accredited programmes in Law, Accounting & Finance, Education, and Tourism & Hospitality Management backed by committed faculty.",
    "imageUrl": "/images/saut/IMG_5839-scaled.jpg",
    "imageAlt": "SAUT University leadership presiding over graduation convocation",
    "primaryCtaLabel": "2026/2027 Fee Structure",
    "primaryCtaUrl": "/admissions#fees",
    "primaryCtaExternal": false,
    "secondaryCtaLabel": "About SAUT Arusha",
    "secondaryCtaUrl": "/about"
  }
]'),
('external_services', '[
  {
    "id": "oas",
    "title": "Online Application System (OAS)",
    "shortLabel": "Online Application",
    "description": "Submit new applications, upload academic transcripts, and track your admission status for 2026/2027.",
    "url": "https://oas.sautarusha.ac.tz/",
    "category": "admissions",
    "showInTopBar": true
  },
  {
    "id": "saris",
    "title": "Student Academic Portal (SARIS)",
    "shortLabel": "Student Portal (SARIS)",
    "description": "Access course registration, examination results, academic transcripts, and fee statements.",
    "url": "https://saris.sautarusha.ac.tz/",
    "category": "students",
    "showInTopBar": true
  },
  {
    "id": "library",
    "title": "SAUT Arusha University Library",
    "shortLabel": "Library",
    "description": "Search digital journals, academic e-books, past papers, and institutional research repositories.",
    "url": "https://library.sautarusha.ac.tz/",
    "category": "academics",
    "showInTopBar": true
  },
  {
    "id": "webmail",
    "title": "Staff Email (Webmail)",
    "shortLabel": "Staff Email",
    "description": "Official institutional email portal for SAUT Arusha academic and administrative staff.",
    "url": "https://webmail.sautarusha.ac.tz/",
    "category": "staff",
    "showInTopBar": true
  },
  {
    "id": "heslb",
    "title": "HESLB Student Loans Portal",
    "shortLabel": "HESLB Loans",
    "description": "Apply for Tanzanian Higher Education Students'' Loans Board financial assistance.",
    "url": "https://www.heslb.go.tz/",
    "category": "admissions",
    "showInTopBar": false
  }
]');
