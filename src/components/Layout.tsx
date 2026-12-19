import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Clapperboard,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  Mic,
  Plus,
  Search,
  Settings,
  Share2,
  Subtitles,
  X,
} from 'lucide-react';
import { Language, RouteId } from '../types';
import { LANGUAGE_OPTIONS, TranslationStrings } from '../lib/i18n';
import { BrandMark } from './ui/Controls';

export const NAV_ITEMS: Array<{
  id: RouteId;
  group: 'workspace' | 'studios' | 'manage';
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', group: 'workspace', icon: LayoutDashboard },
  { id: 'video-director', group: 'studios', icon: Clapperboard },
  { id: 'thumbnail-studio', group: 'studios', icon: ImageIcon },
  { id: 'script-writer', group: 'studios', icon: FileText },
  { id: 'voiceover-studio', group: 'studios', icon: Mic },
  { id: 'caption-studio', group: 'studios', icon: Subtitles },
  { id: 'social-studio', group: 'studios', icon: Share2 },
  { id: 'content-planner', group: 'manage', icon: CalendarDays },
  { id: 'projects', group: 'manage', icon: FolderKanban },
  { id: 'settings', group: 'manage', icon: Settings },
];

const MOBILE_PRIMARY_IDS: RouteId[] = [
  'dashboard',
  'video-director',
  'thumbnail-studio',
  'script-writer',
  'projects',
];

export function Layout({
  activeRoute,
  language,
  t,
  onNavigate,
  onLanguageChange,
  onOpenNewProject,
  children,
}: {
  activeRoute: RouteId;
  language: Language;
  t: TranslationStrings;
  onNavigate: (route: RouteId) => void;
  onLanguageChange: (lang: Language) => void;
  onOpenNewProject: () => void;
  children: React.ReactNode;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredSearchItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NAV_ITEMS.filter((item) => {
      if (!q) return true;
      const label = t.nav[item.id].toLowerCase();
      const desc =
        item.id !== 'dashboard' && item.id !== 'settings'
          ? t.toolDescriptions[item.id].toLowerCase()
          : '';
      return label.includes(q) || desc.includes(q) || item.id.includes(q);
    });
  }, [searchQuery, t]);

  const handleNav = (id: RouteId) => {
    onNavigate(id);
    setMobileDrawerOpen(false);
    setSearchOpen(false);
  };

  const renderSidebarGroup = (groupKey: 'workspace' | 'studios' | 'manage', title: string) => (
    <div key={groupKey} className="space-y-1">
      <p className="px-3 mb-1.5 text-[11px] font-medium text-slate-500">
        {title}
      </p>
      {NAV_ITEMS.filter((i) => i.group === groupKey).map((item) => {
        const Icon = item.icon;
        const active = activeRoute === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNav(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              active
                ? 'bg-gradient-to-r from-violet-600/20 to-blue-600/15 text-white border border-violet-500/30'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
            }`}
          >
            <Icon
              className={`w-4 h-4 shrink-0 ${active ? 'text-violet-300' : 'text-slate-500'}`}
            />
            <span className="truncate">{t.nav[item.id]}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#05070D] ambient-backdrop text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[248px] lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 bg-[#080C17]/95 border-r border-slate-800/80 z-30">
        <div className="h-16 px-5 flex items-center border-b border-slate-800/70">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="focus:outline-none cursor-pointer"
          >
            <BrandMark />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Main navigation">
          {renderSidebarGroup('workspace', t.groups.workspace)}
          {renderSidebarGroup('studios', t.groups.studios)}
          {renderSidebarGroup('manage', t.groups.manage)}
        </nav>

        <div className="p-4 border-t border-slate-800/70">
          <p className="text-[11px] leading-relaxed text-slate-500">
            {t.dashboard.localStorageNote}
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] h-full bg-[#080C17] border-r border-slate-800 flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/70">
              <BrandMark />
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label={t.common.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
              {renderSidebarGroup('workspace', t.groups.workspace)}
              {renderSidebarGroup('studios', t.groups.studios)}
              {renderSidebarGroup('manage', t.groups.manage)}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[248px]">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 bg-[#05070D]/85 backdrop-blur-md border-b border-slate-800/75">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-300 hover:bg-slate-800/80 cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 whitespace-nowrap">{t.brand}</span>
              <span className="text-slate-600" aria-hidden="true">/</span>
              <span className="font-medium text-white truncate">{t.nav[activeRoute]}</span>
            </div>
            <span className="sm:hidden font-display text-sm font-semibold text-white truncate">
              {t.nav[activeRoute]}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSearchOpen(true);
              }}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs text-slate-400 rounded-lg border border-slate-800 bg-slate-900/70 hover:text-slate-200 hover:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={t.common.searchTools}
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t.common.searchTools}</span>
            </button>

            {/* Segmented Language Selector */}
            <div
              className="flex items-center p-0.5 rounded-lg border border-slate-800 bg-slate-950/90 shrink-0"
              role="group"
              aria-label={t.common.language}
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  title={opt.nativeLabel}
                  className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === opt.code
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenNewProject}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg studio-gradient-btn whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.common.newProject}</span>
            </button>
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
          <div key={activeRoute} className="animate-view-in">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation (compact 64px height) */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 lg:hidden h-16 bg-[#080C17]/95 backdrop-blur-md border-t border-slate-800/90 grid grid-cols-5 px-1"
        aria-label="Mobile navigation"
      >
        {MOBILE_PRIMARY_IDS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const active = activeRoute === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNav(id)}
              className={`flex flex-col items-center justify-center gap-1 min-w-0 px-1 cursor-pointer transition-colors ${
                active ? 'text-violet-300' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-[10px] font-medium truncate max-w-full">
                {t.nav[id].split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Search Tools Command Palette */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t.common.searchTools}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0C1222] border border-slate-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.common.searchPlaceholder}
                autoFocus
                className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                Esc
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
              {filteredSearchItems.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  {t.common.noResults}
                </p>
              ) : (
                filteredSearchItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-slate-800/70 transition-colors cursor-pointer"
                    >
                      <Icon className="w-4 h-4 text-violet-400 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-white truncate">
                          {t.nav[item.id]}
                        </p>
                        {item.id !== 'dashboard' && item.id !== 'settings' && (
                          <p className="text-xs text-slate-400 truncate">
                            {t.toolDescriptions[item.id]}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
