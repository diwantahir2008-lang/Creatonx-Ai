import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Shared server-side Gemini clients (never exposed to browser)
function getApiKey(): string {
  return (process.env.GEMINI_API_KEY || '').trim();
}

const ai = new GoogleGenAI({
  apiKey: getApiKey() || 'UNSET_KEY',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Dedicated v1beta client required for gemini-3.5-transcribe & gemini-3.8-flash-lite-tts
const audioAi = new GoogleGenAI({
  apiKey: getApiKey() || 'UNSET_KEY',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

function hasConfiguredKey(): boolean {
  const key = getApiKey();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key !== 'UNSET_KEY');
}

function getLanguageName(code: string): string {
  switch (code) {
    case 'hi':
      return 'Hindi (हिन्दी, Devanagari script)';
    case 'gu':
      return 'Gujarati (ગુજરાતી, Gujarati script)';
    default:
      return 'English';
  }
}

function getLanguageBcp47(code: string): string {
  switch (code) {
    case 'hi':
      return 'hi-IN';
    case 'gu':
      return 'gu-IN';
    default:
      return 'en-US';
  }
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    // Strip optional markdown code fences if a model wrapped JSON
    const cleaned = trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      return fallback;
    }
  }
}

function extractApiError(err: unknown): {
  status: number;
  message: string;
  setupRequired: boolean;
} {
  const rawMessage = err instanceof Error ? err.message : String(err || 'Unknown error');
  const statusMatch =
    (typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : NaN) || 500;

  const lower = rawMessage.toLowerCase();
  if (!hasConfiguredKey()) {
    return {
      status: 503,
      setupRequired: true,
      message:
        'AI features require a Gemini API key configured in Settings > Secrets. No placeholder output was generated.',
    };
  }
  if (
    statusMatch === 403 ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key')
  ) {
    return {
      status: 403,
      setupRequired: true,
      message:
        'Please verify your API key in Settings > Secrets. The current key does not have permission for this model.',
    };
  }
  if (
    statusMatch === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('billing')
  ) {
    return {
      status: 429,
      setupRequired: true,
      message:
        'Quota reached or this model requires a billing-enabled API key in Settings > Secrets.',
    };
  }
  if (statusMatch === 404 || lower.includes('not_found')) {
    return {
      status: 404,
      setupRequired: true,
      message:
        'The requested AI model endpoint is currently unavailable for this API key.',
    };
  }
  return {
    status: 500,
    setupRequired: false,
    message: 'The AI service could not complete this request. Please try again in a moment.',
  };
}

function formatSrtTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
}

function buildSrtFromCues(cues: Array<{ start: string; end: string; text: string }>): string {
  return cues
    .map((cue, idx) => `${idx + 1}\n${cue.start} --> ${cue.end}\n${cue.text}`)
    .join('\n\n');
}

const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-matroska',
  'video/x-msvideo',
  'video/ogg',
]);

const ALLOWED_AUDIO_MIMES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/aac',
  'audio/flac',
]);

const MAX_VIDEO_INLINE_BYTES = 18 * 1024 * 1024; // 18MB inline base64 limit
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 40 * 1024 * 1024, // 40MB upload ceiling
  },
});

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '12mb' }));

// Health check (exposes configuration boolean only — never secrets)
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    aiConfigured: hasConfiguredKey(),
    features: {
      videoDirector: hasConfiguredKey(),
      scriptWriter: hasConfiguredKey(),
      thumbnailConcepts: hasConfiguredKey(),
      thumbnailImageGen: hasConfiguredKey(),
      voiceoverTts: hasConfiguredKey(),
      captionStudio: hasConfiguredKey(),
      socialStudio: hasConfiguredKey(),
      contentPlanner: hasConfiguredKey(),
    },
  });
});

