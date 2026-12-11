import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Newspaper,
  GraduationCap,
  Calendar,
  Users,
  Image as ImageIcon,
  Inbox,
  Settings,
  Shield,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  Upload,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  BookOpen,
  FileText,
  Download,
  Mail,
  Phone,
  MessageCircle,
  Search,
  Save,
  Home,
  Images,
  Building2,
} from 'lucide-react';
import { apiRequest, formatDate, setCsrfToken } from '../../lib/api';
import { FALLBACK_SITE_DATA } from '../../lib/fallbackData';
import { loadMergedCrmSubmissions, removeLocalCrmEntry, updateLocalCrmEntry } from '../../lib/crmClient';
import {
  deleteFirestoreDepartment,
  isFirebaseConfigured,
  saveFirestoreDepartment,
  saveFirestoreInstitutionSettings,
} from '../../lib/firebaseCms';
import { useSite } from '../../context/SiteContext';
import { AdminAuthView } from './AdminAuthView';
import { HomepageCmsEditor } from './HomepageCmsEditor';
import type {
  CmsUser,
  CrmSubmission,
  Department,
  HomepageContent,
  LeadershipProfile,
  NewsArticle,
  Programme,
  Publication,
  UniversityDocument,
  UniversityEvent,
} from '../../types';

type TabId =
  | 'dashboard'
  | 'homepage'
  | 'graduation'
  | 'departments'
  | 'submissions'
  | 'programmes'
  | 'news'
  | 'events'
  | 'leadership'
  | 'documents'
  | 'publications'
  | 'media'
  | 'settings'
  | 'users';

interface DashboardData {
  stats: {
    publishedNews: number;
    draftNews: number;
    programmesCount: number;
    upcomingEvents: number;
    unreadSubmissions: number;
    totalSubmissions?: number;
    admissionsLeads?: number;
    subscribersCount: number;
    publicationsCount: number;
  };
  recentActivity: Array<{
    id: number;
    user_email: string;
    action: string;
    entity_type: string;
    entity_id: string;
    created_at: string;
  }>;
  recentSubmissions: CrmSubmission[];
}

interface MediaAsset {
  id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  url: string;
  alt_text: string;
}

interface AuditEntry {
  id: number;
  user_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  ip_address: string | null;
  created_at: string;
}

function sourceBadgeLabel(source: string): string {
  switch (source) {
    case 'admissions_guidance':
      return 'Admissions Guidance';
    case 'programme_inquiry':
      return 'Programme Inquiry';
    case 'eligibility_checker':
      return 'Eligibility Tool';
    default:
      return 'Contact Us';
  }
}

