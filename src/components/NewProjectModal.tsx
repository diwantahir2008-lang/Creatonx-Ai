import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  CreatorProject,
  Language,
  ProjectCategory,
  ProjectStatus,
} from '../types';
import { TranslationStrings } from '../lib/i18n';

const CATEGORIES: ProjectCategory[] = [
  'Video Edit',
  'Thumbnail',
  'Script',
  'Voiceover',
  'Captions',
  'Social Kit',
  'General',
];

const STATUSES: ProjectStatus[] = ['Draft', 'In Progress', 'Completed'];

export function NewProjectModal({
  open,
  initialProject,
  defaultLanguage,
  defaultPlatform,
  t,
  onClose,
  onSave,
}: {
  open: boolean;
  initialProject?: CreatorProject | null;
  defaultLanguage: Language;
  defaultPlatform: 'YouTube' | 'Instagram' | 'Both';
  t: TranslationStrings;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    category: ProjectCategory;
    platform: 'YouTube' | 'Instagram' | 'Both';
    status: ProjectStatus;
    language: Language;
    summary: string;
    content?: string;
  }) => void;
}) {
  const [title, setTitle] = useState(initialProject?.title ?? '');
  const [category, setCategory] = useState<ProjectCategory>(
    initialProject?.category ?? 'Video Edit'
  );
  const [platform, setPlatform] = useState<'YouTube' | 'Instagram' | 'Both'>(
    initialProject?.platform ?? defaultPlatform
  );
  const [status, setStatus] = useState<ProjectStatus>(
    initialProject?.status ?? 'Draft'
  );
  const [language, setLanguage] = useState<Language>(
    initialProject?.language ?? defaultLanguage
  );
  const [summary, setSummary] = useState(initialProject?.summary ?? '');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a project title.');
      return;
    }
    onSave({
      id: initialProject?.id,
      title: title.trim(),
      category,
      platform,
      status,
      language,
      summary: summary.trim(),
      content: initialProject?.content,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#0C1222] border border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80">
          <h2 id="project-modal-title" className="font-display text-base font-semibold text-white">
            {initialProject ? t.common.edit : t.common.newProject}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label={t.common.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Project title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="e.g., iPhone 16 Camera Review Reel"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              autoFocus
            />
            {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) =>
                  setPlatform(e.target.value as 'YouTube' | 'Instagram' | 'Both')
                }
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              >
                <option value="YouTube">YouTube</option>
                <option value="Instagram">Instagram</option>
                <option value="Both">Both</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {t.common.language}
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              >
                <option value="en">English</option>
                <option value="hi">Hindi (हिन्दी)</option>
                <option value="gu">Gujarati (ગુજરાતી)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Brief / notes
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Outline key angles, goals, or shoot notes…"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 rounded-lg border border-slate-700/80 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white rounded-lg studio-gradient-btn cursor-pointer"
            >
              {initialProject ? 'Save Changes' : t.common.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