// 1. AI Video Director
app.post(
  '/api/video-director/analyze',
  upload.single('video'),
  async (req: Request, res: Response) => {
    if (!hasConfiguredKey()) {
      res.status(503).json({
        setupRequired: true,
        error:
          'Gemini API key is not configured. Add it in Settings > Secrets to generate real video editing plans.',
      });
      return;
    }

    const style = clampString(req.body?.style, 60) || 'cinematic';
    const goal = clampString(req.body?.goal, 1000);
    const language = clampString(req.body?.language, 10) || 'en';
    const durationHint = clampString(req.body?.durationSec, 20);
    const file = req.file;

    if (!file && !goal) {
      res.status(400).json({
        error: 'Please upload a video clip or describe your video goal and editing style.',
      });
      return;
    }

    let canAnalyzeActualVideo = false;
    let fileNotice = '';

    if (file) {
      const normalizedMime = file.mimetype === 'video/x-m4v' ? 'video/mp4' : file.mimetype;
      if (!ALLOWED_VIDEO_MIMES.has(normalizedMime)) {
        res.status(400).json({
          error:
            'Unsupported video format. Upload MP4, WebM, MOV, MKV, AVI, or OGG files.',
        });
        return;
      }
      if (file.size <= MAX_VIDEO_INLINE_BYTES) {
        canAnalyzeActualVideo = true;
      } else {
        fileNotice =
          'Your uploaded video exceeds the 18 MB inline analysis limit, so this plan is generated strictly from your editing brief and duration—not from inspecting video frames. Upload a shorter or compressed clip under 18 MB for direct visual and audio frame analysis.';
      }
    } else {
      fileNotice =
        'No video file was uploaded, so this editing plan is generated from your creative brief only.';
    }

    const langLabel = getLanguageName(language);
    const systemInstruction = `You are a senior film and social video director for YouTube and Instagram creators.
Respond ONLY in ${langLabel}.
Return valid JSON matching the exact requested schema.
Be concrete, practical, and editor-friendly. Never invent claims about seeing visual scenes unless an actual video file is attached in the input. Keep timestamps strictly chronological and realistic.`;

    const promptText = canAnalyzeActualVideo
      ? `Analyze the attached raw video clip (${durationHint ? `approx ${durationHint}s` : 'auto-detect duration'}) and create a detailed timestamp-based editing plan in the "${style}" style.
Creator's instructions: ${goal || 'Maximize viewer retention, clarity, and visual polish.'}
Explicitly ground each cut, transition, caption, effect, and scene-order recommendation in what actually occurs in the attached video.`
      : `Create a timestamp-based editing blueprint strictly from the creator's brief (do NOT claim you watched or inspected video frames).
Style: ${style}
Target duration: ${durationHint ? `${durationHint} seconds` : '60 seconds'}
Creator brief: ${goal}`;

    const schema = {
      type: 'object',
      properties: {
        summary: { type: 'string' },
        hookStrategy: { type: 'string' },
        musicMood: { type: 'string' },
        pacingNotes: { type: 'string' },
        colorAndEffects: { type: 'string' },
        recommendedSceneOrder: {
          type: 'array',
          items: { type: 'string' },
        },
        timeline: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              start: { type: 'string', description: 'Timestamp like 00:00' },
              end: { type: 'string', description: 'Timestamp like 00:05' },
              segmentTitle: { type: 'string' },
              action: { type: 'string', description: 'Specific cut or edit instruction' },
              transition: { type: 'string' },
              captionOverlay: { type: 'string' },
              effectOrAudio: { type: 'string' },
            },
            required: [
              'start',
              'end',
              'segmentTitle',
              'action',
              'transition',
              'captionOverlay',
              'effectOrAudio',
            ],
          },
        },
      },
      required: [
        'summary',
        'hookStrategy',
        'musicMood',
        'pacingNotes',
        'colorAndEffects',
        'recommendedSceneOrder',
        'timeline',
      ],
    };

    try {
      const inputBlocks = canAnalyzeActualVideo && file
        ? [
            {
              type: 'video' as const,
              mime_type: file.mimetype === 'video/x-m4v' ? 'video/mp4' : file.mimetype,
              data: file.buffer.toString('base64'),
            },
            {
              type: 'text' as const,
              text: promptText,
            },
          ]
        : promptText;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputBlocks,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
      });

      const parsed = safeJsonParse<Record<string, unknown> | null>(
        interaction.output_text,
        null
      );
      if (!parsed) {
        res.status(502).json({
          error: 'Could not parse the generated editing plan. Please retry.',
        });
        return;
      }

      res.json({
        analysisMode: canAnalyzeActualVideo ? 'actual_video' : 'brief_only',
        fileNotice,
        fileName: file ? file.originalname : null,
        style,
        language,
        plan: parsed,
      });
    } catch (err) {
      const info = extractApiError(err);
      res.status(info.status).json({
        error: info.message,
        setupRequired: info.setupRequired,
      });
    }
  }
);

