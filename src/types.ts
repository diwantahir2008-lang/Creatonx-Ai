export type Language = 'en' | 'hi' | 'gu';

export type RouteId =
  | 'dashboard'
  | 'video-director'
  | 'thumbnail-studio'
  | 'script-writer'
  | 'voiceover-studio'
  | 'caption-studio'
  | 'social-studio'
  | 'content-planner'
  | 'projects'
  | 'settings';

export type ProjectCategory =
  | 'Video Edit'
  | 'Thumbnail'
  | 'Script'
  | 'Voiceover'
  | 'Captions'
  | 'Social Kit'
  | 'General';

export type ProjectStatus = 'Draft' | 'In Progress' | 'Completed';

export interface CreatorProject {
  id: string;
  title: string;
  category: ProjectCategory;
  platform: 'YouTube' | 'Instagram' | 'Both';
  status: ProjectStatus;
  language: Language;
  summary: string;
  content?: string;
  updatedAt: string;
  createdAt: string;
}

export interface CalendarItem {
  id: string;
  dayIndex: number; // 0 = Monday .. 6 = Sunday
  title: string;
  platform: 'YouTube' | 'Instagram' | 'Both';
  format: 'Long Video' | 'Reel' | 'Short' | 'Carousel';
  hook: string;
  notes: string;
  status: 'Idea' | 'Draft' | 'Completed';
}

export interface ActivityEntry {
  id: string;
  action: string;
  target: string;
  tool: string;
  timestamp: string;
}

export interface UsageStats {
  videoPlans: number;
  scriptsGenerated: number;
  thumbnailConcepts: number;
  thumbnailImages: number;
  voiceoversGenerated: number;
  captionsGenerated: number;
  socialKitsGenerated: number;
  plannerRuns: number;
}

export interface UserPreferences {
  creatorName: string;
  defaultPlatform: 'YouTube' | 'Instagram' | 'Both';
  defaultLanguage: Language;
  channelNiche: string;
  reduceMotion: boolean;
}

export interface HealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  features: Record<string, boolean>;
}

export interface TimelineSegment {
  start: string;
  end: string;
  segmentTitle: string;
  action: string;
  transition: string;
  captionOverlay: string;
  effectOrAudio: string;
}

export interface VideoDirectorPlan {
  summary: string;
  hookStrategy: string;
  musicMood: string;
  pacingNotes: string;
  colorAndEffects: string;
  recommendedSceneOrder: string[];
  timeline: TimelineSegment[];
}

export interface ThumbnailConcept {
  title: string;
  overlayHeadline: string;
  overlaySubtext: string;
  visualDirection: string;
  colorPalette: string;
  textPlacement: string;
  imagePrompt: string;
}

export interface GeneratedScript {
  headlines: string[];
  hooks: string[];
  estimatedDuration: string;
  sections: Array<{
    label: string;
    timestamp: string;
    spokenText: string;
    visualCue: string;
  }>;
  callToAction: string;
  fullScript: string;
}

export interface CaptionCue {
  index: number;
  start: string;
  end: string;
  text: string;
}

export interface SocialKit {
  youtubeTitles: string[];
  youtubeDescription: string;
  instagramCaptions: string[];
  hashtags: string[];
  contentIdeas: string[];
  postingPlan: Array<{
    day: string;
    platform: string;
    action: string;
    bestTime: string;
  }>;
}
