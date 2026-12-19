import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  Info,
  Loader2,
  Save,
  Subtitles,
  Trash2,
  Upload,
} from 'lucide-react';
import { CaptionCue, Language, ProjectCategory } from '../types';
import { LANGUAGE_OPTIONS, TranslationStrings } from '../lib/i18n';
import { ApiError, generateCaptions, triggerFileDownload } from '../lib/api';
import {
  CopyButton,
  EmptyState,
  ErrorNotice,
  PrivacyNotice,
  SetupBanner,
  StudioHeader,
} from '../components/ui/Controls';

export function CaptionStudioPage({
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
  const [inputMode, setInputMode] = useState<'text' | 'audio'>('text');
  const [text, setText] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [captionLang, setCaptionLang] = useState<Language>(language);
  const [wordsPerCue, setWordsPerCue] = useState(7);
  const [durationSec, setDurationSec] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupMsg, setSetupMsg] = useState('');
  const [cues, setCues] = useState<CaptionCue[]>([]);
  const [timingNotice, setTimingNotice] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const srtOutput = cues
    .map((cue, i) => `${i + 1}\n${cue.start} --> ${cue.end}\n${cue.text}`)
    .join('\n\n');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMode === 'audio' && !audioFile) {
      setError('Upload an audio file to transcribe.');
      return;
    }
    if (inputMode === 'text' && !text.trim()) {
      setError('Paste a script or spoken transcript to format captions.');
      return;
    }

    setLoading(true);
    setError('');
    setSetupMsg('');
    setSavedFlag(false);
    try {
      const res = await generateCaptions({
        file: inputMode === 'audio' ? audioFile : null,
        text: inputMode === 'text' ? text.trim() : '',
        language: captionLang,
        wordsPerCue,
        durationSec: durationSec > 0 ? durationSec : undefined,
      });
      setCues(res.cues);
      setTimingNotice(res.timingNotice);
      if (res.mode === 'audio_transcription' && res.transcript) {
        setText(res.transcript);
      }
      onTrackUsage(
        inputMode === 'audio' && audioFile ? audioFile.name : `${res.cues.length} caption cues`
      );
    } catch (err) {
      if (err instanceof ApiError && err.setupRequired) {
        setSetupMsg(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to generate captions.');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateCueText = (index: number, nextText: string) => {
    setCues((prev) =>
      prev.map((c, i) => (i === index ? { ...c, text: nextText } : c))
    );
  };

  const handleSave = () => {
    if (!srtOutput) return;
    onSaveProject({
      title: `Captions (${captionLang.toUpperCase()} · ${cues.length} cues)`,
      category: 'Captions',
      platform: 'Both',
      summary: cues.slice(0, 2).map((c) => c.text).join(' '),
      content: srtOutput,
      language: captionLang,
    });
    setSavedFlag(true);
  };

  return (
    <div className="space-y-6">
      <StudioHeader
        title={t.nav['caption-studio']}
        subtitle={t.toolDescriptions['caption-studio']}
      />

      <PrivacyNotice t={t} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-5 p-5 sm:p-6 rounded-2xl glass-panel space-y-5"
        >
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800">
            <button
              type="button"
              onClick={() => setInputMode('text')}
              className={`py-2 text-xs font-medium rounded-lg cursor-pointer ${
                inputMode === 'text' ? 'bg-violet-600/25 text-white' : 'text-slate-400'
              }`}
            >
              From text / script
            </button>
            <button
              type="button"
              onClick={() => setInputMode('audio')}
              className={`py-2 text-xs font-medium rounded-lg cursor-pointer ${
                inputMode === 'audio' ? 'bg-blue-600/25 text-white' : 'text-slate-400'
              }`}
            >
              From audio file
            </button>
          </div>

          {inputMode === 'text' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Spoken text or script
              </label>
              <textarea
                rows={7}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your dialogue in English, Hindi, or Gujarati to segment into timed SRT subtitles…"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-2">
                Upload audio clip
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="audio/mpeg,audio/mp3,audio/wav,audio/webm,audio/ogg,audio/mp4,audio/aac,audio/flac"
                onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              {!audioFile ? (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full py-10 px-4 rounded-xl border border-dashed border-slate-700 hover:border-blue-500/70 bg-slate-950/60 flex flex-col items-center justify-center text-center cursor-pointer"
                >
                  <Upload className="w-5 h-5 text-blue-400 mb-2" />
                  <span className="text-xs font-medium text-slate-200">
                    Choose audio file to transcribe
                  </span>
                  <span className="mt-1 text-[11px] text-slate-500">
                    MP3, WAV, M4A, WebM, OGG, FLAC · Max 18 MB
                  </span>
                </button>
              ) : (
                <div className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{audioFile.name}</p>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAudioFile(null);
                      if (fileRef.current) fileRef.current.value = '';
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                {t.common.language}
              </label>
              <select
                value={captionLang}
                onChange={(e) => setCaptionLang(e.target.value as Language)}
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
                Total duration (s, {t.common.optional})
              </label>
              <input
                type="number"
                min={0}
                max={3600}
                value={durationSec || ''}
                onChange={(e) => setDurationSec(Number(e.target.value) || 0)}
                placeholder="Auto"
                className="w-full px-3 py-2.5 text-sm font-mono tabular-nums rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div>
            <label className="flex justify-between text-xs font-semibold text-slate-200 mb-1.5">
              <span>Max words per cue</span>
              <span className="font-mono tabular-nums text-violet-300">{wordsPerCue} words</span>
            </label>
            <input
              type="range"
              min={3}
              max={12}
              value={wordsPerCue}
              onChange={(e) => setWordsPerCue(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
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
                <span>Processing captions…</span>
              </>
            ) : (
              <>
                <Subtitles className="w-4 h-4" />
                <span>{inputMode === 'audio' ? 'Transcribe & Format SRT' : 'Generate SRT Captions'}</span>
              </>
            )}
          </button>
        </form>

        <div className="xl:col-span-7 space-y-5">
          {cues.length === 0 ? (
            <EmptyState
              icon={<Subtitles className="w-5 h-5" />}
              title="SRT subtitles appear here"
              description="Paste a script or upload an audio clip to generate editable caption cues with exportable .SRT formatting."
            />
          ) : (
            <div className="p-5 sm:p-6 rounded-2xl glass-panel space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
                <div>
                  <p className="text-xs text-violet-300">
                    {cues.length} cues · {captionLang.toUpperCase()}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-white mt-0.5">
                    Subtitle Editor & SRT
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton
                    text={srtOutput}
                    label="Copy SRT"
                    copiedLabel={t.common.copied}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      triggerFileDownload(
                        `creatorx-captions-${captionLang}.srt`,
                        srtOutput,
                        'application/x-subrip;charset=utf-8'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white rounded-lg studio-gradient-btn cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export SRT</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    {savedFlag ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{savedFlag ? t.common.saved : t.common.saveToProjects}</span>
                  </button>
                </div>
              </div>

              {timingNotice && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300">
                  <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <p>{timingNotice}</p>
                </div>
              )}

              <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/80 border border-slate-800/80 rounded-xl bg-[#0A101E]/60">
                {cues.map((cue, idx) => (
                  <div key={cue.index} className="p-3.5 flex flex-col sm:flex-row gap-3 items-start">
                    <span className="font-mono text-[11px] tabular-nums text-violet-300 sm:w-44 shrink-0 pt-1">
                      {cue.start} → {cue.end}
                    </span>
                    <input
                      type="text"
                      value={cue.text}
                      onChange={(e) => updateCueText(idx, e.target.value)}
                      className="flex-1 w-full bg-transparent text-sm text-slate-100 focus:outline-none focus:bg-slate-900/70 px-2 py-1 rounded-md border border-transparent focus:border-slate-700"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