// 2. AI Thumbnail Concepts (text-based via gemini-helium)
app.post('/api/thumbnail/concepts', async (req: Request, res: Response) => {
  if (!hasConfiguredKey()) {
    res.status(503).json({
      setupRequired: true,
      error: 'Gemini API key is not configured in Settings > Secrets.',
    });
    return;
  }

  const topic = clampString(req.body?.topic, 400);
  const preset = clampString(req.body?.preset, 60) || 'youtube_16_9';
  const language = clampString(req.body?.language, 10) || 'en';
  const tone = clampString(req.body?.tone, 120) || 'bold and high-contrast';

  if (!topic) {
    res.status(400).json({ error: 'Please describe your video or thumbnail idea.' });
    return;
  }

  const schema = {
    type: 'object',
    properties: {
      concepts: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            overlayHeadline: { type: 'string' },
            overlaySubtext: { type: 'string' },
            visualDirection: { type: 'string' },
            colorPalette: { type: 'string' },
            textPlacement: { type: 'string' },
            imagePrompt: { type: 'string' },
          },
          required: [
            'title',
            'overlayHeadline',
            'overlaySubtext',
            'visualDirection',
            'colorPalette',
            'textPlacement',
            'imagePrompt',
          ],
        },
      },
    },
    required: ['concepts'],
  };

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Generate 3 distinct, click-worthy thumbnail concepts for: "${topic}".
Format preset: ${preset}.
Style tone: ${tone}.
Language for overlay headline/subtext and descriptions: ${getLanguageName(language)}.
Keep overlayHeadline punchy (2 to 5 words max). Keep imagePrompt in English for best image generation quality.`,
      system_instruction:
        'You are a creative director specializing in YouTube thumbnails and Instagram Reel covers. Return strictly valid JSON matching the schema.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const parsed = safeJsonParse<{ concepts?: unknown[] } | null>(
      interaction.output_text,
      null
    );
    if (!parsed?.concepts) {
      res.status(502).json({ error: 'Failed to parse thumbnail concepts.' });
      return;
    }

    res.json({ concepts: parsed.concepts });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({
      error: info.message,
      setupRequired: info.setupRequired,
    });
  }
});

// 2b. AI Thumbnail Image Generation (gemini-3.1-flash-lite-image)
app.post('/api/thumbnail/generate', async (req: Request, res: Response) => {
  if (!hasConfiguredKey()) {
    res.status(503).json({
      setupRequired: true,
      error:
        'AI image generation requires a configured Gemini API key (with billing enabled for image models) in Settings > Secrets. Use the built-in Thumbnail Canvas designer with your own uploads or studio presets meanwhile.',
    });
    return;
  }

  const prompt = clampString(req.body?.prompt, 900);
  const aspectRatioRaw = clampString(req.body?.aspectRatio, 10) || '16:9';
  const validRatios = new Set(['16:9', '1:1', '9:16', '3:4', '4:5', '4:3']);
  const aspectRatio = validRatios.has(aspectRatioRaw) ? aspectRatioRaw : '16:9';
  const referenceImage = clampString(req.body?.referenceImageBase64, 8_000_000);
  const referenceMime = clampString(req.body?.referenceMime, 40) || 'image/jpeg';

  if (!prompt) {
    res.status(400).json({ error: 'Please provide an image prompt.' });
    return;
  }

  try {
    const input = referenceImage
      ? [
          {
            type: 'image' as const,
            data: referenceImage,
            mime_type: referenceMime,
          },
          {
            type: 'text' as const,
            text: `Transform this into a crisp, high-contrast social media thumbnail background (no garbled text, leave clean space for text overlay): ${prompt}`,
          },
        ]
      : `Clean, studio-grade, high-contrast social media thumbnail backdrop with dramatic lighting and uncluttered composition (leave negative space for headline overlay, no text or watermarks): ${prompt}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-3.1-flash-lite-image',
      input,
      response_format: {
        type: 'image',
        aspect_ratio: aspectRatio as '16:9' | '1:1' | '9:16' | '3:4' | '4:5' | '4:3',
      },
      store: false,
    });

    const img = interaction.output_image;
    if (!img?.data) {
      res.status(502).json({
        setupRequired: true,
        error:
          'No image was returned by the model. Please check your API key permissions in Settings > Secrets or upload your own image to the Canvas Designer.',
      });
      return;
    }

    const mimeType = img.mime_type || 'image/png';
    res.json({
      imageUrl: `data:${mimeType};base64,${img.data}`,
      mimeType,
    });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({
      setupRequired: true,
      error: info.message.includes('billing') || info.status === 429 || info.status === 403
        ? 'AI image generation requires a billing-enabled API key in Settings > Secrets. Meanwhile, you can upload your own image or use the included studio backdrops inside the interactive Canvas Designer.'
        : info.message,
    });
  }
});

