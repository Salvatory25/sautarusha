/**
 * Idempotent Cloud Firestore Seed Script for SAUT Arusha Centre.
 * Populates all verified institutional collections:
 *   roles, faculties, departments, programmes, news, announcements, events,
 *   leadership, homepage_sections, media, institutional_links, site_settings
 *
 * Usage (Emulator or Authorized Dev/Staging Project):
 *   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 npx tsx scripts/seedFirestore.ts
 *   # OR with Application Default Credentials for a dedicated dev/staging project:
 *   GOOGLE_CLOUD_PROJECT=saut-arusha-dev npx tsx scripts/seedFirestore.ts
 */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';

const projectId = process.env.GOOGLE_CLOUD_PROJECT || process.env.FIREBASE_PROJECT_ID || 'saut-arusha-dev';
initializeApp({
  projectId,
  ...(process.env.FIRESTORE_EMULATOR_HOST ? {} : { credential: applicationDefault() }),
});

const db = getFirestore();

async function seed() {
  console.log(`[seedFirestore] Seeding SAUT Arusha verified institutional collections into project: ${projectId}`);

  // 1. Roles metadata
  const roles = [
    {
      id: 'super_admin',
      label: 'Super Administrator',
      permissions: ['users.manage', 'roles.manage', 'settings.manage', 'content.publish', 'content.delete', 'audit.read'],
    },
    {
      id: 'publisher',
      label: 'Publisher',
      permissions: ['content.create', 'content.edit', 'content.publish', 'content.archive', 'submissions.read'],
    },
    {
      id: 'content_editor',
      label: 'Content Editor',
      permissions: ['content.create', 'content.edit_draft', 'media.upload'],
    },
    {
      id: 'department_editor',
      label: 'Department Editor',
      permissions: ['department.content.create', 'department.content.edit_draft', 'media.upload'],
    },
  ];
  for (const r of roles) {
    await db.collection('roles').doc(r.id).set({ ...r, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  }

  // 2. Faculties
  const faculties = [
    { id: 'school-of-law', name: 'School of Law', displayOrder: 1 },
    { id: 'faculty-business-economics', name: 'Faculty of Business and Economics', displayOrder: 2 },
    { id: 'faculty-education', name: 'Faculty of Education', displayOrder: 3 },
  ];
  for (const f of faculties) {
    await db.collection('faculties').doc(f.id).set({ ...f, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  }

  // 3. Departments
  const departments = [
    {
      id: 'department-of-law',
      name: 'Department of Law',
      slug: 'department-of-law',
      facultyId: 'school-of-law',
      facultyName: 'School of Law',
      description: 'Legal education grounded in ethical jurisprudence, Tanzanian statutory and constitutional law, advocacy, and moot court practice.',
      contactEmail: 'sautarusha@saut.ac.tz',
      contactPhone: '+255 768 669 696',
      displayOrder: 1,
    },
    {
      id: 'department-of-business-studies',
      name: 'Department of Business Studies',
      slug: 'department-of-business-studies',
      facultyId: 'faculty-business-economics',
      facultyName: 'Faculty of Business and Economics',
      description: 'Delivers Bachelor of Accounting and Finance (BAF) plus evening Certificate and Diploma programmes in Business Administration, Accountancy, and Law.',
      contactEmail: 'sautarusha@saut.ac.tz',
      contactPhone: '+255 768 669 696',
      displayOrder: 2,
    },
    {
      id: 'department-of-education',
      name: 'Department of Education',
      slug: 'department-of-education',
      facultyId: 'faculty-education',
      facultyName: 'Faculty of Education',
      description: 'Prepares qualified educators and leaders through BAED and Master of Arts in Education Management (MEM).',
      contactEmail: 'sautarusha@saut.ac.tz',
      contactPhone: '+255 763 710 924',
      displayOrder: 3,
    },
    {
      id: 'department-of-tourism-hospitality',
      name: 'Department of Tourism and Hospitality Management',
      slug: 'department-of-tourism-hospitality',
      facultyId: 'faculty-business-economics',
      facultyName: 'Faculty of Business and Economics',
      description: 'Equips students with practical and scientific expertise in tourism and hospitality management in Arusha.',
      contactEmail: 'sautarusha@saut.ac.tz',
      contactPhone: '+255 757 918 033',
      displayOrder: 4,
    },
  ];
  for (const d of departments) {
    await db.collection('departments').doc(d.id).set({ ...d, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  }

  // 4. Verified Programmes (Official 2026/2027 Fee Structure & TCU/OAS Codes — All 11 Courses)
  const programmes = [
    {
      id: 'bachelor-of-laws',
      code: 'LLB',
      tcuCode: 'SAA03',
      title: 'Bachelor of Laws (LLB)',
      slug: 'bachelor-of-laws',
      level: 'undergraduate',
      departmentId: 'department-of-law',
      duration: '4 Years',
      studyMode: 'Full-Time / Semester Module',
      tuitionTsh: 1260000,
      totalFeeTsh: 1550600,
      continuingFeeTsh: 1540600,
      tuitionUsd: 550,
      totalFeeUsd: 680,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/Law-Day.jpg',
      status: 'published',
      isFeatured: true,
      displayOrder: 1,
    },
    {
      id: 'bachelor-of-accounting-and-finance',
      code: 'BAF',
      tcuCode: 'SAA04',
      title: 'Bachelor of Accounting and Finance (BAF)',
      slug: 'bachelor-of-accounting-and-finance',
      level: 'undergraduate',
      departmentId: 'department-of-business-studies',
      duration: '3 Years',
      studyMode: 'Full-Time / Semester Module',
      tuitionTsh: 1260000,
      totalFeeTsh: 1550600,
      continuingFeeTsh: 1540600,
      tuitionUsd: 550,
      totalFeeUsd: 680,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/IMG_0325-scaled.jpg',
      status: 'published',
      isFeatured: true,
      displayOrder: 2,
    },
    {
      id: 'bachelor-of-arts-with-education',
      code: 'BAED',
      tcuCode: 'SAA01',
      title: 'Bachelor of Arts with Education (BAED)',
      slug: 'bachelor-of-arts-with-education',
      level: 'undergraduate',
      departmentId: 'department-of-education',
      duration: '3 Years',
      studyMode: 'Full-Time / Semester Module',
      tuitionTsh: 1260000,
      totalFeeTsh: 1550600,
      continuingFeeTsh: 1540600,
      tuitionUsd: 550,
      totalFeeUsd: 680,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/IMG_5839-scaled.jpg',
      status: 'published',
      isFeatured: true,
      displayOrder: 3,
    },
    {
      id: 'bachelor-of-science-in-tourism-and-hospitality-management',
      code: 'BScT',
      tcuCode: 'SAA02',
      title: 'Bachelor of Science in Tourism and Hospitality Management (BScT)',
      slug: 'bachelor-of-science-in-tourism-and-hospitality-management',
      level: 'undergraduate',
      departmentId: 'department-of-tourism-hospitality',
      duration: '3 Years',
      studyMode: 'Full-Time / Semester Module',
      tuitionTsh: 1260000,
      totalFeeTsh: 1550600,
      continuingFeeTsh: 1540600,
      tuitionUsd: 550,
      totalFeeUsd: 680,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/TourismLadies-1.jpg',
      status: 'published',
      isFeatured: true,
      displayOrder: 4,
    },
    {
      id: 'master-of-arts-in-education-management',
      code: 'MEM',
      tcuCode: 'SAAM01',
      title: 'Master of Arts in Education Management (MEM)',
      slug: 'master-of-arts-in-education-management',
      level: 'postgraduate',
      departmentId: 'department-of-education',
      duration: '2 Years',
      studyMode: 'Postgraduate / Semester Module',
      tuitionTsh: 2220000,
      totalFeeTsh: 2560600,
      continuingFeeTsh: 2750600,
      tuitionUsd: 965,
      totalFeeUsd: 1110,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/IMG_5839-scaled.jpg',
      status: 'published',
      isFeatured: true,
      displayOrder: 5,
    },
    {
      id: 'diploma-in-law',
      code: 'DLW',
      tcuCode: null,
      title: 'Diploma in Law',
      slug: 'diploma-in-law',
      level: 'diploma',
      departmentId: 'department-of-law',
      duration: '2 Years',
      studyMode: 'Evening Programme / Semester Module',
      tuitionTsh: 960000,
      totalFeeTsh: 1250600,
      continuingFeeTsh: 1240600,
      tuitionUsd: 420,
      totalFeeUsd: 550,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/Law-Day.jpg',
      status: 'published',
      isFeatured: true,
      displayOrder: 6,
    },
    {
      id: 'diploma-in-business-administration',
      code: 'DBA',
      tcuCode: null,
      title: 'Diploma in Business Administration',
      slug: 'diploma-in-business-administration',
      level: 'diploma',
      departmentId: 'department-of-business-studies',
      duration: '2 Years',
      studyMode: 'Evening Programme / Semester Module',
      tuitionTsh: 860000,
      totalFeeTsh: 1150600,
      continuingFeeTsh: 1140600,
      tuitionUsd: 375,
      totalFeeUsd: 505,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/IMG_0325-scaled.jpg',
      status: 'published',
      isFeatured: false,
      displayOrder: 7,
    },
    {
      id: 'diploma-in-accountancy',
      code: 'DAC',
      tcuCode: null,
      title: 'Diploma in Accountancy',
      slug: 'diploma-in-accountancy',
      level: 'diploma',
      departmentId: 'department-of-business-studies',
      duration: '2 Years',
      studyMode: 'Evening Programme / Semester Module',
      tuitionTsh: 860000,
      totalFeeTsh: 1150600,
      continuingFeeTsh: 1140600,
      tuitionUsd: 375,
      totalFeeUsd: 505,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/IMG_0325-scaled.jpg',
      status: 'published',
      isFeatured: false,
      displayOrder: 8,
    },
    {
      id: 'certificate-in-business-administration',
      code: 'CBA',
      tcuCode: null,
      title: 'Certificate in Business Administration',
      slug: 'certificate-in-business-administration',
      level: 'certificate',
      departmentId: 'department-of-business-studies',
      duration: '1 Year',
      studyMode: 'Evening Programme / Semester Module',
      tuitionTsh: 810000,
      totalFeeTsh: 1100600,
      continuingFeeTsh: null,
      tuitionUsd: 350,
      totalFeeUsd: 480,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/IMG_0325-scaled.jpg',
      status: 'published',
      isFeatured: false,
      displayOrder: 9,
    },
    {
      id: 'certificate-in-accountancy',
      code: 'CAC',
      tcuCode: null,
      title: 'Certificate in Accountancy',
      slug: 'certificate-in-accountancy',
      level: 'certificate',
      departmentId: 'department-of-business-studies',
      duration: '1 Year',
      studyMode: 'Evening Programme / Semester Module',
      tuitionTsh: 810000,
      totalFeeTsh: 1100600,
      continuingFeeTsh: null,
      tuitionUsd: 350,
      totalFeeUsd: 480,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/IMG_0325-scaled.jpg',
      status: 'published',
      isFeatured: false,
      displayOrder: 10,
    },
    {
      id: 'certificate-in-law',
      code: 'CLW',
      tcuCode: null,
      title: 'Certificate in Law',
      slug: 'certificate-in-law',
      level: 'certificate',
      departmentId: 'department-of-law',
      duration: '1 Year',
      studyMode: 'Evening Programme / Semester Module',
      tuitionTsh: 810000,
      totalFeeTsh: 1100600,
      continuingFeeTsh: null,
      tuitionUsd: 350,
      totalFeeUsd: 480,
      nhifFeeTsh: 50400,
      applyUrl: 'https://oas.sautarusha.ac.tz/',
      featuredImage: '/images/saut/Law-Day.jpg',
      status: 'published',
      isFeatured: false,
      displayOrder: 11,
    },
  ];
  for (const p of programmes) {
    await db.collection('programmes').doc(p.id).set({ ...p, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  }

  // 5. Verified Leadership (Centre Director)
  await db.collection('leadership').doc('centre-director').set(
    {
      fullName: 'Rev. Dr. Charles G. Rufyiriza (Fr. Dr. Charles R. Gervas)',
      designation: 'Director, SAUT Arusha Centre',
      qualifications: 'PhD (Chem), MSc (Chem), BSc Ed (Hons), BA (Theol)',
      portraitUrl: '/images/saut/PIC-2.jpg',
      isDirector: true,
      isActive: true,
      displayOrder: 1,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  // 6. Announcements
  await db.collection('announcements').doc('admissions-2026-2027').set(
    {
      title: 'Admissions Open for Academic Year 2026/2027',
      slug: 'admissions-open-2026-2027',
      summary: 'Apply online via OAS for Certificate, Diploma, Undergraduate, and MEM programmes.',
      isPinned: true,
      status: 'published',
      publishedAt: Timestamp.fromDate(new Date('2026-09-15T09:00:00Z')),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  // 7. Verified Institutional Links
  const links = [
    { id: 'oas', title: 'Online Application System (OAS)', url: 'https://oas.sautarusha.ac.tz/', category: 'portal', isActive: true, displayOrder: 1 },
    { id: 'saris', title: 'Student Academic Portal (SARIS)', url: 'https://saris.sautarusha.ac.tz/', category: 'portal', isActive: true, displayOrder: 2 },
    { id: 'library', title: 'University Library', url: 'https://library.sautarusha.ac.tz/', category: 'portal', isActive: true, displayOrder: 3 },
    { id: 'webmail', title: 'Staff Email (Webmail)', url: 'https://webmail.sautarusha.ac.tz/', category: 'portal', isActive: true, displayOrder: 4 },
    { id: 'heslb', title: 'HESLB Loans Board', url: 'https://www.heslb.go.tz/', category: 'financial_aid', isActive: true, displayOrder: 5 },
  ];
  for (const l of links) {
    await db.collection('institutional_links').doc(l.id).set({ ...l, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  }

  // 8. Homepage Sections & Public Site Settings
  await db.collection('homepage_sections').doc('hero').set(
    {
      eyebrow: 'St. Augustine University of Tanzania · Arusha Centre',
      headline: 'Building the City of God Through Academic Excellence',
      academicYear: '2026/2027',
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  await db.collection('site_settings').doc('institution').set(
    {
      name: 'St. Augustine University of Tanzania — Arusha Centre',
      shortName: 'SAUT Arusha',
      motto: 'Building the City of God',
      academicYear: '2026/2027',
      physicalAddress: 'Ngarenaro Area, Father Babu 1 Street (near Kilombero Market), Arusha, Tanzania',
      postalAddress: 'P.O. Box 12385, Arusha, Tanzania, East Africa',
      emailGeneral: 'sautarusha@saut.ac.tz',
      emailScholarships: 'scholarships@sautarusha.ac.tz',
      phones: ['+255 768 669 696', '+255 763 710 924', '+255 757 918 033'],
      facebookUrl: 'https://www.facebook.com/Sautarusha1',
      instagramUrl: 'https://www.instagram.com/saut_arusha_centre/?hl=en',
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  console.log('[seedFirestore] Complete.');
}

seed().catch((err) => {
  console.error('[seedFirestore] Failed:', err);
  process.exit(1);
});
