import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityEntry,
  CalendarItem,
  CreatorProject,
  HealthStatus,
  Language,
  ProjectCategory,
  ProjectStatus,
  RouteId,
  UsageStats,
  UserPreferences,
} from './types';
import { getTranslations } from './lib/i18n';
import {
  clearAllLocalData,
  createId,
  DEFAULT_PREFS,
  DEFAULT_USAGE,
  loadActivity,
  loadCalendar,
  loadPrefs,
  loadProjects,
  loadUsage,
  saveActivity,
  saveCalendar,
  savePrefs,
  saveProjects,
  saveUsage,
} from './lib/storage';
import { fetchHealth } from './lib/api';
import { Layout } from './components/Layout';
import { NewProjectModal } from './components/NewProjectModal';
import { Dashboard } from './pages/Dashboard';
import { VideoDirectorPage } from './pages/VideoDirectorPage';
import { ThumbnailStudioPage } from './pages/ThumbnailStudioPage';
import { ScriptWriterPage } from './pages/ScriptWriterPage';
import { VoiceoverStudioPage } from './pages/VoiceoverStudioPage';
import { CaptionStudioPage } from './pages/CaptionStudioPage';
import { SocialStudioPage } from './pages/SocialStudioPage';
import { ContentPlannerPage } from './pages/ContentPlannerPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  const [route, setRoute] = useState<RouteId>('dashboard');
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPrefs());
  const [language, setLanguage] = useState<Language>(() => loadPrefs().defaultLanguage);
  const [projects, setProjects] = useState<CreatorProject[]>(() => loadProjects());
  const [calendarItems, setCalendarItems] = useState<CalendarItem[]>(() => loadCalendar());
  const [activity, setActivity] = useState<ActivityEntry[]>(() => loadActivity());
  const [usage, setUsage] = useState<UsageStats>(() => loadUsage());
  const [health, setHealth] = useState<HealthStatus | null>(null);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<CreatorProject | null>(null);

  const t = getTranslations(language);

  useEffect(() => {
    fetchHealth()
      .then((h) => setHealth(h))
      .catch(() => setHealth(null));
  }, []);

  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  useEffect(() => {
    saveCalendar(calendarItems);
  }, [calendarItems]);

  useEffect(() => {
    saveActivity(activity);
  }, [activity]);

  useEffect(() => {
    saveUsage(usage);
  }, [usage]);

  useEffect(() => {
    savePrefs(prefs);
  }, [prefs]);

  const recordActivity = useCallback((action: string, tool: string, target: string) => {
    setActivity((prev) => [
      {
        id: createId('act'),
        action,
        tool,
        target,
        timestamp: new Date().toISOString(),
      },
      ...prev.slice(0, 39),
    ]);
  }, []);

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    setPrefs((prev) => ({ ...prev, defaultLanguage: nextLang }));
  };

  const handleSaveProjectModal = (payload: {
    id?: string;
    title: string;
    category: ProjectCategory;
    platform: 'YouTube' | 'Instagram' | 'Both';
    status: ProjectStatus;
    language: Language;
    summary: string;
    content?: string;
  }) => {
    const now = new Date().toISOString();
    if (payload.id) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === payload.id
            ? {
                ...p,
                title: payload.title,
                category: payload.category,
                platform: payload.platform,
                status: payload.status,
                language: payload.language,
                summary: payload.summary,
                content: payload.content ?? p.content,
                updatedAt: now,
              }
            : p
        )
      );
      recordActivity('Updated', 'My Projects', payload.title);
    } else {
      const next: CreatorProject = {
        id: createId('prj'),
        title: payload.title,
        category: payload.category,
        platform: payload.platform,
        status: payload.status,
        language: payload.language,
        summary: payload.summary,
        content: payload.content,
        createdAt: now,
        updatedAt: now,
      };
      setProjects((prev) => [next, ...prev]);
      recordActivity('Created', 'My Projects', next.title);
    }
    setEditingProject(null);
  };

  const handleQuickSaveFromTool = useCallback(
    (payload: {
      title: string;
      category: ProjectCategory;
      platform: 'YouTube' | 'Instagram' | 'Both';
      summary: string;
      content: string;
      language: Language;
    }) => {
      const now = new Date().toISOString();
      const next: CreatorProject = {
        id: createId('prj'),
        title: payload.title,
        category: payload.category,
        platform: payload.platform,
        status: 'Draft',
        language: payload.language,
        summary: payload.summary,
        content: payload.content,
        createdAt: now,
        updatedAt: now,
      };
      setProjects((prev) => [next, ...prev]);
      recordActivity('Saved', payload.category, payload.title);
    },
    [recordActivity]
  );

  const handleDeleteProject = (id: string) => {
    const target = projects.find((p) => p.id === id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (target) recordActivity('Deleted', 'My Projects', target.title);
  };

  const handleClearAllData = () => {
    clearAllLocalData();
    setProjects([]);
    setCalendarItems([]);
    setActivity([]);
    setUsage(DEFAULT_USAGE);
    setPrefs(DEFAULT_PREFS);
    setLanguage(DEFAULT_PREFS.defaultLanguage);
  };

  const renderPage = () => {
    switch (route) {
      case 'video-director':
        return (
          <VideoDirectorPage
            language={language}
            t={t}
            onSaveProject={handleQuickSaveFromTool}
            onTrackUsage={(label) => {
              setUsage((u) => ({ ...u, videoPlans: u.videoPlans + 1 }));
              recordActivity('Directed', 'Video Director', label);
            }}
          />
        );
      case 'thumbnail-studio':
        return (
          <ThumbnailStudioPage
            language={language}
            t={t}
            onSaveProject={handleQuickSaveFromTool}
            onTrackUsage={(type, label) => {
              setUsage((u) => ({
                ...u,
                thumbnailConcepts:
                  type === 'concepts' ? u.thumbnailConcepts + 1 : u.thumbnailConcepts,
                thumbnailImages:
                  type === 'image' ? u.thumbnailImages + 1 : u.thumbnailImages,
              }));
              recordActivity(
                type === 'image' ? 'Generated image' : 'Generated concepts',
                'Thumbnail Studio',
                label
              );
            }}
          />
        );
      case 'script-writer':
        return (
          <ScriptWriterPage
            language={language}
            t={t}
            onSaveProject={handleQuickSaveFromTool}
            onTrackUsage={(label) => {
              setUsage((u) => ({ ...u, scriptsGenerated: u.scriptsGenerated + 1 }));
              recordActivity('Wrote script', 'Script Writer', label);
            }}
          />
        );
      case 'voiceover-studio':
        return (
          <VoiceoverStudioPage
            language={language}
            t={t}
            onSaveProject={handleQuickSaveFromTool}
            onTrackUsage={(label) => {
              setUsage((u) => ({
                ...u,
                voiceoversGenerated: u.voiceoversGenerated + 1,
              }));
              recordActivity('Synthesized', 'Voiceover Studio', label);
            }}
          />
        );
      case 'caption-studio':
        return (
          <CaptionStudioPage
            language={language}
            t={t}
            onSaveProject={handleQuickSaveFromTool}
            onTrackUsage={(label) => {
              setUsage((u) => ({ ...u, captionsGenerated: u.captionsGenerated + 1 }));
              recordActivity('Formatted captions', 'Caption Studio', label);
            }}
          />
        );
      case 'social-studio':
        return (
          <SocialStudioPage
            language={language}
            t={t}
            onSaveProject={handleQuickSaveFromTool}
            onTrackUsage={(label) => {
              setUsage((u) => ({
                ...u,
                socialKitsGenerated: u.socialKitsGenerated + 1,
              }));
              recordActivity('Built social kit', 'Social Studio', label);
            }}
          />
        );
      case 'content-planner':
        return (
          <ContentPlannerPage
            language={language}
            defaultNiche={prefs.channelNiche}
            items={calendarItems}
            t={t}
            onUpdateItems={setCalendarItems}
            onTrackUsage={(label) => {
              setUsage((u) => ({ ...u, plannerRuns: u.plannerRuns + 1 }));
              recordActivity('Planned week', 'Content Planner', label);
            }}
          />
        );
      case 'projects':
        return (
          <ProjectsPage
            projects={projects}
            activity={activity}
            t={t}
            onOpenNewProject={() => {
              setEditingProject(null);
              setProjectModalOpen(true);
            }}
            onEditProject={(project) => {
              setEditingProject(project);
              setProjectModalOpen(true);
            }}
            onDeleteProject={handleDeleteProject}
          />
        );
      case 'settings':
        return (
          <SettingsPage
            prefs={prefs}
            language={language}
            health={health}
            t={t}
            onSavePrefs={(next) => {
              setPrefs(next);
              recordActivity('Updated', 'Settings', 'Workspace preferences');
            }}
            onLanguageChange={handleLanguageChange}
            onClearAllData={handleClearAllData}
          />
        );
      case 'dashboard':
      default:
        return (
          <Dashboard
            creatorName={prefs.creatorName}
            language={language}
            projects={projects}
            calendarItems={calendarItems}
            activity={activity}
            usage={usage}
            t={t}
            onNavigate={setRoute}
            onOpenNewProject={() => {
              setEditingProject(null);
              setProjectModalOpen(true);
            }}
          />
        );
    }
  };

  return (
    <>
      <Layout
        activeRoute={route}
        language={language}
        t={t}
        onNavigate={setRoute}
        onLanguageChange={handleLanguageChange}
        onOpenNewProject={() => {
          setEditingProject(null);
          setProjectModalOpen(true);
        }}
      >
        {renderPage()}
      </Layout>

      <NewProjectModal
        key={editingProject?.id ?? (projectModalOpen ? 'new' : 'closed')}
        open={projectModalOpen}
        initialProject={editingProject}
        defaultLanguage={language}
        defaultPlatform={prefs.defaultPlatform}
        t={t}
        onClose={() => {
          setProjectModalOpen(false);
          setEditingProject(null);
        }}
        onSave={handleSaveProjectModal}
      />
    </>
  );
}
