import React, { useMemo, useState } from 'react';
import {
  Download,
  Edit3,
  FolderKanban,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ActivityEntry,
  CreatorProject,
  ProjectCategory,
} from '../types';
import { TranslationStrings } from '../lib/i18n';
import { triggerFileDownload } from '../lib/api';
import { CopyButton, EmptyState, StudioHeader } from '../components/ui/Controls';

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Video Edit',
  'Thumbnail',
  'Script',
  'Voiceover',
  'Captions',
  'Social Kit',
  'General',
];

export function ProjectsPage({
  projects,
  activity,
  t,
  onOpenNewProject,
  onEditProject,
  onDeleteProject,
}: {
  projects: CreatorProject[];
  activity: ActivityEntry[];
  t: TranslationStrings;
  onOpenNewProject: () => void;
  onEditProject: (project: CreatorProject) => void;
  onDeleteProject: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ProjectCategory>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<CreatorProject | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...projects]
      .filter((p) => (category === 'All' ? true : p.category === category))
      .filter((p) => {
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [projects, category, search]);

  return (
    <div className="space-y-6">
      <StudioHeader
        title={t.nav.projects}
        subtitle={t.toolDescriptions.projects}
        actions={
          <button
            type="button"
            onClick={onOpenNewProject}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-lg studio-gradient-btn cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.common.newProject}</span>
          </button>
        }
      />

      {/* Search & Category Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved projects…"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'border-violet-500/60 bg-violet-600/20 text-white'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat === 'All' ? t.common.all : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<FolderKanban className="w-5 h-5" />}
              title={projects.length === 0 ? 'No projects saved yet' : 'No matching projects'}
              description={
                projects.length === 0
                  ? 'Create a project manually or save output from Video Director, Script Writer, Thumbnail Studio, Voiceover, Caption, or Social Studio.'
                  : 'Try clearing your search or picking another category.'
              }
              actionLabel={projects.length === 0 ? t.common.newProject : undefined}
              onAction={projects.length === 0 ? onOpenNewProject : undefined}
            />
          ) : (
            <div className="divide-y divide-slate-800/80 rounded-2xl glass-panel overflow-hidden">
              {filtered.map((project) => (
                <div
                  key={project.id}
                  className="p-4 sm:p-5 hover:bg-slate-800/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-white truncate">
                      {project.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {project.category} · {project.platform} · {project.status} ·{' '}
                      {project.language.toUpperCase()}
                    </p>
                    {project.summary && (
                      <p className="mt-1.5 text-xs text-slate-400 line-clamp-1">
                        {project.summary}
                      </p>
                    )}
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden md:inline font-mono text-[11px] tabular-nums text-slate-500 mr-2">
                      {new Date(project.updatedAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onEditProject(project)}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                      aria-label="Edit project"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {confirmDeleteId === project.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteProject(project.id);
                            setConfirmDeleteId(null);
                            if (selectedProject?.id === project.id) {
                              setSelectedProject(null);
                            }
                          }}
                          className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
                        >
                          {t.common.delete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-[11px] text-slate-400 hover:text-white cursor-pointer"
                        >
                          {t.common.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(project.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                        aria-label="Delete project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity Column */}
        <div className="xl:col-span-4 p-5 rounded-2xl glass-panel space-y-3">
          <h2 className="text-xs font-semibold text-slate-200">Recent activity</h2>
          {activity.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Actions you take across studios appear here.
            </p>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {activity.slice(0, 12).map((entry) => (
                <div key={entry.id} className="py-2.5 space-y-0.5">
                  <p className="text-xs text-slate-200">
                    <span className="font-medium">{entry.action}</span> · {entry.tool}
                  </p>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="truncate">{entry.target}</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {new Date(entry.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Project Detail Drawer/Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl max-h-[82vh] flex flex-col rounded-2xl bg-[#0C1222] border border-slate-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-800/80">
              <div className="min-w-0">
                <p className="text-xs text-violet-300">
                  {selectedProject.category} · {selectedProject.platform} ·{' '}
                  {selectedProject.status}
                </p>
                <h3 className="font-display text-base font-semibold text-white mt-0.5 truncate">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {selectedProject.summary && (
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedProject.summary}
                </p>
              )}
              {selectedProject.content ? (
                <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
                  {selectedProject.content}
                </pre>
              ) : (
                <p className="text-xs text-slate-500">
                  No full script or output text saved for this project yet.
                </p>
              )}
            </div>
            <div className="px-6 py-3.5 border-t border-slate-800/80 flex items-center justify-end gap-2">
              {selectedProject.content && (
                <>
                  <CopyButton
                    text={selectedProject.content}
                    label={t.common.copy}
                    copiedLabel={t.common.copied}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      triggerFileDownload(
                        `${selectedProject.title.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase()}.txt`,
                        selectedProject.content || ''
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.common.export}</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  const p = selectedProject;
                  setSelectedProject(null);
                  onEditProject(p);
                }}
                className="px-3.5 py-1.5 text-xs font-semibold text-white rounded-lg studio-gradient-btn cursor-pointer"
              >
                {t.common.edit}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
