import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { DEFAULT_HOMEPAGE_CONTENT, mergeHomepageContent } from '../../lib/defaultHomepageContent';
import {
  isFirebaseConfigured,
  saveFirestoreHomepageContent,
  uploadCmsMediaFile,
} from '../../lib/firebaseCms';
import type { HomepageContent } from '../../types';

interface HomepageCmsEditorProps {
  initialContent?: Partial<HomepageContent> | null;
  initialSection?: EditorSection;
  onSaved: () => Promise<void>;
  notify: (type: 'ok' | 'err', text: string) => void;
}

export type EditorSection =
  | 'hero'
  | 'graduation'
  | 'about'
  | 'metrics'
  | 'pathways'
  | 'other';

function ImageField({
  label,
  value,
  fallbackSrc,
  onChange,
  onUpload,
  uploading,
  accept = '.png,.jpg,.jpeg,.webp',
}: {
  label: string;
  value: string;
  fallbackSrc?: string;
  onChange: (url: string) => void;
  onUpload: (file: File) => Promise<void>;
  uploading: boolean;
  accept?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [value]);

  const isImage = !accept.includes('.pdf') || /\.(png|jpe?g|webp|gif|svg)$/i.test(value);
  const previewUrl = imgFailed && fallbackSrc ? fallbackSrc : value;

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase text-slate-600">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        {isImage && previewUrl && (
          <img
            src={previewUrl}
            alt={label}
            onError={() => {
              if (!imgFailed && fallbackSrc) setImgFailed(true);
            }}
            className="h-16 w-24 rounded-md object-cover border border-slate-200 bg-slate-100 shrink-0 shadow-2xs"
          />
        )}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/saut/..."
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-xs font-mono"
        />
        <label className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#003580] px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-[#15345C] shrink-0">
          <Upload className="h-3.5 w-3.5 text-[#F5B400]" />
          {uploading ? 'Uploading...' : 'Upload'}
          <input
            type="file"
            accept={accept}
            disabled={uploading}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) await onUpload(file);
              e.target.value = '';
            }}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}

