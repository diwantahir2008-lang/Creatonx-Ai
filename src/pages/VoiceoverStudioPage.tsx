import React, { useEffect, useState } from 'react';
import {
  Check,
  Download,
  Loader2,
  Mic,
  Save,
  Volume2,
} from 'lucide-react';
import { Language, ProjectCategory } from '../types';
import { LANGUAGE_OPTIONS, TranslationStrings } from '../lib/i18n';
import { ApiError, generateVoiceover } from '../lib/api';
import {
  EmptyState,
  ErrorNotice,
  PrivacyNotice,
  SetupBanner,
  StudioHeader,
} from '../components/ui/Controls';

const VOICES = [
  { id: 'Kore', label: 'Kore', note: 'Clear, balanced narrator' },
  { id: 'Puck', label: 'Puck', note: 'Bright, energetic host' },
  { id: 'Charon', label: 'Charon', note: 'Deep, calm documentary' },
  { id: 'Fenrir', label: 'Fenrir', note: 'Confident, punchy delivery' },
  { id: 'Zephyr', label: 'Zephyr', note: 'Warm, approachable tone' },
];

export function VoiceoverStudioPage({
  language,
  t,
  onSaveProject,
  onTrackUsage,
}: {
  language: Language;
  t: TranslationStrings;
  onSaveProject: (payload: {
    title: string;
    category: ProjectCategory;
    platform: 'YouTube' | 'Instagram' | 'Both';
    summary: string;
    content: string;
    language: Language;
  }) => void;
  onTrackUsage: (label: string) => void;
}) {
  const [text, setText] = useState('');
  const [voiceLang, setVoiceLang] = useState<Language>(language);
  const [voice, setVoice] = useState('Kore');
  const [tone, setTone] = useState('conversational');
  const [speed, setSpeed] = useState('normal');
  const [style, setStyle] = useState('Clear, engaging YouTube creator');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupMsg, setSetupMsg] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioMeta, setAudioMeta] = useState<{ voice: string; language: Language } | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Enter the text you want to convert into a voiceover.');
      return;
    }
    setLoading(true);
    setError('');
    setSetupMsg('');
    setSavedFlag(false);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      const res = await generateVoiceover({
        text: text.trim(),
        language: voiceLang,
        voice,
        style,
        speed,
        tone,
      });
      const bytes = Uint8Array.from(atob(res.audioBase64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: res.mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setAudioMeta({ voice: res.voice, language: res.language });
      onTrackUsage(`${res.voice} (${res.language.toUpperCase()})`);
    } catch (err) {
      if (err instanceof ApiError && err.setupRequired) {
        setSetupMsg(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to generate voiceover.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadWav = () => {
    if (!audioUrl) return;
    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `creatorx-voiceover-${voice.toLowerCase()}-${voiceLang}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSave = () => {
    onSaveProject({
      title: `Voiceover: ${text.trim().slice(0, 40)}${text.trim().length > 40 ? '…' : ''}`,
      category: 'Voiceover',
      platform: 'Both',
      summary: `Voice: ${voice} · Tone: ${tone} · Speed: ${speed}`,
      content: text.trim(),
      language: voiceLang,
    });
    setSavedFlag(true);
  };

  return (
    <div className="space-y-6">
      <StudioHeader
        title={t.nav['voiceover-studio']}
        subtitle={t.toolDescriptions['voiceover-studio']}
      />

      <PrivacyNotice t={t} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-6 p-5 sm:p-6 rounded-2xl glass-panel space-y-5"
        >
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-200">
                Voiceover script
              </label>
              <span className="text-[11px] font-mono tabular-nums text-slate-500">
                {text.length} / 3000
              </span>
            </div>
            <textarea
              rows={7}
              maxLength={3000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type your script in English, Hindi (हिन्दी), or Gujarati (ગુજરાતી)…"
              className="w-full px-3.5 py-3 text-sm leading-relaxed rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                {t.common.language}
              </label>
              <select
                value={voiceLang}
                onChange={(e) => setVoiceLang(e.target.value as Language)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Pace / speed
              </label>
              <select
                value={speed}
                onChange={(e) => setSpeed(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              >
                <option value="slow and deliberate">Slow & deliberate</option>
                <option value="normal">Normal conversational</option>
                <option value="slightly brisk">Slightly brisk (Reels/Shorts)</option>
                <option value="fast and energetic">Fast & energetic</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-2">
              Voice profile
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {VOICES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVoice(v.id)}
                  className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                    voice === v.id
                      ? 'border-violet-500/70 bg-violet-600/15 text-white'
                      : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-semibold">{v.label}</p>
                  <p className="text-[11px] text-slate-400">{v.note}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Tone
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              >
                <option value="conversational">Conversational</option>
                <option value="cinematic storytelling">Cinematic storytelling</option>
                <option value="energetic and upbeat">Energetic & upbeat</option>
                <option value="calm and informative">Calm & informative</option>
                <option value="motivational">Motivational</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Voice direction
              </label>
              <input
                type="text"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {error && <ErrorNotice message={error} />}
          {setupMsg && (
            <SetupBanner
              title={t.common.setupRequired}
              message={setupMsg}
              onDismiss={() => setSetupMsg('')}
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white rounded-lg studio-gradient-btn cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Synthesizing audio…</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>Generate Voiceover (WAV)</span>
              </>
            )}
          </button>
        </form>

        <div className="xl:col-span-6 space-y-5">
          {!audioUrl ? (
            <EmptyState
              icon={<Volume2 className="w-5 h-5" />}
              title="Audio preview appears here"
              description="Enter your script, select English, Hindi, or Gujarati, and choose a voice profile. Real 24kHz WAV audio playback and download unlock only once synthesis succeeds."
            />
          ) : (
            <div className="p-6 rounded-2xl glass-panel space-y-5">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
                <div>
                  <p className="text-xs text-violet-300">
                    Ready · {audioMeta?.voice} · {audioMeta?.language.toUpperCase()} · WAV 24kHz
                  </p>
                  <h2 className="font-display text-lg font-semibold text-white mt-0.5">
                    Voiceover Preview
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    {savedFlag ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{savedFlag ? t.common.saved : t.common.saveToProjects}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadWav}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white rounded-lg studio-gradient-btn cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download WAV</span>
                  </button>
                </div>
              </div>

              <audio controls src={audioUrl} className="w-full" />

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                {text}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
