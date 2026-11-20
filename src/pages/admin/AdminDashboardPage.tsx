import React, { useEffect, useState } from 'react';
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
} from 'lucide-react';
import { apiRequest, formatDate, setCsrfToken } from '../../lib/api';
import { useSite } from '../../context/SiteContext';
import { AdminAuthView } from './AdminAuthView';
import type {
  CmsUser,
  LeadershipProfile,
  NewsArticle,
  Programme,
  Publication,
  UniversityEvent,
} from '../../types';

type TabId =
  | 'dashboard'
  | 'news'
  | 'programmes'
  | 'events'
  | 'leadership'
  | 'publications'
  | 'media'
  | 'submissions'
  | 'settings'
  | 'users';

interface DashboardData {
  stats: {
    publishedNews: number;
    draftNews: number;
    programmesCount: number;
    upcomingEvents: number;
    unreadSubmissions: number;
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
  recentSubmissions: Array<{
    id: number;
    full_name: string;
    email: string;
    subject: string;
    department: string;
    status: string;
    created_at: string;
  }>;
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

interface ContactSubmission {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  department: string;
  message: string;
  status: 'new' | 'read' | 'responded' | 'archived';
  created_at: string;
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
  const [publications, setPublications] = useState<Publication[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [users, setUsers] = useState<CmsUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [settingsDraft, setSettingsDraft] = useState<Record<string, unknown>>({});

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
        setDashboard(res);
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
      } else if (currentTab === 'publications') {
        const res = await apiRequest<{ publications: Publication[] }>('/api/v1/admin/publications');
        setPublications(res.publications);
      } else if (currentTab === 'media') {
        const res = await apiRequest<{ media: MediaAsset[] }>('/api/v1/admin/media');
        setMedia(res.media);
      } else if (currentTab === 'submissions' && ['super_admin', 'publisher'].includes(currentUser.role)) {
        const res = await apiRequest<{ submissions: ContactSubmission[] }>('/api/v1/admin/submissions');
        setSubmissions(res.submissions);
      } else if (currentTab === 'settings' && currentUser.role === 'super_admin') {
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

  // ---- Handlers ----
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
      await apiRequest('/api/v1/admin/settings/institution', {
        method: 'PUT',
        body: JSON.stringify({ value: settingsDraft.institution }),
      });
      await refreshSite();
      notify('ok', 'Institutional settings saved and published.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const navButtons: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; visible: boolean }> = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, visible: true },
    { id: 'news', label: 'News & Articles', icon: Newspaper, visible: true },
    { id: 'programmes', label: 'Programmes', icon: GraduationCap, visible: true },
    { id: 'events', label: 'Events', icon: Calendar, visible: true },
    { id: 'publications', label: 'Publications', icon: BookOpen, visible: true },
    { id: 'leadership', label: 'Leadership', icon: Users, visible: canPublish },
    { id: 'media', label: 'Media Library', icon: ImageIcon, visible: true },
    { id: 'submissions', label: 'Inquiries Inbox', icon: Inbox, visible: canPublish },
    { id: 'settings', label: 'Site Settings', icon: Settings, visible: isSuperAdmin },
    { id: 'users', label: 'Users, MFA & Audit', icon: Shield, visible: true },
  ];

  const instDraft = (settingsDraft.institution || {}) as Record<string, unknown>;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#071426] text-slate-200 flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8C55A]">SAUT Arusha CMS</p>
            <p className="text-sm font-extrabold text-white mt-0.5 truncate">{user.full_name}</p>
            <span className="inline-block mt-1 rounded bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-slate-300">
              {user.role.replace('_', ' ')}
            </span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-x-auto lg:overflow-x-visible flex lg:flex-col gap-1">
          {navButtons
            .filter((b) => b.visible)
            .map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setTab(btn.id)}
                className={`flex items-center gap-2.5 rounded-md px-3 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  tab === btn.id ? 'bg-[#C89B1E] text-[#071426]' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <btn.icon className="h-4 w-4 shrink-0" />
                {btn.label}
              </button>
            ))}
        </nav>

        <div className="p-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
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
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
        {toast && (
          <div
            role="status"
            className={`mb-5 flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium shadow-xs ${
              toast.type === 'ok'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                : 'bg-red-50 border border-red-200 text-red-900'
            }`}
          >
            {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            <span>{toast.text}</span>
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {tab === 'dashboard' && dashboard && (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1F3A]">CMS Overview Dashboard</h1>
              <p className="text-sm text-slate-600 mt-1">Real-time institutional metrics backed directly by the SAUT Arusha database.</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Published News', val: dashboard.stats.publishedNews },
                { label: 'Draft / Scheduled', val: dashboard.stats.draftNews },
                { label: 'Programmes', val: dashboard.stats.programmesCount },
                { label: 'Upcoming Events', val: dashboard.stats.upcomingEvents },
                { label: 'New Inquiries', val: dashboard.stats.unreadSubmissions },
                { label: 'Subscribers', val: dashboard.stats.subscribersCount },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg bg-white border border-slate-200 p-4 shadow-2xs">
                  <p className="text-xs font-semibold text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-2xl font-extrabold text-[#0B1F3A]">{stat.val}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-lg bg-white border border-slate-200 p-6">
                <h2 className="text-base font-bold text-[#0B1F3A] mb-4">Recent Content &amp; Security Activity</h2>
                <ul className="divide-y divide-slate-100 text-xs">
                  {dashboard.recentActivity.map((a) => (
                    <li key={a.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-[#0B1F3A]">{a.action}</span>{' '}
                        <span className="text-slate-500">({a.entity_type})</span>
                        <p className="text-slate-500">{a.user_email || 'system'}</p>
                      </div>
                      <span className="text-slate-400 shrink-0">{a.created_at}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg bg-white border border-slate-200 p-6">
                <h2 className="text-base font-bold text-[#0B1F3A] mb-4">Recent Contact Submissions</h2>
                {dashboard.recentSubmissions.length === 0 ? (
                  <p className="text-xs text-slate-500">No submissions recorded yet (or restricted to Publishers &amp; Super Admins).</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-xs">
                    {dashboard.recentSubmissions.map((s) => (
                      <li key={s.id} className="py-2.5">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-[#0B1F3A]">{s.subject}</p>
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold uppercase text-[10px]">{s.status}</span>
                        </div>
                        <p className="text-slate-500 mt-0.5">
                          {s.full_name} ({s.email}) · {s.department}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NEWS MANAGER */}
        {tab === 'news' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-extrabold text-[#0B1F3A]">News &amp; Announcements Manager</h1>

            <form onSubmit={handleSaveNews} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#0B1F3A]">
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="SEO Title (Optional)"
                  value={newsForm.seo_title}
                  onChange={(e) => setNewsForm({ ...newsForm, seo_title: e.target.value })}
                  className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="SEO Meta Description (Optional)"
                  value={newsForm.seo_description}
                  onChange={(e) => setNewsForm({ ...newsForm, seo_description: e.target.value })}
                  className="rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0B1F3A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#15345C]"
                >
                  <Plus className="h-4 w-4 text-[#E8C55A]" />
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
                      <td className="px-4 py-3 font-bold text-[#0B1F3A]">{a.title}</td>
                      <td className="px-4 py-3">{a.category}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded px-2 py-0.5 font-bold uppercase text-[10px] ${
                          a.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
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
                          className="inline-flex items-center gap-1 text-[#0B1F3A] hover:underline font-semibold"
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

        {/* TAB 3: PROGRAMMES */}
        {tab === 'programmes' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Academic Programmes ({programmes.length})</h1>
            <div className="rounded-lg bg-white border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Programme</th>
                    <th className="px-4 py-3">Level</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Yr 1 Total (TSh)</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {programmes.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-mono font-bold">{p.code}</td>
                      <td className="px-4 py-3 font-bold text-[#0B1F3A]">{p.title}</td>
                      <td className="px-4 py-3 capitalize">{p.level}</td>
                      <td className="px-4 py-3">{p.duration}</td>
                      <td className="px-4 py-3">{p.total_fee_tsh?.toLocaleString('en-US') || '—'}</td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-emerald-100 text-emerald-800 px-2 py-0.5 font-bold uppercase text-[10px]">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: EVENTS */}
        {tab === 'events' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#0B1F3A]">University Events Manager</h1>
            <form onSubmit={handleCreateEvent} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#0B1F3A]">Add Institutional Event</h2>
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
              <button type="submit" className="rounded-md bg-[#0B1F3A] px-5 py-2.5 text-xs font-bold text-white">
                Save Event
              </button>
            </form>

            <div className="space-y-3">
              {events.map((ev) => (
                <div key={ev.id} className="rounded-lg bg-white border border-slate-200 p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-[#0B1F3A]">{ev.title}</p>
                    <p className="text-xs text-slate-500">{formatDate(ev.start_date)} · {ev.location} · {ev.status}</p>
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

        {/* TAB 5: PUBLICATIONS */}
        {tab === 'publications' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Research &amp; Publications Manager</h1>
            <form onSubmit={handleCreatePublication} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#0B1F3A]">Add Verified Academic Publication</h2>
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
              <button type="submit" className="rounded-md bg-[#0B1F3A] px-5 py-2.5 text-xs font-bold text-white">
                Publish Record
              </button>
            </form>

            <div className="space-y-3">
              {publications.map((pub) => (
                <div key={pub.id} className="rounded-lg bg-white border border-slate-200 p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-[#0B1F3A]">{pub.title}</p>
                    <p className="text-xs text-slate-500">{pub.authors} ({pub.year}) · {pub.publication_type}</p>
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

        {/* TAB 6: LEADERSHIP */}
        {tab === 'leadership' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Leadership &amp; Director Profile</h1>
            {leaders.map((l) => (
              <div key={l.id} className="rounded-lg bg-white border border-slate-200 p-6 flex flex-col sm:flex-row gap-5">
                {l.portrait_url && (
                  <img src={l.portrait_url} alt={l.full_name} className="h-28 w-24 rounded object-cover shrink-0" />
                )}
                <div className="space-y-1">
                  <h2 className="font-bold text-base text-[#0B1F3A]">{l.full_name}</h2>
                  <p className="text-xs font-bold text-[#A61B22]">{l.designation}</p>
                  {l.qualifications && <p className="text-xs text-slate-500">{l.qualifications}</p>}
                  <p className="text-xs text-slate-600 mt-2">{l.welcome_message || l.bio}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 7: MEDIA LIBRARY */}
        {tab === 'media' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Media Library &amp; Secure Uploads</h1>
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
                <label className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0B1F3A] px-5 py-2.5 text-xs font-bold text-white cursor-pointer hover:bg-[#15345C]">
                  <Upload className="h-4 w-4 text-[#E8C55A]" />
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
                    <div className="h-36 bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">PDF Document</div>
                  )}
                  <div className="p-3.5 text-xs space-y-1">
                    <p className="font-bold text-[#0B1F3A] truncate">{m.original_name}</p>
                    <p className="font-mono text-[11px] text-slate-500 truncate">{m.url}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: SUBMISSIONS */}
        {tab === 'submissions' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Contact Form Submissions</h1>
            <div className="space-y-4">
              {submissions.length === 0 ? (
                <p className="text-sm text-slate-500">No visitor inquiries received yet.</p>
              ) : (
                submissions.map((s) => (
                  <div key={s.id} className="rounded-lg bg-white border border-slate-200 p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-[#0B1F3A]">{s.subject}</p>
                        <p className="text-xs text-slate-500">
                          {s.full_name} · {s.email} {s.phone ? `· ${s.phone}` : ''} · {s.department}
                        </p>
                      </div>
                      <select
                        value={s.status}
                        onChange={async (e) => {
                          await apiRequest(`/api/v1/admin/submissions/${s.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: e.target.value }),
                          });
                          loadTabData('submissions', user);
                        }}
                        className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="new">New</option>
                        <option value="read">Read</option>
                        <option value="responded">Responded</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded">{s.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 9: SETTINGS (SUPER ADMIN) */}
        {tab === 'settings' && isSuperAdmin && (
          <div className="space-y-6 max-w-3xl">
            <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Institutional Site Settings</h1>
            <form onSubmit={handleSaveInstitutionSettings} className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Academic Year Label</label>
                <input
                  type="text"
                  value={String(instDraft.academicYear || '')}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      institution: { ...instDraft, academicYear: e.target.value },
                    })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Physical Address</label>
                <input
                  type="text"
                  value={String(instDraft.physicalAddress || '')}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      institution: { ...instDraft, physicalAddress: e.target.value },
                    })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">General Contact Email</label>
                <input
                  type="email"
                  value={String(instDraft.emailGeneral || '')}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      institution: { ...instDraft, emailGeneral: e.target.value },
                    })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="rounded-md bg-[#0B1F3A] px-5 py-2.5 text-xs font-bold text-white">
                Save Institutional Configuration
              </button>
            </form>
          </div>
        )}

        {/* TAB 10: USERS, MFA & AUDIT */}
        {tab === 'users' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-extrabold text-[#0B1F3A]">Security, MFA &amp; Role Management</h1>

            {/* Personal TOTP MFA Box */}
            <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-3">
              <h2 className="text-base font-bold text-[#0B1F3A]">Multi-Factor Authentication (TOTP)</h2>
              <p className="text-xs text-slate-600">
                Status: <strong className={user.totp_enabled ? 'text-emerald-700' : 'text-amber-700'}>{user.totp_enabled ? 'Enabled' : 'Not Enabled'}</strong>
              </p>
              {!user.totp_enabled ? (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await apiRequest<{ secret: string; otpauthUri: string }>('/api/v1/auth/mfa/setup', { method: 'POST' });
                      setMfaSetup(res);
                    }}
                    className="rounded-md bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white"
                  >
                    Generate Authenticator Secret
                  </button>
                  {mfaSetup && (
                    <div className="mt-3 p-4 rounded bg-slate-50 border border-slate-200 space-y-3 text-xs">
                      <p>Add this secret key to Google Authenticator / Authy: <code className="font-mono font-bold text-[#0B1F3A]">{mfaSetup.secret}</code></p>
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
                              await apiRequest('/api/v1/auth/mfa/enable', { method: 'POST', body: JSON.stringify({ code: mfaCode }) });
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
                  <h2 className="text-base font-bold text-[#0B1F3A]">Create Staff CMS User (RBAC)</h2>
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
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  )}
                  <button type="submit" className="rounded-md bg-[#0B1F3A] px-5 py-2.5 text-xs font-bold text-white">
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
                            <p className="font-bold text-[#0B1F3A]">{u.full_name}</p>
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
                  <h2 className="text-base font-bold text-[#0B1F3A] mb-3">Security &amp; Content Audit Log</h2>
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
                            <td className="py-2 font-mono font-semibold text-[#0B1F3A]">{log.action}</td>
                            <td className="py-2">{log.entity_type} {log.entity_id ? `#${log.entity_id}` : ''}</td>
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