export function HomepageCmsEditor({
  initialContent,
  initialSection = 'hero',
  onSaved,
  notify,
}: HomepageCmsEditorProps) {
  const [draft, setDraft] = useState<HomepageContent>(() => mergeHomepageContent(initialContent));
  const [section, setSection] = useState<EditorSection>(initialSection);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    setDraft(mergeHomepageContent(initialContent));
  }, [initialContent]);

  const uploadMediaFile = async (file: File, altText: string, key: string): Promise<string | null> => {
    setUploadingKey(key);
    try {
      const url = await uploadCmsMediaFile(file, altText);
      notify('ok', `Uploaded ${file.name}. Remember to click "Save & Publish" to update the live site.`);
      return url;
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'File upload failed.');
      return null;
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([
        apiRequest('/api/v1/admin/settings/homepage_content', {
          method: 'PUT',
          body: JSON.stringify({ value: draft }),
        }).catch((err) => {
          if (!isFirebaseConfigured()) throw err;
        }),
        saveFirestoreHomepageContent(draft),
      ]);
      await onSaved();
      notify(
        'ok',
        isFirebaseConfigured()
          ? 'All homepage changes saved permanently to Firebase Cloud Firestore.'
          : 'All homepage changes saved and published to the live website.'
      );
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to save homepage content.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!window.confirm('Reset all homepage text and images in this editor back to defaults?')) return;
    setDraft(DEFAULT_HOMEPAGE_CONTENT);
    notify('ok', 'Editor reset to default content. Click "Save & Publish" to apply.');
  };

  const sectionTabs: Array<{ id: EditorSection; label: string }> = [
    { id: 'hero', label: '1. Hero Banner' },
    { id: 'graduation', label: '2. Graduation Gallery' },
    { id: 'about', label: '3. About & 4 Pillars' },
    { id: 'metrics', label: '4. Stats & Fee Banner' },
    { id: 'pathways', label: '5. Programmes & Pathways' },
    { id: 'other', label: '6. Director, Portals & News' },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header + Save Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg bg-white border border-slate-200 p-5 shadow-2xs">
        <div>
          <h1 className="text-2xl font-extrabold text-[#003580]">Homepage Dynamic CMS Editor</h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Update every heading, paragraph, button, stat, and picture on the live homepage — including the Graduation Ceremony photo slider.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3.5 py-2 text-xs font-bold text-[#003580] hover:bg-slate-50"
          >
            View Live <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-md bg-[#0052B4] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0066CC] disabled:opacity-60 shadow-xs cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Publishing...' : 'Save & Publish Homepage'}
          </button>
        </div>
      </div>

      {/* Section Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {sectionTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id)}
            className={`rounded-md px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
              section === t.id
                ? 'bg-[#003580] text-[#F5B400] shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ======================== SECTION 1: HERO BANNER ======================== */}
      {section === 'hero' && (
        <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-5">
          <h2 className="text-base font-bold text-[#003580] border-b border-slate-100 pb-3">
            Hero Section &amp; Admissions Inquiry Card
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Eyebrow Label</label>
              <input
                type="text"
                value={draft.hero.eyebrow}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, eyebrow: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Hero Image Alt Text</label>
              <input
                type="text"
                value={draft.hero.imageAlt}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, imageAlt: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Main Hero Headline</label>
            <input
              type="text"
              value={draft.hero.headline}
              onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, headline: e.target.value } })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Hero Description</label>
            <textarea
              rows={3}
              value={draft.hero.description}
              onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, description: e.target.value } })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <ImageField
            label="Hero Background Picture"
            value={draft.hero.imageUrl}
            onChange={(url) => setDraft({ ...draft, hero: { ...draft.hero, imageUrl: url } })}
            uploading={uploadingKey === 'hero'}
            onUpload={async (file) => {
              const url = await uploadMediaFile(file, draft.hero.imageAlt || 'Hero background', 'hero');
              if (url) setDraft((prev) => ({ ...prev, hero: { ...prev.hero, imageUrl: url } }));
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Primary Button Label</label>
              <input
                type="text"
                value={draft.hero.primaryCtaLabel}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, primaryCtaLabel: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Primary Button URL</label>
              <input
                type="text"
                value={draft.hero.primaryCtaUrl}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, primaryCtaUrl: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Secondary Button Label</label>
              <input
                type="text"
                value={draft.hero.secondaryCtaLabel}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, secondaryCtaLabel: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Secondary Button URL</label>
              <input
                type="text"
                value={draft.hero.secondaryCtaUrl}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, secondaryCtaUrl: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Highlight 1 Badge (Gold)</label>
              <input
                type="text"
                value={draft.hero.highlight1Badge || ''}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, highlight1Badge: e.target.value } })}
                placeholder="e.g. 10TH CONGREGATION"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Highlight 1 Details</label>
              <input
                type="text"
                value={draft.hero.highlight1Text || ''}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, highlight1Text: e.target.value } })}
                placeholder="e.g. Class of 2026 · Arusha Centre"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Highlight 2 Badge (Gold)</label>
              <input
                type="text"
                value={draft.hero.highlight2Badge || ''}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, highlight2Badge: e.target.value } })}
                placeholder="e.g. 2026/2027 INTAKE"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Highlight 2 Details</label>
              <input
                type="text"
                value={draft.hero.highlight2Text || ''}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, highlight2Text: e.target.value } })}
                placeholder="e.g. Cert · Diploma · Degree · Master's"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Time / Schedule Label</label>
              <input
                type="text"
                value={draft.hero.timeLabel || ''}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, timeLabel: e.target.value } })}
                placeholder="e.g. 8:00 AM"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Venue Pill Text</label>
              <input
                type="text"
                value={draft.hero.venueLabel || ''}
                onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, venueLabel: e.target.value } })}
                placeholder="e.g. NGARENARO CAMPUS, ARUSHA"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* ======================== SECTION 2: 10TH GRADUATION SLIDER ======================== */}
      {section === 'graduation' && (
        <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-[#003580]">
                Graduation Ceremony — Auto-Sliding Photo Showcase
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Update the ceremony edition (e.g. 10th, 11th), year, heading, description, and sliding graduation pictures anytime.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#003580] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.graduationShowcase.enabled !== false}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    graduationShowcase: { ...draft.graduationShowcase, enabled: e.target.checked },
                  })
                }
                className="accent-[#0052B4]"
              />
              Show Section on Homepage
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Pill Badge Text</label>
              <input
                type="text"
                value={draft.graduationShowcase.badge}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    graduationShowcase: { ...draft.graduationShowcase, badge: e.target.value },
                  })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Auto-Slide Speed (milliseconds, e.g. 4500 = 4.5s)
              </label>
              <input
                type="number"
                min={1500}
                max={15000}
                step={500}
                value={draft.graduationShowcase.autoPlayMs || 4500}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    graduationShowcase: {
                      ...draft.graduationShowcase,
                      autoPlayMs: Math.max(1500, Number(e.target.value) || 4500),
                    },
                  })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Section Headline</label>
            <input
              type="text"
              value={draft.graduationShowcase.heading}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  graduationShowcase: { ...draft.graduationShowcase, heading: e.target.value },
                })
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Description</label>
            <textarea
              rows={3}
              value={draft.graduationShowcase.description}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  graduationShowcase: { ...draft.graduationShowcase, description: e.target.value },
                })
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">CTA Button Label</label>
              <input
                type="text"
                value={draft.graduationShowcase.ctaLabel}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    graduationShowcase: { ...draft.graduationShowcase, ctaLabel: e.target.value },
                  })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                CTA Link URL (leave blank to open fullscreen gallery)
              </label>
              <input
                type="text"
                placeholder="/news (or leave blank)"
                value={draft.graduationShowcase.ctaUrl || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    graduationShowcase: { ...draft.graduationShowcase, ctaUrl: e.target.value },
                  })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          {/* Graduation Photos Manager — Visual Card Grid + One-Click Upload & Add */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#003580] flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-[#0052B4]" />
                  Sliding Graduation Pictures ({draft.graduationShowcase.photos.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload new graduation photos directly or replace any existing slide below.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-md bg-[#0052B4] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0066CC] cursor-pointer shadow-xs">
                  <Upload className="h-3.5 w-3.5 text-[#F5B400]" />
                  {uploadingKey === 'grad-new' ? 'Uploading...' : 'Upload & Add New Photo'}
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp"
                    disabled={uploadingKey === 'grad-new'}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const nextNum = draft.graduationShowcase.photos.length + 1;
                      const url = await uploadMediaFile(
                        file,
                        `${draft.graduationShowcase.heading || 'Graduation Ceremony'} — Photo ${nextNum}`,
                        'grad-new'
                      );
                      if (url) {
                        setDraft((prev) => ({
                          ...prev,
                          graduationShowcase: {
                            ...prev.graduationShowcase,
                            photos: [
                              ...prev.graduationShowcase.photos,
                              {
                                id: `grad-${Date.now()}`,
                                src: url,
                                alt: `${prev.graduationShowcase.heading || 'Graduation Ceremony'} — Photo ${nextNum}`,
                                caption: `${prev.graduationShowcase.heading || 'Graduation Ceremony'} — Moment ${nextNum}`,
                                tag: prev.graduationShowcase.badge || 'Graduation',
                              },
                            ],
                          },
                        }));
                      }
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const nextNum = draft.graduationShowcase.photos.length + 1;
                    setDraft({
                      ...draft,
                      graduationShowcase: {
                        ...draft.graduationShowcase,
                        photos: [
                          ...draft.graduationShowcase.photos,
                          {
                            id: `grad-${Date.now()}`,
                            src: '/images/saut/IMG_0325-scaled.jpg',
                            alt: `${draft.graduationShowcase.heading || 'Graduation Ceremony'} — Photo ${nextNum}`,
                            caption: `${draft.graduationShowcase.heading || 'Graduation Ceremony'} — Moment ${nextNum}`,
                            tag: draft.graduationShowcase.badge || 'Graduation',
                          },
                        ],
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#003580] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#15345C] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#F5B400]" /> Add by URL
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.graduationShowcase.photos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col"
                >
                  {/* Large Visual Photo Preview Header */}
                  <div className="relative h-48 bg-slate-200 overflow-hidden">
                    <img
                      src={photo.src}
                      onError={(e) => {
                        if (photo.fallbackSrc && e.currentTarget.src !== window.location.origin + photo.fallbackSrc) {
                          e.currentTarget.src = photo.fallbackSrc;
                        }
                      }}
                      alt={photo.alt}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-[#003580]/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#F5B400]">
                      Slide #{idx + 1}
                    </span>
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const list = [...draft.graduationShowcase.photos];
                          [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
                          setDraft({
                            ...draft,
                            graduationShowcase: { ...draft.graduationShowcase, photos: list },
                          });
                        }}
                        className="rounded-full bg-white/95 p-1.5 text-slate-700 disabled:opacity-35 hover:text-[#003580] shadow-xs cursor-pointer"
                        title="Move Earlier"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === draft.graduationShowcase.photos.length - 1}
                        onClick={() => {
                          const list = [...draft.graduationShowcase.photos];
                          [list[idx + 1], list[idx]] = [list[idx], list[idx + 1]];
                          setDraft({
                            ...draft,
                            graduationShowcase: { ...draft.graduationShowcase, photos: list },
                          });
                        }}
                        className="rounded-full bg-white/95 p-1.5 text-slate-700 disabled:opacity-35 hover:text-[#003580] shadow-xs cursor-pointer"
                        title="Move Later"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={draft.graduationShowcase.photos.length <= 1}
                        onClick={() => {
                          const list = draft.graduationShowcase.photos.filter((_, i) => i !== idx);
                          setDraft({
                            ...draft,
                            graduationShowcase: { ...draft.graduationShowcase, photos: list },
                          });
                        }}
                        className="rounded-full bg-white/95 p-1.5 text-red-700 disabled:opacity-35 hover:bg-red-50 shadow-xs cursor-pointer"
                        title="Remove Photo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <ImageField
                      label="Replace Photo or URL"
                      value={photo.src}
                      fallbackSrc={photo.fallbackSrc}
                      uploading={uploadingKey === `grad-${idx}`}
                      onChange={(url) => {
                        const list = [...draft.graduationShowcase.photos];
                        list[idx] = { ...list[idx], src: url };
                        setDraft({ ...draft, graduationShowcase: { ...draft.graduationShowcase, photos: list } });
                      }}
                      onUpload={async (file) => {
                        const url = await uploadMediaFile(file, photo.caption || '10th Graduation 2026', `grad-${idx}`);
                        if (url) {
                          setDraft((prev) => {
                            const list = [...prev.graduationShowcase.photos];
                            list[idx] = { ...list[idx], src: url, fallbackSrc: undefined };
                            return { ...prev, graduationShowcase: { ...prev.graduationShowcase, photos: list } };
                          });
                        }
                      }}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Tag</label>
                        <input
                          type="text"
                          value={photo.tag || ''}
                          onChange={(e) => {
                            const list = [...draft.graduationShowcase.photos];
                            list[idx] = { ...list[idx], tag: e.target.value };
                            setDraft({ ...draft, graduationShowcase: { ...draft.graduationShowcase, photos: list } });
                          }}
                          placeholder="Class of 2026"
                          className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Caption</label>
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) => {
                            const list = [...draft.graduationShowcase.photos];
                            list[idx] = { ...list[idx], caption: e.target.value, alt: e.target.value };
                            setDraft({ ...draft, graduationShowcase: { ...draft.graduationShowcase, photos: list } });
                          }}
                          className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================== SECTION 3: ABOUT & 4 PILLARS ======================== */}
      {section === 'about' && (
        <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-5">
          <h2 className="text-base font-bold text-[#003580] border-b border-slate-100 pb-3">
            About Split, Campus Photo &amp; 4 Institutional Pillars
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Eyebrow</label>
              <input
                type="text"
                value={draft.aboutSplit.eyebrow}
                onChange={(e) => setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, eyebrow: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Heading</label>
              <input
                type="text"
                value={draft.aboutSplit.heading}
                onChange={(e) => setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, heading: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Body Copy</label>
            <textarea
              rows={3}
              value={draft.aboutSplit.body}
              onChange={(e) => setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, body: e.target.value } })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <ImageField
            label="About Section Campus Photo"
            value={draft.aboutSplit.imageUrl}
            uploading={uploadingKey === 'about'}
            onChange={(url) => setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, imageUrl: url } })}
            onUpload={async (file) => {
              const url = await uploadMediaFile(file, draft.aboutSplit.imageAlt || 'About SAUT Arusha', 'about');
              if (url) setDraft((prev) => ({ ...prev, aboutSplit: { ...prev.aboutSplit, imageUrl: url } }));
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">CTA Label</label>
              <input
                type="text"
                value={draft.aboutSplit.ctaLabel}
                onChange={(e) => setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, ctaLabel: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">CTA URL</label>
              <input
                type="text"
                value={draft.aboutSplit.ctaUrl}
                onChange={(e) => setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, ctaUrl: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Floating Quote Box</label>
              <input
                type="text"
                value={draft.aboutSplit.quoteBox}
                onChange={(e) => setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, quoteBox: e.target.value } })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#003580]">
                Institutional Pillars ({draft.aboutSplit.pillars.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    aboutSplit: {
                      ...draft.aboutSplit,
                      pillars: [
                        ...draft.aboutSplit.pillars,
                        { eyebrow: 'New Pillar', title: 'Pillar Title', text: 'Describe this institutional strength.' },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-md bg-[#003580] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#15345C] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#F5B400]" /> Add Pillar
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.aboutSplit.pillars.map((pillar, idx) => (
                <div key={idx} className="rounded-md border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={pillar.eyebrow}
                      placeholder="Eyebrow"
                      onChange={(e) => {
                        const list = [...draft.aboutSplit.pillars];
                        list[idx] = { ...list[idx], eyebrow: e.target.value };
                        setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, pillars: list } });
                      }}
                      className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={pillar.title}
                      placeholder="Title"
                      onChange={(e) => {
                        const list = [...draft.aboutSplit.pillars];
                        list[idx] = { ...list[idx], title: e.target.value };
                        setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, pillars: list } });
                      }}
                      className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                    {draft.aboutSplit.pillars.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const list = draft.aboutSplit.pillars.filter((_, i) => i !== idx);
                          setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, pillars: list } });
                        }}
                        className="rounded border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                        title="Remove Pillar"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={pillar.text}
                    onChange={(e) => {
                      const list = [...draft.aboutSplit.pillars];
                      list[idx] = { ...list[idx], text: e.target.value };
                      setDraft({ ...draft, aboutSplit: { ...draft.aboutSplit, pillars: list } });
                    }}
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================== SECTION 4: STATS & FEE BANNER ======================== */}
      {section === 'metrics' && (
        <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-5">
          <h2 className="text-base font-bold text-[#003580] border-b border-slate-100 pb-3">
            Institutional Stats Banner &amp; Fee Structure PDF
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Banner Eyebrow</label>
              <input
                type="text"
                value={draft.metricsBanner.eyebrow}
                onChange={(e) =>
                  setDraft({ ...draft, metricsBanner: { ...draft.metricsBanner, eyebrow: e.target.value } })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Banner Heading</label>
              <input
                type="text"
                value={draft.metricsBanner.heading}
                onChange={(e) =>
                  setDraft({ ...draft, metricsBanner: { ...draft.metricsBanner, heading: e.target.value } })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {draft.metricsBanner.stats.map((st, idx) => (
              <div key={idx} className="rounded-md border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                <input
                  type="text"
                  value={st.value}
                  placeholder="Value (e.g. 2,000+)"
                  onChange={(e) => {
                    const list = [...draft.metricsBanner.stats];
                    list[idx] = { ...list[idx], value: e.target.value };
                    setDraft({ ...draft, metricsBanner: { ...draft.metricsBanner, stats: list } });
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-extrabold text-[#003580]"
                />
                <input
                  type="text"
                  value={st.label}
                  placeholder="Label"
                  onChange={(e) => {
                    const list = [...draft.metricsBanner.stats];
                    list[idx] = { ...list[idx], label: e.target.value };
                    setDraft({ ...draft, metricsBanner: { ...draft.metricsBanner, stats: list } });
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">PDF Button Title</label>
              <input
                type="text"
                value={draft.metricsBanner.pdfLabel}
                onChange={(e) =>
                  setDraft({ ...draft, metricsBanner: { ...draft.metricsBanner, pdfLabel: e.target.value } })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">PDF Button Subtitle</label>
              <input
                type="text"
                value={draft.metricsBanner.pdfSublabel}
                onChange={(e) =>
                  setDraft({ ...draft, metricsBanner: { ...draft.metricsBanner, pdfSublabel: e.target.value } })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <ImageField
            label="Fee Structure PDF URL"
            value={draft.metricsBanner.pdfUrl}
            accept=".pdf"
            uploading={uploadingKey === 'fees-pdf'}
            onChange={(url) => setDraft({ ...draft, metricsBanner: { ...draft.metricsBanner, pdfUrl: url } })}
            onUpload={async (file) => {
              const url = await uploadMediaFile(file, draft.metricsBanner.pdfLabel || 'Fee Structure PDF', 'fees-pdf');
              if (url) setDraft((prev) => ({ ...prev, metricsBanner: { ...prev.metricsBanner, pdfUrl: url } }));
            }}
          />
        </div>
      )}

      {/* ======================== SECTION 5: PROGRAMMES & PATHWAYS ======================== */}
      {section === 'pathways' && (
        <div className="space-y-6">
          <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-[#003580] border-b border-slate-100 pb-3">
              Academic Programmes Section Headings
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={draft.programmesSection.eyebrow}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      programmesSection: { ...draft.programmesSection, eyebrow: e.target.value },
                    })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Heading</label>
                <input
                  type="text"
                  value={draft.programmesSection.heading}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      programmesSection: { ...draft.programmesSection, heading: e.target.value },
                    })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Bottom Button Label</label>
                <input
                  type="text"
                  value={draft.programmesSection.ctaLabel}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      programmesSection: { ...draft.programmesSection, ctaLabel: e.target.value },
                    })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-5">
            <h2 className="text-base font-bold text-[#003580] border-b border-slate-100 pb-3">
              Academic Pathways Tabs &amp; Practical Industry Split
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Section Eyebrow</label>
                <input
                  type="text"
                  value={draft.pathways.eyebrow}
                  onChange={(e) => setDraft({ ...draft, pathways: { ...draft.pathways, eyebrow: e.target.value } })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Section Heading</label>
                <input
                  type="text"
                  value={draft.pathways.heading}
                  onChange={(e) => setDraft({ ...draft, pathways: { ...draft.pathways, heading: e.target.value } })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <h3 className="text-sm font-bold text-[#003580]">
                Pathway Tabs ({draft.pathways.tabs.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    pathways: {
                      ...draft.pathways,
                      tabs: [
                        ...draft.pathways.tabs,
                        {
                          id: `tab-${Date.now()}`,
                          tabLabel: 'New Pathway',
                          eyebrow: 'Academic Highlight',
                          title: 'New Pathway Heading',
                          body: 'Describe this academic pathway or opportunity for prospective students.',
                          ctaLabel: 'Learn More',
                          ctaUrl: '/academics',
                          imageUrl: '/images/saut/IMG_0325-scaled.jpg',
                          imageAlt: 'SAUT Arusha academic pathway',
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-md bg-[#003580] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#15345C] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#F5B400]" /> Add Pathway Tab
              </button>
            </div>

            {draft.pathways.tabs.map((tabItem, idx) => (
              <div key={tabItem.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold uppercase text-[#0052B4]">Pathway Tab #{idx + 1}</p>
                  {draft.pathways.tabs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const tabs = draft.pathways.tabs.filter((_, i) => i !== idx);
                        setDraft({ ...draft, pathways: { ...draft.pathways, tabs } });
                      }}
                      className="rounded border border-red-200 bg-white px-2 py-1 text-[11px] font-bold text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={tabItem.tabLabel}
                    placeholder="Tab Label"
                    onChange={(e) => {
                      const tabs = [...draft.pathways.tabs];
                      tabs[idx] = { ...tabs[idx], tabLabel: e.target.value };
                      setDraft({ ...draft, pathways: { ...draft.pathways, tabs } });
                    }}
                    className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={tabItem.eyebrow}
                    placeholder="Eyebrow"
                    onChange={(e) => {
                      const tabs = [...draft.pathways.tabs];
                      tabs[idx] = { ...tabs[idx], eyebrow: e.target.value };
                      setDraft({ ...draft, pathways: { ...draft.pathways, tabs } });
                    }}
                    className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
                <input
                  type="text"
                  value={tabItem.title}
                  placeholder="Tab Title"
                  onChange={(e) => {
                    const tabs = [...draft.pathways.tabs];
                    tabs[idx] = { ...tabs[idx], title: e.target.value };
                    setDraft({ ...draft, pathways: { ...draft.pathways, tabs } });
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                />
                <textarea
                  rows={2}
                  value={tabItem.body}
                  onChange={(e) => {
                    const tabs = [...draft.pathways.tabs];
                    tabs[idx] = { ...tabs[idx], body: e.target.value };
                    setDraft({ ...draft, pathways: { ...draft.pathways, tabs } });
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={tabItem.ctaLabel}
                    placeholder="CTA Label"
                    onChange={(e) => {
                      const tabs = [...draft.pathways.tabs];
                      tabs[idx] = { ...tabs[idx], ctaLabel: e.target.value };
                      setDraft({ ...draft, pathways: { ...draft.pathways, tabs } });
                    }}
                    className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={tabItem.ctaUrl}
                    placeholder="CTA URL"
                    onChange={(e) => {
                      const tabs = [...draft.pathways.tabs];
                      tabs[idx] = { ...tabs[idx], ctaUrl: e.target.value };
                      setDraft({ ...draft, pathways: { ...draft.pathways, tabs } });
                    }}
                    className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                  />
                </div>
                <ImageField
                  label="Tab Photo"
                  value={tabItem.imageUrl}
                  uploading={uploadingKey === `pathway-${idx}`}
                  onChange={(url) => {
                    const tabs = [...draft.pathways.tabs];
                    tabs[idx] = { ...tabs[idx], imageUrl: url };
                    setDraft({ ...draft, pathways: { ...draft.pathways, tabs } });
                  }}
                  onUpload={async (file) => {
                    const url = await uploadMediaFile(file, tabItem.title, `pathway-${idx}`);
                    if (url) {
                      setDraft((prev) => {
                        const tabs = [...prev.pathways.tabs];
                        tabs[idx] = { ...tabs[idx], imageUrl: url };
                        return { ...prev, pathways: { ...prev.pathways, tabs } };
                      });
                    }
                  }}
                />
              </div>
            ))}

            {/* Industry Split */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <p className="text-xs font-extrabold uppercase text-[#003580]">Practical Industry Exposure Feature</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={draft.pathways.industrySplit.eyebrow}
                  placeholder="Eyebrow"
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      pathways: {
                        ...draft.pathways,
                        industrySplit: { ...draft.pathways.industrySplit, eyebrow: e.target.value },
                      },
                    })
                  }
                  className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={draft.pathways.industrySplit.title}
                  placeholder="Title"
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      pathways: {
                        ...draft.pathways,
                        industrySplit: { ...draft.pathways.industrySplit, title: e.target.value },
                      },
                    })
                  }
                  className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                />
              </div>
              <textarea
                rows={2}
                value={draft.pathways.industrySplit.body}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    pathways: {
                      ...draft.pathways,
                      industrySplit: { ...draft.pathways.industrySplit, body: e.target.value },
                    },
                  })
                }
                className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
              />
              <ImageField
                label="Industry Exposure Photo"
                value={draft.pathways.industrySplit.imageUrl}
                uploading={uploadingKey === 'industry'}
                onChange={(url) =>
                  setDraft({
                    ...draft,
                    pathways: {
                      ...draft.pathways,
                      industrySplit: { ...draft.pathways.industrySplit, imageUrl: url },
                    },
                  })
                }
                onUpload={async (file) => {
                  const url = await uploadMediaFile(file, draft.pathways.industrySplit.title, 'industry');
                  if (url) {
                    setDraft((prev) => ({
                      ...prev,
                      pathways: {
                        ...prev.pathways,
                        industrySplit: { ...prev.pathways.industrySplit, imageUrl: url },
                      },
                    }));
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ======================== SECTION 6: DIRECTOR, PORTALS, DEPTS & NEWS ======================== */}
      {section === 'other' && (
        <div className="space-y-6">
          {/* Director Quote Section */}
          <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-[#003580] border-b border-slate-100 pb-3">
              Centre Director Quote Section
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={draft.directorSection.eyebrow}
                  onChange={(e) =>
                    setDraft({ ...draft, directorSection: { ...draft.directorSection, eyebrow: e.target.value } })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Heading</label>
                <input
                  type="text"
                  value={draft.directorSection.heading}
                  onChange={(e) =>
                    setDraft({ ...draft, directorSection: { ...draft.directorSection, heading: e.target.value } })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Homepage Quote Text</label>
              <textarea
                rows={3}
                value={draft.directorSection.quoteOverride}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    directorSection: { ...draft.directorSection, quoteOverride: e.target.value },
                  })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">PDF Link Label</label>
                <input
                  type="text"
                  value={draft.directorSection.pdfLabel}
                  onChange={(e) =>
                    setDraft({ ...draft, directorSection: { ...draft.directorSection, pdfLabel: e.target.value } })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">PDF URL</label>
                <input
                  type="text"
                  value={draft.directorSection.pdfUrl}
                  onChange={(e) =>
                    setDraft({ ...draft, directorSection: { ...draft.directorSection, pdfUrl: e.target.value } })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
          </div>

          {/* Digital Services Gateway */}
          <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-[#003580] border-b border-slate-100 pb-3">
              Digital Services Gateway Section
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={draft.portalsSection.eyebrow}
                  onChange={(e) =>
                    setDraft({ ...draft, portalsSection: { ...draft.portalsSection, eyebrow: e.target.value } })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Heading</label>
                <input
                  type="text"
                  value={draft.portalsSection.heading}
                  onChange={(e) =>
                    setDraft({ ...draft, portalsSection: { ...draft.portalsSection, heading: e.target.value } })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Description</label>
              <textarea
                rows={2}
                value={draft.portalsSection.body}
                onChange={(e) =>
                  setDraft({ ...draft, portalsSection: { ...draft.portalsSection, body: e.target.value } })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <ImageField
              label="Portals Section Photo"
              value={draft.portalsSection.imageUrl}
              uploading={uploadingKey === 'portals'}
              onChange={(url) =>
                setDraft({ ...draft, portalsSection: { ...draft.portalsSection, imageUrl: url } })
              }
              onUpload={async (file) => {
                const url = await uploadMediaFile(file, draft.portalsSection.heading, 'portals');
                if (url) setDraft((prev) => ({ ...prev, portalsSection: { ...prev.portalsSection, imageUrl: url } }));
              }}
            />
          </div>

          {/* Departments & News Headings */}
          <div className="rounded-lg bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-[#003580] border-b border-slate-100 pb-3">
              Departments &amp; News Section Headings
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Departments Eyebrow</label>
                <input
                  type="text"
                  value={draft.departmentsSection.eyebrow}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      departmentsSection: { ...draft.departmentsSection, eyebrow: e.target.value },
                    })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Departments Heading</label>
                <input
                  type="text"
                  value={draft.departmentsSection.heading}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      departmentsSection: { ...draft.departmentsSection, heading: e.target.value },
                    })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">News Section Heading</label>
                <input
                  type="text"
                  value={draft.newsSection.heading}
                  onChange={(e) =>
                    setDraft({ ...draft, newsSection: { ...draft.newsSection, heading: e.target.value } })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">News Button Label</label>
                <input
                  type="text"
                  value={draft.newsSection.ctaLabel}
                  onChange={(e) =>
                    setDraft({ ...draft, newsSection: { ...draft.newsSection, ctaLabel: e.target.value } })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">News Section Subtitle</label>
              <input
                type="text"
                value={draft.newsSection.subtitle}
                onChange={(e) =>
                  setDraft({ ...draft, newsSection: { ...draft.newsSection, subtitle: e.target.value } })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