// 3. AI Script Writer
app.post('/api/script/generate', async (req: Request, res: Response) => {
  if (!hasConfiguredKey()) {
    res.status(503).json({
      setupRequired: true,
      error: 'Gemini API key is not configured in Settings > Secrets.',
    });
    return;
  }

  const format = clampString(req.body?.format, 60) || 'youtube_video';
  const style = clampString(req.body?.style, 60) || 'educational';
  const topic = clampString(req.body?.topic, 600);
  const audience = clampString(req.body?.audience, 240);
  const duration = clampString(req.body?.duration, 60) || '5 minutes';
  const language = clampString(req.body?.language, 10) || 'en';
  const extraNotes = clampString(req.body?.extraNotes, 600);

  if (!topic) {
    res.status(400).json({ error: 'Please enter a topic for your script.' });
    return;
  }

  const schema = {
    type: 'object',
    properties: {
      headlines: { type: 'array', items: { type: 'string' } },
      hooks: { type: 'array', items: { type: 'string' } },
      estimatedDuration: { type: 'string' },
      sections: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            timestamp: { type: 'string' },
            spokenText: { type: 'string' },
            visualCue: { type: 'string' },
          },
          required: ['label', 'timestamp', 'spokenText', 'visualCue'],
        },
      },
      callToAction: { type: 'string' },
      fullScript: { type: 'string' },
    },
    required: [
      'headlines',
      'hooks',
      'estimatedDuration',
      'sections',
      'callToAction',
      'fullScript',
    ],
  };

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Write a complete creator script in ${getLanguageName(language)}.
Format: ${format}
Content style: ${style}
Topic: ${topic}
Target audience: ${audience || 'General YouTube and Instagram viewers'}
Target duration: ${duration}
Additional instructions: ${extraNotes || 'Keep pacing crisp, conversational, and retention-focused.'}
Include 3 headline options, 3 punchy opening hooks, structured sections with spoken text and visual cues, a natural call to action, and a clean fullScript combining the spoken dialogue.`,
      system_instruction:
        'You are an expert YouTube and Instagram scriptwriter. Write natural, engaging spoken prose tailored to the requested language and culture. Return strictly valid JSON matching the schema.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const parsed = safeJsonParse<Record<string, unknown> | null>(
      interaction.output_text,
      null
    );
    if (!parsed) {
      res.status(502).json({ error: 'Could not parse generated script.' });
      return;
    }

    res.json({ script: parsed, language });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({
      error: info.message,
      setupRequired: info.setupRequired,
    });
  }
});

// 4. AI Voiceover Studio (gemini-3.8-flash-lite-tts via v1beta audioAi)
app.post('/api/voiceover/generate', async (req: Request, res: Response) => {
  if (!hasConfiguredKey()) {
    res.status(503).json({
      setupRequired: true,
      error:
        'Voiceover generation requires a configured Gemini API key in Settings > Secrets. No placeholder audio was created.',
    });
    return;
  }

  const text = clampString(req.body?.text, 3000);
  const language = clampString(req.body?.language, 10) || 'en';
  const voiceRaw = clampString(req.body?.voice, 24) || 'Kore';
  const style = clampString(req.body?.style, 160) || 'Clear, engaging creator voice';
  const speed = clampString(req.body?.speed, 24) || 'normal';
  const tone = clampString(req.body?.tone, 60) || 'conversational';

  const validVoices = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);
  const voice = validVoices.has(voiceRaw) ? voiceRaw : 'Kore';

  if (!text) {
    res.status(400).json({ error: 'Please enter the script text to convert into speech.' });
    return;
  }

  const styleDirective = `${style}. Tone: ${tone}. Speaking pace: ${speed}. Speak naturally in ${getLanguageName(language)}.`;

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: styleDirective,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: getLanguageBcp47(language),
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({
        setupRequired: true,
        error:
          'No audio clip was returned by the speech service. Verify TTS model access in Settings > Secrets.',
      });
      return;
    }

    // Unary default returns complete WAV file (audio/wav, 24kHz, mono, 16-bit)
    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
      voice,
      language,
    });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({
      error: info.message,
      setupRequired: info.setupRequired,
    });
  }
});

// 5. AI Caption Studio (audio transcription via gemini-3.5-transcribe OR text-to-SRT via gemini-helium)
app.post(
  '/api/captions/generate',
  upload.single('audio'),
  async (req: Request, res: Response) => {
    if (!hasConfiguredKey()) {
      res.status(503).json({
        setupRequired: true,
        error: 'Gemini API key is not configured in Settings > Secrets.',
      });
      return;
    }

    const language = clampString(req.body?.language, 10) || 'en';
    const rawText = clampString(req.body?.text, 8000);
    const wordsPerCueRaw = Number(req.body?.wordsPerCue || 7);
    const wordsPerCue = Number.isFinite(wordsPerCueRaw)
      ? Math.min(14, Math.max(3, Math.round(wordsPerCueRaw)))
      : 7;
    const totalDurationRaw = Number(req.body?.durationSec || 0);
    const file = req.file;

    try {
      let sourceTranscript = rawText;
      let mode: 'audio_transcription' | 'text_formatting' = 'text_formatting';

      if (file) {
        const normalizedMime = file.mimetype === 'audio/x-m4a' ? 'audio/mp4' : file.mimetype;
        if (!ALLOWED_AUDIO_MIMES.has(normalizedMime)) {
          res.status(400).json({
            error:
              'Unsupported audio format. Please upload MP3, WAV, WebM, OGG, M4A, AAC, or FLAC.',
          });
          return;
        }
        if (file.size > MAX_VIDEO_INLINE_BYTES) {
          res.status(400).json({
            error:
              'Audio file exceeds the 18 MB inline transcription limit. Please upload a shorter or compressed audio clip.',
          });
          return;
        }

        const transcription = await audioAi.interactions.create({
          model: 'gemini-3.5-transcribe',
          input: [
            {
              type: 'audio',
              data: file.buffer.toString('base64'),
              mime_type: normalizedMime === 'audio/mp3' ? 'audio/mpeg' : normalizedMime,
            },
            {
              type: 'text',
              text: `Transcribe this audio accurately in ${getLanguageName(language)}. Preserve punctuation and natural sentence breaks.`,
            },
          ],
          store: false,
        });

        sourceTranscript = (transcription.output_text || '').trim();
        if (!sourceTranscript) {
          res.status(502).json({
            error: 'No speech transcript was detected in the uploaded audio.',
          });
          return;
        }
        mode = 'audio_transcription';
      }

      if (!sourceTranscript) {
        res.status(400).json({
          error: 'Please upload an audio file or paste text to generate captions.',
        });
        return;
      }

      // Convert transcript into cleanly paced subtitle cues
      const schema = {
        type: 'object',
        properties: {
          cues: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                startSeconds: { type: 'number' },
                endSeconds: { type: 'number' },
                text: { type: 'string' },
              },
              required: ['startSeconds', 'endSeconds', 'text'],
            },
          },
        },
        required: ['cues'],
      };

      const cueInteraction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Break the following ${getLanguageName(language)} text into clean, readable video subtitle cues of roughly ${wordsPerCue} words max per cue.
${totalDurationRaw > 0 ? `Distribute timestamps naturally across ${totalDurationRaw} seconds.` : 'Estimate natural speaking duration (~2.5 words per second).'}
Ensure startSeconds and endSeconds are strictly non-overlapping and ascending.
Preserve the exact language and script (${getLanguageName(language)}).

Text:
${sourceTranscript}`,
        system_instruction:
          'You are a professional broadcast subtitler. Return strictly valid JSON matching the schema.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
      });

      const parsed = safeJsonParse<{
        cues?: Array<{ startSeconds: number; endSeconds: number; text: string }>;
      } | null>(cueInteraction.output_text, null);

      const rawCues = Array.isArray(parsed?.cues) && parsed.cues.length > 0
        ? parsed.cues
        : [{ startSeconds: 0, endSeconds: Math.max(4, totalDurationRaw || 6), text: sourceTranscript }];

      let cursor = 0;
      const formattedCues = rawCues.map((c, idx) => {
        const startSec = Math.max(cursor, Number(c.startSeconds) || cursor);
        const endSec = Math.max(startSec + 1.2, Number(c.endSeconds) || startSec + 2.5);
        cursor = endSec;
        return {
          index: idx + 1,
          start: formatSrtTime(startSec),
          end: formatSrtTime(endSec),
          text: String(c.text || '').trim(),
        };
      });

      res.json({
        mode,
        transcript: sourceTranscript,
        cues: formattedCues,
        srt: buildSrtFromCues(formattedCues),
        language,
        timingNotice:
          mode === 'audio_transcription'
            ? 'Speech was transcribed from your audio clip. Timestamps are estimated from natural pacing — review and tweak timing before publishing.'
            : 'Timestamps are estimated from natural speaking pace.',
      });
    } catch (err) {
      const info = extractApiError(err);
      res.status(info.status).json({
        error: info.message,
        setupRequired: info.setupRequired,
      });
    }
  }
);

