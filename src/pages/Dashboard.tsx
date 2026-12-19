import React from 'react';
import {
  ArrowRight,
  CalendarDays,
  Clapperboard,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Mic,
  Plus,
  Share2,
  Subtitles,
} from 'lucide-react';
import {
  ActivityEntry,
  CalendarItem,
  CreatorProject,
  Language,
  RouteId,
  UsageStats,
} from '../types';
import { LANGUAGE_OPTIONS, TranslationStrings } from '../lib/i18n';
import { EmptyState } from '../components/ui/Controls';

const HERO_IMAGE = '/src/assets/images/hero_creator_studio_1797659489980.jpg';

const STUDIO_CARDS: Array<{
  id: Exclude<RouteId, 'dashboard' | 'settings' | 'projects'>;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  { id: 'video-director', icon: Clapperboard, accent: 'text-violet-300' },
  { id: 'thumbnail-studio', icon: ImageIcon, accent: 'text-blue-300' },
  { id: 'script-writer', icon: FileText, accent: 'text-violet-300' },
  { id: 'voiceover-studio', icon: Mic, accent: 'text-sky-300' },
  { id: 'caption-studio', icon: Subtitles, accent: 'text-indigo-300' },
  { id: 'social-studio', icon: Share2, accent: 'text-blue-300' },
  { id: 'content-planner', icon: CalendarDays, accent: 'text-violet-300' },
];

export function Dashboard({
  creatorName,
  language,
  projects,
  calendarItems,
  activity,
  usage,
  t,
  onNavigate,
  onOpenNewProject,
}: {
  creatorName: string;
  language: Language;
  projects: CreatorProject[];
  calendarItems: CalendarItem[];
  activity: ActivityEntry[];
  usage: UsageStats;
  t: TranslationStrings;
  onNavigate: (route: RouteId) => void;
  onOpenNewProject: () => void;
}) {
  const totalRuns =
    usage.videoPlans +
    usage.scriptsGenerated +
    usage.thumbnailConcepts +
    usage.thumbnailImages +
    usage.voiceoversGenerated +
    usage.captionsGenerated +
    usage.socialKitsGenerated +
    usage.plannerRuns;

  const activeLangLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.nativeLabel || 'English';

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  const usageBreakdown = [
    { label: t.nav['video-director'], count: usage.videoPlans },
    { label: t.nav['script-writer'], count: usage.scriptsGenerated },
    { label: t.nav['thumbnail-studio'], count: usage.thumbnailConcepts + usage.thumbnailImages },
    { label: t.nav['voiceover-studio'], count: usage.voiceoversGenerated },
    { label: t.nav['caption-studio'], count: usage.captionsGenerated },
    { label: t.nav['social-studio'], count: usage.socialKitsGenerated },
  ];

  const maxUsage = Math.max(1, ...usageBreakdown.map((u) => u.count));

  return (
    <div className="space-y-8">
      {/* Welcome Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 min-h-[260px] flex items-end">
        <img
          src={HERO_IMAGE}
          alt="CREATORX AI production studio desk"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-85"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#05070D]/95 via-[#070B16]/85 to-[#070B16]/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#05070D]/80 via-transparent to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 sm:p-9 max-w-2xl">
          <p className="text-xs font-medium text-violet-300 mb-2">
            {creatorName ? `${creatorName} · ` : ''}CREATORX AI
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-[1.15] [text-wrap:balance]">
            {t.dashboard.welcomeHeading}
          </h1>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-xl">
            {t.dashboard.welcomeSub}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('video-director')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white rounded-lg studio-gradient-btn whitespace-nowrap cursor-pointer"
            >
              <span>{t.dashboard.startEditing}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenNewProject}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-200 rounded-lg border border-slate-700/90 bg-slate-950/60 hover:bg-slate-900 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.common.newProject}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Full-width 4-stat overview strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-800/70 rounded-xl overflow-hidden border border-slate-800/80">
        {[
          { label: t.dashboard.statProjects, value: projects.length },
          { label: t.dashboard.statGenerations, value: totalRuns },
          { label: t.dashboard.statCalendar, value: calendarItems.length },
          { label: t.dashboard.statLanguage, value: activeLangLabel, isText: true },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#0B1120] px-5 py-4">
            <p className="text-xs text-slate-400">{stat.label}</p>
            <p
              className={`mt-1 font-display font-bold text-white ${
                stat.isText ? 'text-xl' : 'text-2xl tabular-nums'
              }`}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="font-display text-sm font-semibold text-slate-200 mb-3">
          {t.dashboard.quickActionsTitle}
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {(
            [
              { id: 'video-director', label: t.nav['video-director'], icon: Clapperboard },
              { id: 'thumbnail-studio', label: t.nav['thumbnail-studio'], icon: ImageIcon },
              { id: 'script-writer', label: t.nav['script-writer'], icon: FileText },
              { id: 'voiceover-studio', label: t.nav['voiceover-studio'], icon: Mic },
              { id: 'caption-studio', label: t.nav['caption-studio'], icon: Subtitles },
              { id: 'social-studio', label: t.nav['social-studio'], icon: Share2 },
            ] as const
          ).map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => onNavigate(action.id)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-200 rounded-lg glass-panel glass-panel-hover whitespace-nowrap cursor-pointer"
              >
                <Icon className="w-3.5 h-3.5 text-violet-400" />
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* AI Creator Studios Grid */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            {t.dashboard.aiToolsTitle}
          </h2>
          <p className="text-xs text-slate-400 mt-1">{t.dashboard.aiToolsSub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {STUDIO_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.id)}
                className="group text-left p-5 rounded-xl glass-panel glass-panel-hover flex flex-col justify-between gap-5 cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-center">
                    <Icon className={`w-4 h-4 ${card.accent}`} />
                  </div>
                  <div>
                    <h3 className="font-display text-[15px] font-semibold text-white">
                      {t.nav[card.id]}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      {t.toolDescriptions[card.id]}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 group-hover:text-violet-300 transition-colors">
                  <span>{t.common.openTool}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Projects + Usage Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">
              {t.dashboard.recentProjectsTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-medium text-violet-300 hover:text-violet-200 transition-colors cursor-pointer"
            >
              {t.dashboard.browseProjects}
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <EmptyState
              icon={<FolderKanban className="w-5 h-5" />}
              title={t.dashboard.recentProjectsTitle}
              description={t.dashboard.recentProjectsEmpty}
              actionLabel={t.dashboard.recentProjectsEmptyCta}
              onAction={onOpenNewProject}
            />
          ) : (
            <div className="divide-y divide-slate-800/80 rounded-xl glass-panel overflow-hidden">
              {recentProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="w-full text-left px-5 py-4 hover:bg-slate-800/40 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {project.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      <span>{project.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{project.platform}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{project.status}</span>
                    </p>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 whitespace-nowrap shrink-0">
                    {new Date(project.updatedAt).toLocaleDateString()}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              {t.dashboard.usageTitle}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{t.dashboard.usageSubtitle}</p>
          </div>

          <div className="p-5 rounded-xl glass-panel space-y-4">
            <div className="space-y-3">
              {usageBreakdown.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">{item.label}</span>
                    <span className="font-mono tabular-nums text-slate-400">{item.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-300"
                      style={{ width: `${(item.count / maxUsage) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {activity.length > 0 && (
              <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
                <p className="text-xs font-medium text-slate-300">Recent activity</p>
                {activity.slice(0, 4).map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between gap-3 text-xs">
                    <p className="text-slate-400 truncate">
                      <span className="text-slate-200">{entry.action}</span> · {entry.target}
                    </p>
                    <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0">
                      {new Date(entry.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
