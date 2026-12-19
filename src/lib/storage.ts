import {
  ActivityEntry,
  CalendarItem,
  CreatorProject,
  UsageStats,
  UserPreferences,
} from '../types';

const KEYS = {
  projects: 'creatorx_projects_v1',
  calendar: 'creatorx_calendar_v1',
  activity: 'creatorx_activity_v1',
  usage: 'creatorx_usage_v1',
  prefs: 'creatorx_prefs_v1',
};

export const DEFAULT_USAGE: UsageStats = {
  videoPlans: 0,
  scriptsGenerated: 0,
  thumbnailConcepts: 0,
  thumbnailImages: 0,
  voiceoversGenerated: 0,
  captionsGenerated: 0,
  socialKitsGenerated: 0,
  plannerRuns: 0,
};

export const DEFAULT_PREFS: UserPreferences = {
  creatorName: 'Creator',
  defaultPlatform: 'Both',
  defaultLanguage: 'en',
  channelNiche: 'Tech & Creator Tips',
  reduceMotion: false,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadProjects(): CreatorProject[] {
  const data = safeRead<CreatorProject[]>(KEYS.projects, []);
  return Array.isArray(data) ? data : [];
}

export function saveProjects(projects: CreatorProject[]): void {
  safeWrite(KEYS.projects, projects);
}

export function loadCalendar(): CalendarItem[] {
  const data = safeRead<CalendarItem[]>(KEYS.calendar, []);
  return Array.isArray(data) ? data : [];
}

export function saveCalendar(items: CalendarItem[]): void {
  safeWrite(KEYS.calendar, items);
}

export function loadActivity(): ActivityEntry[] {
  const data = safeRead<ActivityEntry[]>(KEYS.activity, []);
  return Array.isArray(data) ? data : [];
}

export function saveActivity(entries: ActivityEntry[]): void {
  safeWrite(KEYS.activity, entries.slice(0, 40));
}

export function loadUsage(): UsageStats {
  return { ...DEFAULT_USAGE, ...safeRead<Partial<UsageStats>>(KEYS.usage, {}) };
}

export function saveUsage(usage: UsageStats): void {
  safeWrite(KEYS.usage, usage);
}

export function loadPrefs(): UserPreferences {
  return { ...DEFAULT_PREFS, ...safeRead<Partial<UserPreferences>>(KEYS.prefs, {}) };
}

export function savePrefs(prefs: UserPreferences): void {
  safeWrite(KEYS.prefs, prefs);
}

export function clearAllLocalData(): void {
  Object.values(KEYS).forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  });
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