// 6. Social Media Studio
app.post('/api/social/generate', async (req: Request, res: Response) => {
  if (!hasConfiguredKey()) {
    res.status(503).json({
      setupRequired: true,
      error: 'Gemini API key is not configured in Settings > Secrets.',
    });
    return;
  }

  const topic = clampString(req.body?.topic, 600);
  const platform = clampString(req.body?.platform, 40) || 'both';
  const tone = clampString(req.body?.tone, 80) || 'engaging';
  const language = clampString(req.body?.language, 10) || 'en';

  if (!topic) {
    res.status(400).json({ error: 'Please describe your video or post topic.' });
    return;
  }

  const schema = {
    type: 'object',
    properties: {
      youtubeTitles: { type: 'array', items: { type: 'string' } },
      youtubeDescription: { type: 'string' },
      instagramCaptions: { type: 'array', items: { type: 'string' } },
      hashtags: { type: 'array', items: { type: 'string' } },
      contentIdeas: { type: 'array', items: { type: 'string' } },
      postingPlan: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            day: { type: 'string' },
            platform: { type: 'string' },
            action: { type: 'string' },
            bestTime: { type: 'string' },
          },
          required: ['day', 'platform', 'action', 'bestTime'],
        },
      },
    },
    required: [
      'youtubeTitles',
      'youtubeDescription',
      'instagramCaptions',
      'hashtags',
      'contentIdeas',
      'postingPlan',
    ],
  };

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Create a social media launch kit in ${getLanguageName(language)} for: "${topic}".
Platform focus: ${platform}.
Tone: ${tone}.
Include:
- 5 strong YouTube title options
- 1 SEO-friendly YouTube video description
- 3 Instagram captions (short, medium storytelling, and CTA-focused)
- 15 relevant hashtags (without duplicates)
- 5 follow-up content ideas
- A 4-step posting plan with day, platform, action, and recommended posting window.`,
      system_instruction:
        'You are a growth strategist for YouTube and Instagram creators. Return strictly valid JSON matching the schema.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const parsed = safeJsonParse<Record<string, unknown> | null>(
      interaction.output_text,
      null
    );
    if (!parsed) {
      res.status(502).json({ error: 'Could not parse social media kit.' });
      return;
    }

    res.json({ kit: parsed, language });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({
      error: info.message,
      setupRequired: info.setupRequired,
    });
  }
});

// 7. AI Content Planner
app.post('/api/planner/generate', async (req: Request, res: Response) => {
  if (!hasConfiguredKey()) {
    res.status(503).json({
      setupRequired: true,
      error: 'Gemini API key is not configured in Settings > Secrets.',
    });
    return;
  }

  const niche = clampString(req.body?.niche, 300);
  const goal = clampString(req.body?.goal, 300);
  const frequency = clampString(req.body?.frequency, 40) || '5 posts per week';
  const language = clampString(req.body?.language, 10) || 'en';

  if (!niche) {
    res.status(400).json({ error: 'Please specify your creator niche.' });
    return;
  }

  const schema = {
    type: 'object',
    properties: {
      items: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            dayIndex: { type: 'integer', description: '0 = Monday through 6 = Sunday' },
            title: { type: 'string' },
            platform: { type: 'string', description: 'YouTube, Instagram, or Both' },
            format: { type: 'string', description: 'Long Video, Reel, Short, or Carousel' },
            hook: { type: 'string' },
            notes: { type: 'string' },
          },
          required: ['dayIndex', 'title', 'platform', 'format', 'hook', 'notes'],
        },
      },
    },
    required: ['items'],
  };

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Generate a focused weekly content calendar in ${getLanguageName(language)}.
Creator niche: ${niche}
Primary goal: ${goal || 'Audience growth and consistency'}
Posting cadence: ${frequency}
Use dayIndex 0 (Monday) through 6 (Sunday). Return practical, filmable ideas with short hooks.`,
      system_instruction:
        'You are a pragmatic content producer helping creators plan a realistic weekly calendar. Return strictly valid JSON matching the schema.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const parsed = safeJsonParse<{ items?: unknown[] } | null>(
      interaction.output_text,
      null
    );
    if (!parsed?.items) {
      res.status(502).json({ error: 'Could not parse generated content calendar.' });
      return;
    }

    res.json({ items: parsed.items, language });
  } catch (err) {
    const info = extractApiError(err);
    res.status(info.status).json({
      error: info.message,
      setupRequired: info.setupRequired,
    });
  }
});

// Handle multer file-size errors cleanly
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({
        error: 'Uploaded file exceeds the 40 MB limit. Please trim or compress your file.',
      });
      return;
    }
    res.status(400).json({ error: err.message });
    return;
  }
  next(err);
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req: Request, res: Response) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'API endpoint not found.' });
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CREATORX AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