export function AdminDashboardPage() {
  const { site, refreshSite } = useSite();
  const [user, setUser] = useState<CmsUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [tab, setTab] = useState<TabId>('dashboard');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Module states
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [events, setEvents] = useState<UniversityEvent[]>([]);
  const [leaders, setLeaders] = useState<LeadershipProfile[]>([]);
  const [departmentsList, setDepartmentsList] = useState<Department[]>([]);
  const [editingDeptId, setEditingDeptId] = useState<number | null>(null);
  const [deptForm, setDeptForm] = useState({
    name: '',
    faculty: '',
    head_name: '',
    contact_phone: '',
    contact_email: '',
    description: '',
    display_order: 10,
  });
  const [documents, setDocuments] = useState<UniversityDocument[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [submissions, setSubmissions] = useState<CrmSubmission[]>([]);
  const [users, setUsers] = useState<CmsUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [settingsDraft, setSettingsDraft] = useState<Record<string, unknown>>({});

  // CRM Filter & Draft Note states
  const [crmSourceFilter, setCrmSourceFilter] = useState<string>('all');
  const [crmStatusFilter, setCrmStatusFilter] = useState<string>('all');
  const [crmSearch, setCrmSearch] = useState<string>('');
  const [crmDrafts, setCrmDrafts] = useState<
    Record<number, { status: CrmSubmission['status']; priority: CrmSubmission['priority']; assigned_to: string; admin_notes: string }>
  >({});

  // Programme editor state
  const [editingProgId, setEditingProgId] = useState<number | null>(null);
  const [showProgForm, setShowProgForm] = useState(false);
  const [progForm, setProgForm] = useState({
    code: '',
    tcu_code: '',
    title: '',
    level: 'undergraduate' as Programme['level'],
    department_id: '1',
    duration: '3 Years',
    study_mode: 'Full-Time / Semester Module',
    summary: '',
    overview: '',
    entry_requirements: '',
    career_prospects: '',
    tuition_tsh: '1260000',
    total_fee_tsh: '1550600',
    continuing_fee_tsh: '1540600',
    tuition_usd: '550',
    total_fee_usd: '680',
    continuing_fee_usd: '675',
    apply_url: 'https://oas.sautarusha.ac.tz/',
    featured_image: '/images/saut/IMG_0325-scaled.jpg',
    status: 'published' as Programme['status'],
    is_featured: true,
  });

  // Leadership editor state
  const [editingLeaderId, setEditingLeaderId] = useState<number | null>(null);
  const [leaderForm, setLeaderForm] = useState({
    full_name: '',
    designation: '',
    qualifications: '',
    bio: '',
    welcome_message: '',
    portrait_url: '/images/saut/PIC-2.jpg',
    is_director: false,
    display_order: 1,
    is_active: true,
  });

  // Document form state
  const [docForm, setDocForm] = useState({
    title: '',
    category: 'admissions' as UniversityDocument['category'],
    academic_year: '2026/2027',
    description: '',
    file_url: '',
    display_order: 10,
  });

  // News editor form state
  const [editingNewsId, setEditingNewsId] = useState<number | null>(null);
  const [newsForm, setNewsForm] = useState({
    title: '',
    category: 'University News' as NewsArticle['category'],
    excerpt: '',
    content: '',
    featured_image: '/images/saut/IMG_0325-scaled.jpg',
    status: 'draft' as NewsArticle['status'],
    scheduled_for: '',
    seo_title: '',
    seo_description: '',
  });

  // Event form state
  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'Academic',
    start_date: '2026-12-15T09:00',
    location: 'Ngarenaro Campus, Arusha',
    summary: '',
    description: '',
    status: 'published' as 'draft' | 'published' | 'archived',
  });

  // Publication form state
  const [pubForm, setPubForm] = useState({
    title: '',
    authors: '',
    year: 2026,
    publication_type: 'Journal Article',
    abstract: '',
    external_url: '',
    status: 'published',
  });

  // New user form state
  const [newUserForm, setNewUserForm] = useState({
    email: '',
    full_name: '',
    password: '',
    role: 'content_editor' as CmsUser['role'],
    department_id: '',
  });

  // MFA setup state
  const [mfaSetup, setMfaSetup] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [mfaCode, setMfaCode] = useState('');

  // Upload state
  const [uploadAlt, setUploadAlt] = useState('');

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    apiRequest<{ user: CmsUser; csrfToken: string }>('/api/v1/auth/me')
      .then((res) => {
        setCsrfToken(res.csrfToken);
        setUser(res.user);
      })
      .catch(() => setUser(null))
      .finally(() => setAuthChecking(false));
  }, []);

  const loadTabData = async (currentTab: TabId, currentUser: CmsUser) => {
    try {
      if (currentTab === 'dashboard') {
        const res = await apiRequest<DashboardData>('/api/v1/admin/dashboard');
        const mergedRecent = await loadMergedCrmSubmissions(res.recentSubmissions || []);
        setDashboard({
          ...res,
          recentSubmissions: mergedRecent.slice(0, 10),
          stats: {
            ...res.stats,
            unreadSubmissions: Math.max(
              res.stats.unreadSubmissions,
              mergedRecent.filter((s) => s.status === 'new').length
            ),
            totalSubmissions: Math.max(res.stats.totalSubmissions || 0, mergedRecent.length),
          },
        });
      } else if (currentTab === 'submissions' && ['super_admin', 'publisher'].includes(currentUser.role)) {
        const res = await apiRequest<{ submissions: CrmSubmission[] }>('/api/v1/admin/submissions');
        const merged = await loadMergedCrmSubmissions(res.submissions);
        setSubmissions(merged);
        const drafts: typeof crmDrafts = {};
        for (const s of merged) {
          drafts[s.id] = {
            status: s.status || 'new',
            priority: s.priority || 'normal',
            assigned_to: s.assigned_to || '',
            admin_notes: s.admin_notes || '',
          };
        }
        setCrmDrafts(drafts);
      } else if (currentTab === 'news') {
        const res = await apiRequest<{ articles: NewsArticle[] }>('/api/v1/admin/news');
        setArticles(res.articles);
      } else if (currentTab === 'programmes') {
        const res = await apiRequest<{ programmes: Programme[] }>('/api/v1/admin/programmes');
        setProgrammes(res.programmes);
      } else if (currentTab === 'events') {
        const res = await apiRequest<{ events: UniversityEvent[] }>('/api/v1/admin/events');
        setEvents(res.events);
      } else if (currentTab === 'leadership') {
        const res = await apiRequest<{ leadership: LeadershipProfile[] }>('/api/v1/admin/leadership');
        setLeaders(res.leadership);
      } else if (currentTab === 'departments' && ['super_admin', 'publisher'].includes(currentUser.role)) {
        const res = await apiRequest<{ departments: Department[] }>('/api/v1/admin/departments');
        setDepartmentsList(res.departments);
      } else if (currentTab === 'documents' && ['super_admin', 'publisher'].includes(currentUser.role)) {
        const res = await apiRequest<{ documents: UniversityDocument[] }>('/api/v1/admin/documents');
        setDocuments(res.documents);
      } else if (currentTab === 'publications') {
        const res = await apiRequest<{ publications: Publication[] }>('/api/v1/admin/publications');
        setPublications(res.publications);
      } else if (currentTab === 'media') {
        const res = await apiRequest<{ media: MediaAsset[] }>('/api/v1/admin/media');
        setMedia(res.media);
      } else if ((currentTab === 'settings' || currentTab === 'homepage' || currentTab === 'graduation') && ['super_admin', 'publisher'].includes(currentUser.role)) {
        const res = await apiRequest<{ settings: Record<string, unknown> }>('/api/v1/admin/settings');
        setSettingsDraft(res.settings);
      } else if (currentTab === 'users' && currentUser.role === 'super_admin') {
        const [uRes, aRes] = await Promise.all([
          apiRequest<{ users: CmsUser[] }>('/api/v1/admin/users'),
          apiRequest<{ logs: AuditEntry[] }>('/api/v1/admin/audit-logs'),
        ]);
        setUsers(uRes.users);
        setAuditLogs(aRes.logs);
      }
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to load module data.');
    }
  };

  useEffect(() => {
    if (user) loadTabData(tab, user);
  }, [tab, user]);

  const filteredSubmissions = useMemo(() => {
    const q = crmSearch.trim().toLowerCase();
    return submissions.filter((s) => {
      if (crmSourceFilter !== 'all' && s.source !== crmSourceFilter) return false;
      if (crmStatusFilter !== 'all' && s.status !== crmStatusFilter) return false;
      if (q) {
        const hay = `${s.full_name} ${s.email} ${s.phone || ''} ${s.subject} ${s.department} ${s.programme_interest || ''} ${s.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [submissions, crmSourceFilter, crmStatusFilter, crmSearch]);

  const crmMetrics = useMemo(() => {
    return {
      total: submissions.length,
      unread: submissions.filter((s) => s.status === 'new').length,
      admissions: submissions.filter((s) => s.source === 'admissions_guidance' || s.source === 'programme_inquiry').length,
      contact: submissions.filter((s) => s.source === 'contact_page').length,
      resolved: submissions.filter((s) => s.status === 'responded' || s.status === 'enrolled').length,
    };
  }, [submissions]);

  const handleLogout = async () => {
    try {
      await apiRequest('/api/v1/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setCsrfToken(null);
    setUser(null);
  };

  const canPublish = user?.role === 'super_admin' || user?.role === 'publisher';
  const isSuperAdmin = user?.role === 'super_admin';

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300 text-sm">
        Checking authentication...
      </div>
    );
  }

  if (!user) {
    return <AdminAuthView onAuthenticated={(u) => setUser(u)} />;
  }

  // ---- CRM Handlers ----
  const handleSaveCrmLead = async (id: number) => {
    const draft = crmDrafts[id];
    if (!draft) return;
    try {
      await apiRequest(`/api/v1/admin/submissions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(draft),
      });
      updateLocalCrmEntry(id, draft);
      notify('ok', 'CRM lead updated and saved.');
      loadTabData('submissions', user);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update CRM record.');
    }
  };

  const handleDeleteCrmLead = async (id: number) => {
    if (!window.confirm('Remove this inquiry from CRM?')) return;
    try {
      await apiRequest(`/api/v1/admin/submissions/${id}`, { method: 'DELETE' }).catch(() => {});
      removeLocalCrmEntry(id);
      setSubmissions((prev) => prev.filter((item) => item.id !== id));
      notify('ok', 'Inquiry removed from CRM.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleExportCrmCsv = () => {
    const headers = [
      'ID',
      'Date',
      'Source',
      'Status',
      'Priority',
      'Full Name',
      'Email',
      'Phone',
      'Department',
      'Programme Interest',
      'Subject',
      'Message',
      'Assigned To',
      'Staff Notes',
    ];
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredSubmissions.map((s) =>
      [
        s.id,
        s.created_at,
        sourceBadgeLabel(s.source),
        s.status,
        s.priority || 'normal',
        s.full_name,
        s.email,
        s.phone || '',
        s.department,
        s.programme_interest || '',
        s.subject,
        s.message,
        s.assigned_to || '',
        s.admin_notes || '',
      ]
        .map(escapeCsv)
        .join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SAUT-Arusha-CRM-Leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // ---- Dynamic Programmes Handlers ----
  const resetProgForm = () => {
    setEditingProgId(null);
    setShowProgForm(false);
    setProgForm({
      code: '',
      tcu_code: '',
      title: '',
      level: 'undergraduate',
      department_id: '1',
      duration: '3 Years',
      study_mode: 'Full-Time / Semester Module',
      summary: '',
      overview: '',
      entry_requirements: '',
      career_prospects: '',
      tuition_tsh: '1260000',
      total_fee_tsh: '1550600',
      continuing_fee_tsh: '1540600',
      tuition_usd: '550',
      total_fee_usd: '680',
      continuing_fee_usd: '675',
      apply_url: 'https://oas.sautarusha.ac.tz/',
      featured_image: '/images/saut/IMG_0325-scaled.jpg',
      status: 'published',
      is_featured: true,
    });
  };

  const handleSaveProgramme = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const toNum = (v: string) => (v.trim() === '' ? null : Number(v));
      const payload = {
        code: progForm.code,
        tcu_code: progForm.tcu_code || null,
        title: progForm.title,
        level: progForm.level,
        department_id: progForm.department_id ? Number(progForm.department_id) : null,
        duration: progForm.duration,
        study_mode: progForm.study_mode,
        summary: progForm.summary,
        overview: progForm.overview,
        entry_requirements: progForm.entry_requirements,
        career_prospects: progForm.career_prospects,
        tuition_tsh: toNum(progForm.tuition_tsh),
        total_fee_tsh: toNum(progForm.total_fee_tsh),
        continuing_fee_tsh: toNum(progForm.continuing_fee_tsh),
        tuition_usd: toNum(progForm.tuition_usd),
        total_fee_usd: toNum(progForm.total_fee_usd),
        continuing_fee_usd: toNum(progForm.continuing_fee_usd),
        apply_url: progForm.apply_url,
        featured_image: progForm.featured_image || null,
        status: progForm.status,
        is_featured: progForm.is_featured,
      };
      if (editingProgId) {
        await apiRequest(`/api/v1/admin/programmes/${editingProgId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('ok', 'Programme updated dynamically.');
      } else {
        await apiRequest('/api/v1/admin/programmes', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('ok', 'New programme published.');
      }
      resetProgForm();
      loadTabData('programmes', user);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to save programme.');
    }
  };

  // ---- Dynamic Leadership Handlers ----
  const handleSaveLeader = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...leaderForm,
        qualifications: leaderForm.qualifications || null,
        welcome_message: leaderForm.welcome_message || null,
        portrait_url: leaderForm.portrait_url || null,
        display_order: Number(leaderForm.display_order) || 1,
      };
      if (editingLeaderId) {
        await apiRequest(`/api/v1/admin/leadership/${editingLeaderId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('ok', 'Leadership profile updated across the website.');
      } else {
        await apiRequest('/api/v1/admin/leadership', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('ok', 'Leadership profile added.');
      }
      setEditingLeaderId(null);
      setLeaderForm({
        full_name: '',
        designation: '',
        qualifications: '',
        bio: '',
        welcome_message: '',
        portrait_url: '/images/saut/PIC-2.jpg',
        is_director: false,
        display_order: 1,
        is_active: true,
      });
      await refreshSite();
      loadTabData('leadership', user);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to save leadership profile.');
    }
  };

  // ---- Dynamic Documents Handlers ----
  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/v1/admin/documents', {
        method: 'POST',
        body: JSON.stringify({
          ...docForm,
          is_external: docForm.file_url.startsWith('http'),
          is_active: true,
          display_order: Number(docForm.display_order) || 10,
        }),
      });
      notify('ok', 'Official document published.');
      setDocForm({
        title: '',
        category: 'admissions',
        academic_year: '2026/2027',
        description: '',
        file_url: '',
        display_order: 10,
      });
      await refreshSite();
      loadTabData('documents', user);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to publish document.');
    }
  };

  // ---- News / Events / Publications / Media / Users / Settings Handlers ----
  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...newsForm,
        scheduled_for: newsForm.status === 'scheduled' ? newsForm.scheduled_for : null,
      };
      if (editingNewsId) {
        await apiRequest(`/api/v1/admin/news/${editingNewsId}`, { method: 'PUT', body: JSON.stringify(payload) });
        notify('ok', 'Article updated successfully.');
      } else {
        await apiRequest('/api/v1/admin/news', { method: 'POST', body: JSON.stringify(payload) });
        notify('ok', 'Article created successfully.');
      }
      setEditingNewsId(null);
      setNewsForm({
        title: '',
        category: 'University News',
        excerpt: '',
        content: '',
        featured_image: '/images/saut/IMG_0325-scaled.jpg',
        status: 'draft',
        scheduled_for: '',
        seo_title: '',
        seo_description: '',
      });
      loadTabData('news', user);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to save article.');
    }
  };

  const handleDeleteNews = async (id: number) => {
    if (!window.confirm('Permanently delete this article?')) return;
    try {
      await apiRequest(`/api/v1/admin/news/${id}`, { method: 'DELETE' });
      notify('ok', 'Article deleted.');
      loadTabData('news', user);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/v1/admin/events', { method: 'POST', body: JSON.stringify(eventForm) });
      notify('ok', 'Event saved.');
      setEventForm({
        title: '',
        category: 'Academic',
        start_date: '2026-12-15T09:00',
        location: 'Ngarenaro Campus, Arusha',
        summary: '',
        description: '',
        status: 'published',
      });
      loadTabData('events', user);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to save event.');
    }
  };

  const handleCreatePublication = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/v1/admin/publications', {
        method: 'POST',
        body: JSON.stringify({ ...pubForm, year: Number(pubForm.year) }),
      });
      notify('ok', 'Research publication added.');
      setPubForm({
        title: '',
        authors: '',
        year: 2026,
        publication_type: 'Journal Article',
        abstract: '',
        external_url: '',
        status: 'published',
      });
      loadTabData('publications', user);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to add publication.');
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('alt_text', uploadAlt);
    try {
      await apiRequest('/api/v1/admin/media/upload', { method: 'POST', body: fd });
      notify('ok', `Uploaded ${file.name} securely.`);
      setUploadAlt('');
      loadTabData('media', user);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Upload rejected.');
    } finally {
      e.target.value = '';
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/v1/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          email: newUserForm.email,
          full_name: newUserForm.full_name,
          password: newUserForm.password,
          role: newUserForm.role,
          department_id: newUserForm.department_id ? Number(newUserForm.department_id) : null,
        }),
      });
      notify('ok', 'Staff CMS account created.');
      setNewUserForm({ email: '', full_name: '', password: '', role: 'content_editor', department_id: '' });
      loadTabData('users', user);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to create account.');
    }
  };

  const handleSaveInstitutionSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...FALLBACK_SITE_DATA.settings.institution,
        ...((settingsDraft.institution || {}) as Record<string, unknown>),
      } as Record<string, unknown>;
      await Promise.all([
        apiRequest('/api/v1/admin/settings/institution', {
          method: 'PUT',
          body: JSON.stringify({ value: payload }),
        }).catch((err) => {
          if (!isFirebaseConfigured()) throw err;
        }),
        saveFirestoreInstitutionSettings(payload),
      ]);
      await refreshSite();
      notify(
        'ok',
        isFirebaseConfigured()
          ? 'Institutional settings saved permanently to Firebase Cloud Firestore.'
          : 'Institutional settings saved and updated across the live website.'
      );
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const unreadCount = dashboard?.stats.unreadSubmissions ?? crmMetrics.unread;

  const navButtons: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    visible: boolean;
    badge?: number;
  }> = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, visible: true },
    { id: 'homepage', label: 'Homepage CMS', icon: Home, visible: canPublish },
    { id: 'graduation', label: 'Graduation Gallery', icon: Images, visible: canPublish },
    { id: 'departments', label: 'Departments & HODs', icon: Building2, visible: canPublish },
    { id: 'submissions', label: 'CRM & Inquiries', icon: Inbox, visible: canPublish, badge: unreadCount },
    { id: 'programmes', label: 'Programmes', icon: GraduationCap, visible: true },
    { id: 'news', label: 'News & Articles', icon: Newspaper, visible: true },
    { id: 'events', label: 'Events', icon: Calendar, visible: true },
    { id: 'leadership', label: 'Leadership & Director', icon: Users, visible: canPublish },
    { id: 'documents', label: 'Official PDFs', icon: FileText, visible: canPublish },
    { id: 'publications', label: 'Publications', icon: BookOpen, visible: true },
    { id: 'media', label: 'Media Library', icon: ImageIcon, visible: true },
    { id: 'settings', label: 'Site Settings', icon: Settings, visible: isSuperAdmin },
    { id: 'users', label: 'Users, MFA & Audit', icon: Shield, visible: true },
  ];

  const instDraft = {
    ...FALLBACK_SITE_DATA.settings.institution,
    ...((settingsDraft.institution || {}) as Record<string, unknown>),
  } as Record<string, unknown>;
  const phonesList = Array.isArray(instDraft.phones) ? (instDraft.phones as string[]).join(', ') : '';

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#042159] text-slate-200 flex flex-col shrink-0">
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5B400]">SAUT Arusha CMS &amp; CRM</p>
            <p className="text-sm font-extrabold text-white mt-0.5 truncate">{user.full_name}</p>
            <span className="inline-block mt-1 rounded bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-slate-300">
              {user.role.replace('_', ' ')}
            </span>
          </div>
        </div>

        <nav className="flex-1 p-2.5 sm:p-3 overflow-x-auto lg:overflow-x-visible flex lg:flex-col gap-1">
          {navButtons
            .filter((b) => b.visible)
            .map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setTab(btn.id)}
                className={`flex items-center justify-between gap-2 rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  tab === btn.id ? 'bg-[#F5B400] text-[#042159]' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <btn.icon className="h-4 w-4 shrink-0" />
                  {btn.label}
                </span>
                {typeof btn.badge === 'number' && btn.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      tab === btn.id ? 'bg-[#042159] text-[#F5B400]' : 'bg-[#0052B4] text-white'
                    }`}
                  >
                    {btn.badge}
                  </span>
                )}
              </button>
            ))}
        </nav>

        <div className="p-3 sm:p-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
          <Link to="/" className="inline-flex items-center gap-1 text-slate-300 hover:text-white">
            Public Site <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded bg-white/10 px-2.5 py-1.5 text-slate-200 hover:bg-red-700"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
        {toast && (
          <div
            role="status"
            className={`mb-5 flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium shadow-xs ${
              toast.type === 'ok'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                : 'bg-red-50 border border-red-200 text-red-900'
            }`}
          >
            {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
            <span>{toast.text}</span>
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {tab === 'dashboard' && dashboard && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-[#003580]">CMS &amp; Admissions CRM Overview</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Real-time dynamic content metrics and incoming Admissions Guidance &amp; Contact Us inquiries.
                </p>
              </div>
              {canPublish && (
                <button
                  type="button"
                  onClick={() => setTab('submissions')}
                  className="inline-flex items-center gap-2 rounded-md bg-[#003580] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15345C] self-start sm:self-auto"
                >
                  <Inbox className="h-4 w-4 text-[#F5B400]" />
                  Open CRM Inbox ({dashboard.stats.unreadSubmissions} New)
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'New CRM Leads', val: dashboard.stats.unreadSubmissions, highlight: true },
                { label: 'Total CRM Leads', val: dashboard.stats.totalSubmissions ?? dashboard.recentSubmissions.length },
                { label: 'Programmes', val: dashboard.stats.programmesCount },
                { label: 'Published News', val: dashboard.stats.publishedNews },
                { label: 'Upcoming Events', val: dashboard.stats.upcomingEvents },
                { label: 'Subscribers', val: dashboard.stats.subscribersCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`rounded-lg border p-4 shadow-2xs ${
                    stat.highlight && stat.val > 0 ? 'bg-[#003580] border-[#003580] text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <p className={`text-xs font-semibold ${stat.highlight && stat.val > 0 ? 'text-[#F5B400]' : 'text-slate-500'}`}>
                    {stat.label}
                  </p>
                  <p className={`mt-2 text-2xl font-extrabold ${stat.highlight && stat.val > 0 ? 'text-white' : 'text-[#003580]'}`}>
                    {stat.val}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-lg bg-white border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-[#003580]">Latest Admissions &amp; Contact Inquiries</h2>
                  {canPublish && (
                    <button
                      type="button"
                      onClick={() => setTab('submissions')}
                      className="text-xs font-bold text-[#0052B4] hover:underline"
                    >
                      Manage All in CRM →
                    </button>
                  )}
                </div>
                {dashboard.recentSubmissions.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No visitor inquiries recorded yet. Test submitting a request from the Homepage or Contact page!
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-xs">
                    {dashboard.recentSubmissions.map((s) => (
                      <li key={s.id} className="py-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-bold text-[#003580]">{s.subject}</p>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded bg-[#F6F7F9] border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-[#003580]">
                              {sourceBadgeLabel(s.source)}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 font-bold uppercase text-[10px] ${
                                s.status === 'new'
                                  ? 'bg-red-100 text-red-800'
                                  : s.status === 'responded' || s.status === 'enrolled'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {s.status.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                        <p className="text-slate-600 mt-1">
                          <strong>{s.full_name}</strong> · {s.email} {s.phone ? `· ${s.phone}` : ''}
                        </p>
                        <p className="text-slate-400 mt-0.5">
                          {s.department}
                          {s.programme_interest ? ` · ${s.programme_interest}` : ''} · {formatDate(s.created_at)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-lg bg-white border border-slate-200 p-6">
                <h2 className="text-base font-bold text-[#003580] mb-4">Recent Content &amp; Security Activity</h2>
                <ul className="divide-y divide-slate-100 text-xs">
                  {dashboard.recentActivity.map((a) => (
                    <li key={a.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-[#003580]">{a.action}</span>{' '}
                        <span className="text-slate-500">({a.entity_type})</span>
                        <p className="text-slate-500">{a.user_email || 'system'}</p>
                      </div>
                      <span className="text-slate-400 shrink-0">{a.created_at}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FULL ADMISSIONS & CONTACT CRM */}
        {tab === 'submissions' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-[#003580]">CRM — Admissions Guidance &amp; Contact Inquiries</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Every inquiry submitted from the Homepage Admissions Guidance card, Programme pages, and Contact Us form lands directly here for follow-up.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportCrmCsv}
                disabled={filteredSubmissions.length === 0}
                className="inline-flex items-center gap-2 rounded-md bg-[#003580] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15345C] disabled:opacity-50 self-start sm:self-auto"
              >
                <Download className="h-4 w-4 text-[#F5B400]" />
                Export Leads (CSV)
              </button>
            </div>

            {/* CRM KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'Total Inquiries', val: crmMetrics.total },
                { label: 'New / Unread', val: crmMetrics.unread, alert: crmMetrics.unread > 0 },
                { label: 'Admissions Guidance', val: crmMetrics.admissions },
                { label: 'Contact Us Page', val: crmMetrics.contact },
                { label: 'Responded / Enrolled', val: crmMetrics.resolved },
              ].map((m) => (
                <div
                  key={m.label}
                  className={`rounded-lg border p-3.5 ${
                    m.alert ? 'bg-[#0052B4] border-[#0052B4] text-white' : 'bg-white border-slate-200'
                  }`}
                >
                  <p className={`text-[11px] font-semibold ${m.alert ? 'text-[#F5B400]' : 'text-slate-500'}`}>{m.label}</p>
                  <p className={`text-xl font-extrabold mt-1 ${m.alert ? 'text-white' : 'text-[#003580]'}`}>{m.val}</p>
                </div>
              ))}
            </div>

            {/* CRM Filters */}
            <div className="rounded-lg bg-white border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={crmSearch}
                  onChange={(e) => setCrmSearch(e.target.value)}
                  placeholder="Search applicant name, email, phone, course..."
                  className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-xs focus:border-[#003580] focus:outline-none"
                />
              </div>
              <select
                value={crmSourceFilter}
                onChange={(e) => setCrmSourceFilter(e.target.value)}
                aria-label="Filter by lead source"
                className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
              >
                <option value="all">All Sources (Admissions &amp; Contact)</option>
                <option value="admissions_guidance">Homepage — Admissions Guidance</option>
                <option value="programme_inquiry">Programme Inquiry</option>
                <option value="contact_page">Contact Us Page</option>
              </select>
              <select
                value={crmStatusFilter}
                onChange={(e) => setCrmStatusFilter(e.target.value)}
                aria-label="Filter by CRM status"
                className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
              >
                <option value="all">All Statuses</option>
                <option value="new">New (Unread)</option>
                <option value="in_progress">In Progress</option>
                <option value="read">Read</option>
                <option value="responded">Responded</option>
                <option value="enrolled">Enrolled / Admitted</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            {/* CRM Lead Cards */}
            <div className="space-y-4">
              {filteredSubmissions.length === 0 ? (
                <div className="rounded-lg bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
                  No inquiries match the current filter.
                </div>
              ) : (
                filteredSubmissions.map((s) => {
                  const draft = crmDrafts[s.id] || {
                    status: s.status || 'new',
                    priority: s.priority || 'normal',
                    assigned_to: s.assigned_to || '',
                    admin_notes: s.admin_notes || '',
                  };
                  const cleanDigits = (s.phone || '').replace(/[^\d]/g, '');

                  return (
                    <div
                      key={s.id}
                      className={`rounded-lg bg-white border p-5 space-y-4 shadow-2xs ${
                        s.status === 'new' ? 'border-l-4 border-l-[#0052B4] border-slate-200' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="rounded bg-[#003580] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5B400]">
                              {sourceBadgeLabel(s.source)}
                            </span>
                            <span className="text-xs font-semibold text-slate-500">{s.department}</span>
                            {s.programme_interest && (
                              <span className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-950">
                                {s.programme_interest}
                              </span>
                            )}
                            <span className="text-[11px] text-slate-400">{formatDate(s.created_at)}</span>
                          </div>
                          <h3 className="font-extrabold text-base text-[#003580]">{s.subject}</h3>
                          <p className="text-xs text-slate-700 mt-1">
                            <strong>{s.full_name}</strong> ·{' '}
                            <a href={`mailto:${s.email}`} className="underline text-[#003580]">
                              {s.email}
                            </a>
                            {s.phone ? ` · ${s.phone}` : ''}
                          </p>
                        </div>

                        {/* Quick Direct Response Actions */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <a
                            href={`mailto:${s.email}?subject=${encodeURIComponent(`Re: ${s.subject} — SAUT Arusha Centre`)}`}
                            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#003580] hover:border-[#003580]"
                          >
                            <Mail className="h-3.5 w-3.5 text-[#0052B4]" /> Email
                          </a>
                          {s.phone && (
                            <a
                              href={`tel:${s.phone.replace(/\s+/g, '')}`}
                              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#003580] hover:border-[#003580]"
                            >
                              <Phone className="h-3.5 w-3.5 text-[#F5B400]" /> Call
                            </a>
                          )}
                          {cleanDigits.length >= 9 && (
                            <a
                              href={`https://wa.me/${cleanDigits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                            >
                              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteCrmLead(s.id)}
                            className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50"
                            title="Delete Inquiry"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="text-sm text-slate-800 bg-slate-50 border border-slate-100 p-3.5 rounded leading-relaxed whitespace-pre-line">
                        {s.message}
                      </div>

                      {/* CRM Workflow Controls */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-100 items-end">
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Lead Status</label>
                          <select
                            value={draft.status}
                            onChange={(e) =>
                              setCrmDrafts({
                                ...crmDrafts,
                                [s.id]: { ...draft, status: e.target.value as CrmSubmission['status'] },
                              })
                            }
                            className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                          >
                            <option value="new">New (Unread)</option>
                            <option value="in_progress">In Progress</option>
                            <option value="read">Reviewed</option>
                            <option value="responded">Responded</option>
                            <option value="enrolled">Enrolled / Admitted</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Priority</label>
                          <select
                            value={draft.priority}
                            onChange={(e) =>
                              setCrmDrafts({
                                ...crmDrafts,
                                [s.id]: { ...draft, priority: e.target.value as CrmSubmission['priority'] },
                              })
                            }
                            className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                          >
                            <option value="normal">Normal</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Assigned Staff</label>
                          <input
                            type="text"
                            placeholder="e.g., Admissions Officer"
                            value={draft.assigned_to}
                            onChange={(e) =>
                              setCrmDrafts({
                                ...crmDrafts,
                                [s.id]: { ...draft, assigned_to: e.target.value },
                              })
                            }
                            className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                        </div>

                        <div className="sm:col-span-4 flex gap-2">
                          <div className="flex-1">
                            <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                              Internal Follow-Up Note
                            </label>
                            <input
                              type="text"
                              placeholder="Add call outcome or note..."
                              value={draft.admin_notes}
                              onChange={(e) =>
                                setCrmDrafts({
                                  ...crmDrafts,
                                  [s.id]: { ...draft, admin_notes: e.target.value },
                                })
                              }
                              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSaveCrmLead(s.id)}
                            className="inline-flex items-center gap-1 rounded bg-[#003580] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#15345C] shrink-0 self-end"
                          >
                            <Save className="h-3.5 w-3.5 text-[#F5B400]" /> Save
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DYNAMIC PROGRAMMES MANAGER */}
        {tab === 'programmes' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-[#003580]">Academic Programmes Manager ({programmes.length})</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Add, edit, or update course codes, TCU/OAS codes, durations, fees, and entry requirements dynamically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (showProgForm) resetProgForm();
                  else setShowProgForm(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#003580] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#15345C] self-start sm:self-auto"
              >
                <Plus className="h-4 w-4 text-[#F5B400]" />
                {showProgForm ? 'Close Form' : 'Add Programme'}
              </button>
            </div>

            {showProgForm && (
              <form onSubmit={handleSaveProgramme} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
                <h2 className="text-base font-bold text-[#003580]">
                  {editingProgId ? 'Edit Academic Programme' : 'Create New Academic Programme'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Short Code (e.g., LLB)"
                    value={progForm.code}
                    onChange={(e) => setProgForm({ ...progForm, code: e.target.value })}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="TCU/OAS Code (e.g., SAA03)"
                    value={progForm.tcu_code}
                    onChange={(e) => setProgForm({ ...progForm, tcu_code: e.target.value })}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <select
                    value={progForm.level}
                    onChange={(e) => setProgForm({ ...progForm, level: e.target.value as Programme['level'] })}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="certificate">Certificate</option>
                    <option value="diploma">Diploma</option>
                    <option value="undergraduate">Undergraduate Degree</option>
                    <option value="postgraduate">Postgraduate (Master’s)</option>
                  </select>
                  <select
                    value={progForm.department_id}
                    onChange={(e) => setProgForm({ ...progForm, department_id: e.target.value })}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  >
                    {(site?.departments || []).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Programme Full Title"
                    value={progForm.title}
                    onChange={(e) => setProgForm({ ...progForm, title: e.target.value })}
                    className="sm:col-span-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Duration (e.g., 3 Years)"
                    value={progForm.duration}
                    onChange={(e) => setProgForm({ ...progForm, duration: e.target.value })}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Study Mode (e.g., Full-Time / Evening)"
                    value={progForm.study_mode}
                    onChange={(e) => setProgForm({ ...progForm, study_mode: e.target.value })}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Annual Tuition (TSh)"
                    value={progForm.tuition_tsh}
                    onChange={(e) => setProgForm({ ...progForm, tuition_tsh: e.target.value })}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Year 1 Total Fee (TSh)"
                    value={progForm.total_fee_tsh}
                    onChange={(e) => setProgForm({ ...progForm, total_fee_tsh: e.target.value })}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <input
                  type="text"
                  required
                  placeholder="Short Summary (displayed on programme cards)"
                  value={progForm.summary}
                  onChange={(e) => setProgForm({ ...progForm, summary: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Full Programme Overview"
                  value={progForm.overview}
                  onChange={(e) => setProgForm({ ...progForm, overview: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Verified Entry Requirements"
                  value={progForm.entry_requirements}
                  onChange={(e) => setProgForm({ ...progForm, entry_requirements: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />

                <div className="flex gap-3">
                  <button type="submit" className="rounded-md bg-[#003580] px-5 py-2.5 text-xs font-bold text-white">
                    {editingProgId ? 'Update Programme' : 'Publish Programme'}
                  </button>
                  <button
                    type="button"
                    onClick={resetProgForm}
                    className="rounded-md border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="rounded-lg bg-white border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Code / TCU</th>
                    <th className="px-4 py-3">Programme</th>
                    <th className="px-4 py-3">Level</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Yr 1 Total (TSh)</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {programmes.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-mono font-bold">
                        {p.code}
                        {p.tcu_code ? <span className="text-[#0052B4]"> · {p.tcu_code}</span> : ''}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#003580]">{p.title}</td>
                      <td className="px-4 py-3 capitalize">{p.level}</td>
                      <td className="px-4 py-3">{p.duration}</td>
                      <td className="px-4 py-3">{p.total_fee_tsh?.toLocaleString('en-US') || '—'}</td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-emerald-100 text-emerald-800 px-2 py-0.5 font-bold uppercase text-[10px]">
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProgId(p.id);
                            setShowProgForm(true);
                            setProgForm({
                              code: p.code,
                              tcu_code: p.tcu_code || '',
                              title: p.title,
                              level: p.level,
                              department_id: String(p.department_id || 1),
                              duration: p.duration,
                              study_mode: p.study_mode,
                              summary: p.summary,
                              overview: p.overview,
                              entry_requirements: p.entry_requirements,
                              career_prospects: p.career_prospects || '',
                              tuition_tsh: p.tuition_tsh ? String(p.tuition_tsh) : '',
                              total_fee_tsh: p.total_fee_tsh ? String(p.total_fee_tsh) : '',
                              continuing_fee_tsh: p.continuing_fee_tsh ? String(p.continuing_fee_tsh) : '',
                              tuition_usd: p.tuition_usd ? String(p.tuition_usd) : '',
                              total_fee_usd: p.total_fee_usd ? String(p.total_fee_usd) : '',
                              continuing_fee_usd: p.continuing_fee_usd ? String(p.continuing_fee_usd) : '',
                              apply_url: p.apply_url,
                              featured_image: p.featured_image || '',
                              status: p.status,
                              is_featured: Boolean(p.is_featured),
                            });
                          }}
                          className="inline-flex items-center gap-1 font-bold text-[#003580] hover:underline"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Delete ${p.title}?`)) return;
                              await apiRequest(`/api/v1/admin/programmes/${p.id}`, { method: 'DELETE' });
                              loadTabData('programmes', user);
                            }}
                            className="inline-flex items-center gap-1 font-bold text-red-700 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: NEWS MANAGER */}
        {tab === 'news' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-extrabold text-[#003580]">News &amp; Announcements Manager</h1>

            <form onSubmit={handleSaveNews} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#003580]">
                {editingNewsId ? 'Edit Article' : 'Create New Article'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Article Title"
                  value={newsForm.title}
                  onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                  className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                />
                <select
                  value={newsForm.category}
                  onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value as NewsArticle['category'] })}
                  className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                >
                  <option value="University News">University News</option>
                  <option value="Academic News">Academic News</option>
                  <option value="Student Activities">Student Activities</option>
                  <option value="Research">Research</option>
                  <option value="Announcements">Announcements</option>
                  <option value="Events">Events</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Short editorial excerpt (10–500 chars)"
                value={newsForm.excerpt}
                onChange={(e) => setNewsForm({ ...newsForm, excerpt: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
              />
              <textarea
                rows={5}
                required
                placeholder="Article content (safe HTML tags <p>, <h3>, <ul>, <li>, <strong>, <a> allowed; scripts are stripped server-side)"
                value={newsForm.content}
                onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm font-mono"
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Featured Image URL (e.g. /images/saut/Law-Day.jpg)"
                  value={newsForm.featured_image}
                  onChange={(e) => setNewsForm({ ...newsForm, featured_image: e.target.value })}
                  className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                />
                <select
                  value={newsForm.status}
                  onChange={(e) => setNewsForm({ ...newsForm, status: e.target.value as NewsArticle['status'] })}
                  className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                >
                  <option value="draft">Draft (Submit for Review)</option>
                  {canPublish && <option value="published">Published</option>}
                  {canPublish && <option value="scheduled">Scheduled</option>}
                  {canPublish && <option value="archived">Archived</option>}
                </select>
                {newsForm.status === 'scheduled' && (
                  <input
                    type="datetime-local"
                    value={newsForm.scheduled_for}
                    onChange={(e) => setNewsForm({ ...newsForm, scheduled_for: e.target.value })}
                    className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                  />
                )}
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#003580] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#15345C]"
                >
                  <Plus className="h-4 w-4 text-[#F5B400]" />
                  {editingNewsId ? 'Update Article' : 'Save Article'}
                </button>
                {editingNewsId && (
                  <button
                    type="button"
                    onClick={() => setEditingNewsId(null)}
                    className="rounded-md border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            <div className="rounded-lg bg-white border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Published</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {articles.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3 font-bold text-[#003580]">{a.title}</td>
                      <td className="px-4 py-3">{a.category}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded px-2 py-0.5 font-bold uppercase text-[10px] ${
                            a.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{formatDate(a.published_at)}</td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNewsId(a.id);
                            setNewsForm({
                              title: a.title,
                              category: a.category,
                              excerpt: a.excerpt,
                              content: a.content || '',
                              featured_image: a.featured_image || '',
                              status: a.status,
                              scheduled_for: a.scheduled_for || '',
                              seo_title: a.seo_title || '',
                              seo_description: a.seo_description || '',
                            });
                          }}
                          className="inline-flex items-center gap-1 text-[#003580] hover:underline font-semibold"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        {canPublish && (
                          <button
                            type="button"
                            onClick={() => handleDeleteNews(a.id)}
                            className="inline-flex items-center gap-1 text-red-700 hover:underline font-semibold"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: EVENTS */}
        {tab === 'events' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#003580]">University Events Manager</h1>
            <form onSubmit={handleCreateEvent} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#003580]">Add Institutional Event</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Event Title"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="datetime-local"
                  required
                  value={eventForm.start_date}
                  onChange={(e) => setEventForm({ ...eventForm, start_date: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Location"
                  value={eventForm.location}
                  onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Short summary"
                value={eventForm.summary}
                onChange={(e) => setEventForm({ ...eventForm, summary: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="Full event description"
                value={eventForm.description}
                onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <button type="submit" className="rounded-md bg-[#003580] px-5 py-2.5 text-xs font-bold text-white">
                Save Event
              </button>
            </form>

            <div className="space-y-3">
              {events.map((ev) => (
                <div key={ev.id} className="rounded-lg bg-white border border-slate-200 p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-[#003580]">{ev.title}</p>
                    <p className="text-xs text-slate-500">
                      {formatDate(ev.start_date)} · {ev.location} · {ev.status}
                    </p>
                  </div>
                  {canPublish && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm('Delete this event?')) return;
                        await apiRequest(`/api/v1/admin/events/${ev.id}`, { method: 'DELETE' });
                        loadTabData('events', user);
                      }}
                      className="text-xs font-bold text-red-700 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: DYNAMIC LEADERSHIP & CENTRE DIRECTOR */}
        {tab === 'leadership' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#003580]">Leadership &amp; Centre Director Manager</h1>

            <form onSubmit={handleSaveLeader} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#003580]">
                {editingLeaderId ? 'Edit Leadership Profile' : 'Add Leadership Profile'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Full Name & Title"
                  value={leaderForm.full_name}
                  onChange={(e) => setLeaderForm({ ...leaderForm, full_name: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Designation (e.g., Director, SAUT Arusha Centre)"
                  value={leaderForm.designation}
                  onChange={(e) => setLeaderForm({ ...leaderForm, designation: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Qualifications (e.g., PhD, MSc, BA)"
                  value={leaderForm.qualifications}
                  onChange={(e) => setLeaderForm({ ...leaderForm, qualifications: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Portrait Image URL (e.g., /images/saut/PIC-2.jpg)"
                  value={leaderForm.portrait_url}
                  onChange={(e) => setLeaderForm({ ...leaderForm, portrait_url: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-bold text-[#003580] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={leaderForm.is_director}
                    onChange={(e) => setLeaderForm({ ...leaderForm, is_director: e.target.checked })}
                    className="h-4 w-4 accent-[#003580]"
                  />
                  Featured as Centre Director on Homepage &amp; About Page
                </label>
              </div>
              <textarea
                rows={2}
                required
                placeholder="Short Biography"
                value={leaderForm.bio}
                onChange={(e) => setLeaderForm({ ...leaderForm, bio: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={4}
                placeholder="Welcome Message (displayed on Homepage & About Director section)"
                value={leaderForm.welcome_message}
                onChange={(e) => setLeaderForm({ ...leaderForm, welcome_message: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex gap-3">
                <button type="submit" className="rounded-md bg-[#003580] px-5 py-2.5 text-xs font-bold text-white">
                  {editingLeaderId ? 'Update Profile' : 'Save Profile'}
                </button>
                {editingLeaderId && (
                  <button
                    type="button"
                    onClick={() => setEditingLeaderId(null)}
                    className="rounded-md border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-4">
              {leaders.map((l) => (
                <div key={l.id} className="rounded-lg bg-white border border-slate-200 p-5 flex flex-col sm:flex-row justify-between gap-5">
                  <div className="flex gap-4">
                    {l.portrait_url && (
                      <img src={l.portrait_url} alt={l.full_name} className="h-20 w-20 rounded-full object-cover object-top shrink-0" />
                    )}
                    <div className="space-y-1">
                      <h2 className="font-bold text-base text-[#003580]">{l.full_name}</h2>
                      <p className="text-xs font-bold text-[#0052B4]">{l.designation}</p>
                      {l.qualifications && <p className="text-xs text-slate-500">{l.qualifications}</p>}
                      <p className="text-xs text-slate-600 line-clamp-2">{l.welcome_message || l.bio}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 shrink-0 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLeaderId(l.id);
                        setLeaderForm({
                          full_name: l.full_name,
                          designation: l.designation,
                          qualifications: l.qualifications || '',
                          bio: l.bio,
                          welcome_message: l.welcome_message || '',
                          portrait_url: l.portrait_url || '/images/saut/PIC-2.jpg',
                          is_director: Boolean(l.is_director),
                          display_order: l.display_order || 1,
                          is_active: Boolean(l.is_active),
                        });
                      }}
                      className="text-[#003580] hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: OFFICIAL DOCUMENTS MANAGER */}
        {tab === 'documents' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#003580]">Official PDFs &amp; Forms Manager</h1>
            <form onSubmit={handleCreateDocument} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#003580]">Publish Official Document / PDF Link</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Document Title"
                  value={docForm.title}
                  onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                  className="sm:col-span-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={docForm.category}
                  onChange={(e) => setDocForm({ ...docForm, category: e.target.value as UniversityDocument['category'] })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="admissions">Admissions</option>
                  <option value="academics">Academics</option>
                  <option value="fees">Fees</option>
                  <option value="forms">Forms</option>
                  <option value="governance">Governance</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="PDF URL (e.g., /uploads/file.pdf or https://...)"
                  value={docForm.file_url}
                  onChange={(e) => setDocForm({ ...docForm, file_url: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Short Description"
                  value={docForm.description}
                  onChange={(e) => setDocForm({ ...docForm, description: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="rounded-md bg-[#003580] px-5 py-2.5 text-xs font-bold text-white">
                Publish Document
              </button>
            </form>

            <div className="space-y-2.5">
              {documents.map((doc) => (
                <div key={doc.id} className="rounded-lg bg-white border border-slate-200 p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-sm text-[#003580]">{doc.title}</p>
                    <p className="text-xs text-slate-500">
                      {doc.category} · {doc.academic_year} · {doc.file_url}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Remove this document?')) return;
                      await apiRequest(`/api/v1/admin/documents/${doc.id}`, { method: 'DELETE' });
                      await refreshSite();
                      loadTabData('documents', user);
                    }}
                    className="text-xs font-bold text-red-700 hover:underline shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: PUBLICATIONS */}
        {tab === 'publications' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#003580]">Research &amp; Publications Manager</h1>
            <form onSubmit={handleCreatePublication} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#003580]">Add Verified Academic Publication</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Publication Title"
                  value={pubForm.title}
                  onChange={(e) => setPubForm({ ...pubForm, title: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Authors (e.g., Dr. A. Name, B. Researcher)"
                  value={pubForm.authors}
                  onChange={(e) => setPubForm({ ...pubForm, authors: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="number"
                  required
                  value={pubForm.year}
                  onChange={(e) => setPubForm({ ...pubForm, year: Number(e.target.value) })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={pubForm.publication_type}
                  onChange={(e) => setPubForm({ ...pubForm, publication_type: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Journal Article">Journal Article</option>
                  <option value="Conference Paper">Conference Paper</option>
                  <option value="Research Project">Research Project</option>
                  <option value="Working Paper">Working Paper</option>
                  <option value="Book Chapter">Book Chapter</option>
                </select>
                <input
                  type="url"
                  placeholder="External DOI / URL (Optional)"
                  value={pubForm.external_url}
                  onChange={(e) => setPubForm({ ...pubForm, external_url: e.target.value })}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={3}
                required
                placeholder="Abstract"
                value={pubForm.abstract}
                onChange={(e) => setPubForm({ ...pubForm, abstract: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <button type="submit" className="rounded-md bg-[#003580] px-5 py-2.5 text-xs font-bold text-white">
                Publish Record
              </button>
            </form>

            <div className="space-y-3">
              {publications.map((pub) => (
                <div key={pub.id} className="rounded-lg bg-white border border-slate-200 p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-[#003580]">{pub.title}</p>
                    <p className="text-xs text-slate-500">
                      {pub.authors} ({pub.year}) · {pub.publication_type}
                    </p>
                  </div>
                  {canPublish && (
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/api/v1/admin/publications/${pub.id}`, { method: 'DELETE' });
                        loadTabData('publications', user);
                      }}
                      className="text-xs font-bold text-red-700"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 9: MEDIA LIBRARY */}
        {tab === 'media' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#003580]">Media Library &amp; Secure Uploads</h1>
            <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-3">
              <p className="text-xs text-slate-600">
                Server validates binary file magic bytes (PNG, JPEG, WebP max 5 MB; PDF max 10 MB) and randomizes stored filenames.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Descriptive Alt Text (WCAG Accessibility)"
                  value={uploadAlt}
                  onChange={(e) => setUploadAlt(e.target.value)}
                  className="flex-1 rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                />
                <label className="inline-flex items-center justify-center gap-2 rounded-md bg-[#003580] px-5 py-2.5 text-xs font-bold text-white cursor-pointer hover:bg-[#15345C]">
                  <Upload className="h-4 w-4 text-[#F5B400]" />
                  Upload File
                  <input type="file" accept=".png,.jpg,.jpeg,.webp,.pdf" onChange={handleUploadFile} className="hidden" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {media.map((m) => (
                <div key={m.id} className="rounded-lg bg-white border border-slate-200 overflow-hidden">
                  {m.mime_type.startsWith('image/') ? (
                    <img src={m.url} alt={m.alt_text || m.original_name} className="h-36 w-full object-cover bg-slate-100" />
                  ) : (
                    <div className="h-36 bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                      PDF Document
                    </div>
                  )}
                  <div className="p-3.5 text-xs space-y-1">
                    <p className="font-bold text-[#003580] truncate">{m.original_name}</p>
                    <p className="font-mono text-[11px] text-slate-500 truncate">{m.url}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 1B: HOMEPAGE DYNAMIC CMS EDITOR & 10TH GRADUATION GALLERY */}
        {(tab === 'homepage' || tab === 'graduation') && canPublish && (
          <HomepageCmsEditor
            initialSection={tab === 'graduation' ? 'graduation' : 'hero'}
            initialContent={
              (settingsDraft.homepage_content as Partial<HomepageContent> | undefined) ||
              site?.settings?.homepage_content
            }
            onSaved={async () => {
              await refreshSite();
              await loadTabData(tab, user);
            }}
            notify={notify}
          />
        )}

        {/* TAB 1C: DYNAMIC DEPARTMENTS & HODs MANAGER */}
        {tab === 'departments' && canPublish && (
          <div className="space-y-6 max-w-5xl">
            <div>
              <h1 className="text-2xl font-extrabold text-[#003580]">Departments &amp; Heads of Department (HODs)</h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Add or update academic departments, Head of Department names, direct HOD phone numbers, and emails. Changes update the live website automatically.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  if (editingDeptId) {
                    const res = await apiRequest<{ department: Department }>(
                      `/api/v1/admin/departments/${editingDeptId}`,
                      {
                        method: 'PUT',
                        body: JSON.stringify(deptForm),
                      }
                    );
                    if (res.department) await saveFirestoreDepartment(res.department);
                    notify('ok', 'Department & HOD details updated.');
                  } else {
                    const res = await apiRequest<{ department: Department }>('/api/v1/admin/departments', {
                      method: 'POST',
                      body: JSON.stringify(deptForm),
                    });
                    if (res.department) await saveFirestoreDepartment(res.department);
                    notify('ok', 'New department added.');
                  }
                  setEditingDeptId(null);
                  setDeptForm({
                    name: '',
                    faculty: '',
                    head_name: '',
                    contact_phone: '',
                    contact_email: '',
                    description: '',
                    display_order: 10,
                  });
                  await Promise.all([loadTabData('departments', user), refreshSite()]);
                } catch (err) {
                  notify('err', err instanceof Error ? err.message : 'Unable to save department.');
                }
              }}
              className="rounded-lg bg-white border border-slate-200 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#003580]">
                  {editingDeptId ? 'Edit Department & HOD Contact' : 'Add New Department'}
                </h2>
                {editingDeptId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDeptId(null);
                      setDeptForm({
                        name: '',
                        faculty: '',
                        head_name: '',
                        contact_phone: '',
                        contact_email: '',
                        description: '',
                        display_order: 10,
                      });
                    }}
                    className="text-xs font-bold text-slate-500 hover:text-[#003580] cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Department Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Department of Law"
                    value={deptForm.name}
                    onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">School / Faculty *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. School of Law"
                    value={deptForm.faculty}
                    onChange={(e) => setDeptForm({ ...deptForm, faculty: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Head of Department (HOD) Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Jane Doe"
                    value={deptForm.head_name}
                    onChange={(e) => setDeptForm({ ...deptForm, head_name: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">HOD Phone Number</label>
                  <input
                    type="tel"
                    placeholder="e.g. +255 768 000 000"
                    value={deptForm.contact_phone}
                    onChange={(e) => setDeptForm({ ...deptForm, contact_phone: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Department / HOD Email</label>
                  <input
                    type="email"
                    placeholder="e.g. law@sautarusha.ac.tz"
                    value={deptForm.contact_email}
                    onChange={(e) => setDeptForm({ ...deptForm, contact_email: e.target.value })}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={deptForm.display_order}
                    onChange={(e) => setDeptForm({ ...deptForm, display_order: Number(e.target.value) || 0 })}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Short Description</label>
                <textarea
                  rows={2}
                  placeholder="Overview of programmes and focus areas..."
                  value={deptForm.description}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-md bg-[#0052B4] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0066CC] cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {editingDeptId ? 'Update Department & HOD' : 'Add Department'}
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {departmentsList.map((dept) => (
                <div key={dept.id} className="rounded-lg bg-white border border-slate-200 p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0052B4]">{dept.faculty}</p>
                      <h3 className="text-base font-extrabold text-[#003580]">{dept.name}</h3>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDeptId(dept.id);
                          setDeptForm({
                            name: dept.name,
                            faculty: dept.faculty,
                            head_name: dept.head_name || '',
                            contact_phone: dept.contact_phone || '',
                            contact_email: dept.contact_email || '',
                            description: dept.description || '',
                            display_order: dept.display_order || 10,
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-bold text-[#003580] hover:bg-slate-50 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete ${dept.name}?`)) return;
                          await Promise.all([
                            apiRequest(`/api/v1/admin/departments/${dept.id}`, { method: 'DELETE' }),
                            deleteFirestoreDepartment(dept.slug || `dept-${dept.id}`),
                          ]);
                          notify('ok', 'Department deleted.');
                          await Promise.all([loadTabData('departments', user), refreshSite()]);
                        }}
                        className="inline-flex items-center rounded border border-red-200 p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                        title="Delete Department"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 space-y-1 pt-1 border-t border-slate-100">
                    <p>
                      <strong className="text-[#003580]">HOD:</strong> {dept.head_name || 'Not assigned yet'}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#0052B4]" />
                      <span className="font-semibold text-[#003580]">{dept.contact_phone || 'No phone set'}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[#0052B4]" />
                      <span>{dept.contact_email || 'No email set'}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 10: DYNAMIC SITE SETTINGS (SUPER ADMIN) */}
        {tab === 'settings' && isSuperAdmin && (
          <div className="space-y-6 max-w-4xl">
            <h1 className="text-2xl font-extrabold text-[#003580]">Dynamic Institutional Site Settings</h1>
            <form onSubmit={handleSaveInstitutionSettings} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-3 border-b border-slate-100">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Header Line 1 (University Title)
                  </label>
                  <input
                    type="text"
                    value={String(instDraft.headerTitle || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, headerTitle: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Header Line 2 (Centre Subtitle)
                  </label>
                  <input
                    type="text"
                    value={String(instDraft.headerSubtitle || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, headerSubtitle: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Official Institution Name (Footer &amp; Metadata)
                  </label>
                  <input
                    type="text"
                    value={String(instDraft.name || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, name: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Academic Year Label</label>
                  <input
                    type="text"
                    value={String(instDraft.academicYear || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, academicYear: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Motto (Header, Hero &amp; Footer)</label>
                  <input
                    type="text"
                    value={String(instDraft.motto || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, motto: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Admissions Phone Numbers (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={phonesList}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        institution: {
                          ...instDraft,
                          phones: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">General Contact Email</label>
                  <input
                    type="email"
                    value={String(instDraft.emailGeneral || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, emailGeneral: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Scholarships Email</label>
                  <input
                    type="email"
                    value={String(instDraft.emailScholarships || '')}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        institution: { ...instDraft, emailScholarships: e.target.value },
                      })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Top Bar Short Address (Single Line)
                  </label>
                  <input
                    type="text"
                    value={String(instDraft.topBarAddress || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, topBarAddress: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Physical Address</label>
                  <input
                    type="text"
                    value={String(instDraft.physicalAddress || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, physicalAddress: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Postal Address</label>
                  <input
                    type="text"
                    value={String(instDraft.postalAddress || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, postalAddress: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Office Hours</label>
                  <input
                    type="text"
                    value={String(instDraft.officeHours || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, officeHours: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Facebook Page URL</label>
                  <input
                    type="url"
                    placeholder="https://www.facebook.com/sautarusha"
                    value={String(instDraft.facebookUrl || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, facebookUrl: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Instagram Profile URL</label>
                  <input
                    type="url"
                    placeholder="https://www.instagram.com/sautarusha"
                    value={String(instDraft.instagramUrl || '')}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institution: { ...instDraft, instagramUrl: e.target.value } })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button type="submit" className="rounded-md bg-[#003580] px-5 py-2.5 text-xs font-bold text-white">
                Save &amp; Publish Institutional Settings
              </button>
            </form>
          </div>
        )}

        {/* TAB 11: USERS, MFA & AUDIT */}
        {tab === 'users' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-extrabold text-[#003580]">Security, MFA &amp; Role Management</h1>

            <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-3">
              <h2 className="text-base font-bold text-[#003580]">Multi-Factor Authentication (TOTP)</h2>
              <p className="text-xs text-slate-600">
                Status:{' '}
                <strong className={user.totp_enabled ? 'text-emerald-700' : 'text-amber-700'}>
                  {user.totp_enabled ? 'Enabled' : 'Not Enabled'}
                </strong>
              </p>
              {!user.totp_enabled ? (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await apiRequest<{ secret: string; otpauthUri: string }>('/api/v1/auth/mfa/setup', {
                        method: 'POST',
                      });
                      setMfaSetup(res);
                    }}
                    className="rounded-md bg-[#003580] px-4 py-2 text-xs font-bold text-white"
                  >
                    Generate Authenticator Secret
                  </button>
                  {mfaSetup && (
                    <div className="mt-3 p-4 rounded bg-slate-50 border border-slate-200 space-y-3 text-xs">
                      <p>
                        Add this secret key to Google Authenticator / Authy:{' '}
                        <code className="font-mono font-bold text-[#003580]">{mfaSetup.secret}</code>
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="6-digit code"
                          value={mfaCode}
                          onChange={(e) => setMfaCode(e.target.value)}
                          className="rounded border border-slate-300 px-3 py-1.5 font-mono"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await apiRequest('/api/v1/auth/mfa/enable', {
                                method: 'POST',
                                body: JSON.stringify({ code: mfaCode }),
                              });
                              setUser({ ...user, totp_enabled: true });
                              setMfaSetup(null);
                              notify('ok', 'MFA enabled successfully.');
                            } catch (err) {
                              notify('err', err instanceof Error ? err.message : 'Invalid code.');
                            }
                          }}
                          className="rounded bg-emerald-700 px-4 py-1.5 font-bold text-white"
                        >
                          Verify &amp; Enable
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest('/api/v1/auth/mfa/disable', { method: 'POST' });
                    setUser({ ...user, totp_enabled: false });
                    notify('ok', 'MFA disabled.');
                  }}
                  className="rounded-md border border-red-300 px-4 py-2 text-xs font-bold text-red-700"
                >
                  Disable MFA
                </button>
              )}
            </div>

            {isSuperAdmin && (
              <>
                <form onSubmit={handleCreateUser} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
                  <h2 className="text-base font-bold text-[#003580]">Create Staff CMS User (RBAC)</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={newUserForm.full_name}
                      onChange={(e) => setNewUserForm({ ...newUserForm, full_name: e.target.value })}
                      className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Staff Email"
                      value={newUserForm.email}
                      onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                      className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="password"
                      required
                      minLength={12}
                      placeholder="Strong Initial Password (12+ chars)"
                      value={newUserForm.password}
                      onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                      className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={newUserForm.role}
                      onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value as CmsUser['role'] })}
                      className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="super_admin">Super Administrator</option>
                      <option value="publisher">Publisher</option>
                      <option value="content_editor">Content Editor</option>
                      <option value="department_editor">Department Editor</option>
                    </select>
                  </div>
                  {newUserForm.role === 'department_editor' && (
                    <select
                      value={newUserForm.department_id}
                      onChange={(e) => setNewUserForm({ ...newUserForm, department_id: e.target.value })}
                      required
                      className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="">Assign Department...</option>
                      {(site?.departments || []).map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <button type="submit" className="rounded-md bg-[#003580] px-5 py-2.5 text-xs font-bold text-white">
                    Create Staff Account
                  </button>
                </form>

                <div className="rounded-lg bg-white border border-slate-200 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Staff Member</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Department</th>
                        <th className="px-4 py-3">MFA</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-3">
                            <p className="font-bold text-[#003580]">{u.full_name}</p>
                            <p className="text-slate-500">{u.email}</p>
                          </td>
                          <td className="px-4 py-3 uppercase font-semibold">{u.role.replace('_', ' ')}</td>
                          <td className="px-4 py-3">{u.department_name || 'All'}</td>
                          <td className="px-4 py-3">{u.totp_enabled ? 'Active' : 'Off'}</td>
                          <td className="px-4 py-3">{u.is_active ? 'Active' : 'Disabled'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-6">
                  <h2 className="text-base font-bold text-[#003580] mb-3">Security &amp; Content Audit Log</h2>
                  <div className="max-h-72 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="text-slate-500 uppercase border-b border-slate-200">
                        <tr>
                          <th className="py-2">Time</th>
                          <th className="py-2">Actor</th>
                          <th className="py-2">Action</th>
                          <th className="py-2">Entity</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {auditLogs.map((log) => (
                          <tr key={log.id}>
                            <td className="py-2 text-slate-500">{log.created_at}</td>
                            <td className="py-2">{log.user_email || 'anonymous'}</td>
                            <td className="py-2 font-mono font-semibold text-[#003580]">{log.action}</td>
                            <td className="py-2">
                              {log.entity_type} {log.entity_id ? `#${log.entity_id}` : ''}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
