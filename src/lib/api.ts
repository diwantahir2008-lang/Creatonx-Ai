import {
  CaptionCue,
  GeneratedScript,
  HealthStatus,
  Language,
  SocialKit,
  ThumbnailConcept,
  VideoDirectorPlan,
} from '../types';

export class ApiError extends Error {
  status: number;
  setupRequired: boolean;

  constructor(message: string, status = 500, setupRequired = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.setupRequired = setupRequired;
  }
}

async function parseResponse<T>(res: Response): Promise<T> {
  let payload: Record<string, unknown> = {};
  try {
    payload = (await res.json()) as Record<string, unknown>;
  } catch {
    // non-JSON fallback
  }
  if (!res.ok) {
    const msg =
      typeof payload.error === 'string'
        ? payload.error
        : `Request failed (HTTP ${res.status})`;
    throw new ApiError(msg, res.status, Boolean(payload.setupRequired));
  }
  return payload as T;
}

export async function fetchHealth(): Promise<HealthStatus> {
  const res = await fetch('/api/health');
  return parseResponse<HealthStatus>(res);
}

export async function analyzeVideoPlan(input: {
  file: File | null;
  style: string;
  goal: string;
  language: Language;
  durationSec?: number;
}): Promise<{
  analysisMode: 'actual_video' | 'brief_only';
  fileNotice: string;
  fileName: string | null;
  style: string;
  language: Language;
  plan: VideoDirectorPlan;
}> {
  const form = new FormData();
  if (input.file) form.append('video', input.file);
  form.append('style', input.style);
  form.append('goal', input.goal);
  form.append('language', input.language);
  if (input.durationSec && input.durationSec > 0) {
    form.append('durationSec', String(Math.round(input.durationSec)));
  }
  const res = await fetch('/api/video-director/analyze', {
    method: 'POST',
    body: form,
  });
  return parseResponse(res);
}

export async function generateThumbnailConcepts(input: {
  topic: string;
  preset: string;
  language: Language;
  tone: string;
}): Promise<{ concepts: ThumbnailConcept[] }> {
  const res = await fetch('/api/thumbnail/concepts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseResponse(res);
}

export async function generateThumbnailImage(input: {
  prompt: string;
  aspectRatio: string;
  referenceImageBase64?: string;
  referenceMime?: string;
}): Promise<{ imageUrl: string; mimeType: string }> {
  const res = await fetch('/api/thumbnail/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseResponse(res);
}

export async function generateScript(input: {
  format: string;
  style: string;
  topic: string;
  audience: string;
  duration: string;
  language: Language;
  extraNotes: string;
}): Promise<{ script: GeneratedScript; language: Language }> {
  const res = await fetch('/api/script/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseResponse(res);
}

export async function generateVoiceover(input: {
  text: string;
  language: Language;
  voice: string;
  style: string;
  speed: string;
  tone: string;
}): Promise<{ audioBase64: string; mimeType: string; voice: string; language: Language }> {
  const res = await fetch('/api/voiceover/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseResponse(res);
}

export async function generateCaptions(input: {
  file: File | null;
  text: string;
  language: Language;
  wordsPerCue: number;
  durationSec?: number;
}): Promise<{
  mode: 'audio_transcription' | 'text_formatting';
  transcript: string;
  cues: CaptionCue[];
  srt: string;
  language: Language;
  timingNotice: string;
}> {
  const form = new FormData();
  if (input.file) form.append('audio', input.file);
  form.append('text', input.text);
  form.append('language', input.language);
  form.append('wordsPerCue', String(input.wordsPerCue));
  if (input.durationSec && input.durationSec > 0) {
    form.append('durationSec', String(Math.round(input.durationSec)));
  }
  const res = await fetch('/api/captions/generate', {
    method: 'POST',
    body: form,
  });
  return parseResponse(res);
}

export async function generateSocialKit(input: {
  topic: string;
  platform: string;
  tone: string;
  language: Language;
}): Promise<{ kit: SocialKit; language: Language }> {
  const res = await fetch('/api/social/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseResponse(res);
}

export async function generateWeeklyPlan(input: {
  niche: string;
  goal: string;
  frequency: string;
  language: Language;
}): Promise<{
  items: Array<{
    dayIndex: number;
    title: string;
    platform: 'YouTube' | 'Instagram' | 'Both';
    format: 'Long Video' | 'Reel' | 'Short' | 'Carousel';
    hook: string;
    notes: string;
  }>;
  language: Language;
}> {
  const res = await fetch('/api/planner/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseResponse(res);
}

export function triggerFileDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
