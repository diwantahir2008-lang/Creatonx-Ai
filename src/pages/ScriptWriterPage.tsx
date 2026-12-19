import React, { useState } from 'react';
import {
  Check,
  Download,
  FileText,
  Loader2,
  RefreshCw,
  Save,
} from 'lucide-react';
import { GeneratedScript, Language, ProjectCategory } from '../types';
import { LANGUAGE_OPTIONS, TranslationStrings } from '../lib/i18n';
import { ApiError, generateScript, triggerFileDownload } from '../lib/api';
import {
  CopyButton,
  EmptyState,
  ErrorNotice,
  LoadingSkeleton,
  SetupBanner,
  StudioHeader,
} from '../components/ui/Controls';

const FORMATS = [
  { id: 'youtube_video', label: 'YouTube Video' },
  { id: 'instagram_reel', label: 'Instagram Reel' },
  { id: 'youtube_short', label: 'YouTube Short' },
];

const STYLES = [
  { id: 'storytelling', label: 'Storytelling' },
  { id: 'educational', label: 'Educational' },
  { id: 'motivational', label: 'Motivational' },
];

export function ScriptWriterPage({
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
  const [format, setFormat] = useState('youtube_video');
  const [style, setStyle] = useState('educational');
  const [scriptLang, setScriptLang] = useState<Language>(language);
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('');
  const [duration, setDuration] = useState('5 minutes');
  const [extraNotes, setExtraNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupMsg, setSetupMsg] = useState('');
  const [result, setResult] = useState<GeneratedScript | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const runGenerate = async () => {
    if (!topic.trim()) {
      setError('Enter your video topic to write a script.');
      return;
    }
    setLoading(true);
    setError('');
    setSetupMsg('');
    setSavedFlag(false);
    try {
      const data = await generateScript({
        format,
        style,
        topic: topic.trim(),
        audience: audience.trim(),
        duration,
        language: scriptLang,
        extraNotes: extraNotes.trim(),
      });
      setResult(data.script);
      onTrackUsage(topic.trim());
    } catch (err) {
      if (err instanceof ApiError && err.setupRequired) {
        setSetupMsg(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to generate script.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runGenerate();
  };

  const handleSave = () => {
    if (!result) return;
    onSaveProject({
      title: result.headlines[0] || `Script: ${topic.trim()}`,
      category: 'Script',
      platform: format === 'instagram_reel' ? 'Instagram' : 'YouTube',
      summary: `${format.replace('_', ' ')} · ${style} · ${result.estimatedDuration}`,
      content: result.fullScript,
      language: scriptLang,
    });
    setSavedFlag(true);
  };

  return (
    <div className="space-y-6">
      <StudioHeader
        title={t.nav['script-writer']}
        subtitle={t.toolDescriptions['script-writer']}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 p-5 sm:p-6 rounded-2xl glass-panel space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-2">
              Format
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFormat(f.id);
                    if (f.id === 'youtube_video') setDuration('5 minutes');
                    else setDuration('60 seconds');
                  }}
                  className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
                    format === f.id
                      ? 'bg-violet-600/25 text-white border border-violet-500/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-2">
              Content style
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStyle(s.id)}
                  className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    style === s.id
                      ? 'bg-blue-600/25 text-white border border-blue-500/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              Topic or idea
            </label>
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., How to stay consistent on YouTube while working a full-time job"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                {t.common.language}
              </label>
              <select
                value={scriptLang}
                onChange={(e) => setScriptLang(e.target.value as Language)}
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
                Target length
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              Target audience ({t.common.optional})
            </label>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g., Beginner creators in India, ages 18–30"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              Extra direction ({t.common.optional})
            </label>
            <textarea
              rows={2}
              value={extraNotes}
              onChange={(e) => setExtraNotes(e.target.value)}
              placeholder="Mention a specific story, product, or CTA…"
              className="w-full px-3.5 py-2.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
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
                <span>{t.common.generating}</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>Write Script</span>
              </>
            )}
          </button>
        </form>

        <div className="xl:col-span-7 space-y-5">
          {loading ? (
            <div className="p-6 rounded-2xl glass-panel space-y-4">
              <p className="text-xs text-slate-300">Writing your script, hooks, and headlines…</p>
              <LoadingSkeleton rows={6} />
            </div>
          ) : !result ? (
            <EmptyState
              icon={<FileText className="w-5 h-5" />}
              title="No script yet"
              description="Choose a format, style, and language on the left to generate hooks, headlines, structured dialogue beats, visual cues, and a full ready-to-record script."
            />
          ) : (
            <div className="p-5 sm:p-6 rounded-2xl glass-panel space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
                <div>
                  <p className="text-xs text-violet-300">
                    {format.replace('_', ' ')} · {style} · {result.estimatedDuration}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-white mt-0.5">
                    Generated Script
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={runGenerate}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t.common.regenerate}</span>
                  </button>
                  <CopyButton
                    text={result.fullScript}
                    label={t.common.copy}
                    copiedLabel={t.common.copied}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      triggerFileDownload(
                        `creatorx-script-${format}.txt`,
                        result.fullScript
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>TXT</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-violet-600/25 border border-violet-500/40 text-violet-100 hover:bg-violet-600/35 cursor-pointer"
                  >
                    {savedFlag ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{savedFlag ? t.common.saved : t.common.saveToProjects}</span>
                  </button>
                </div>
              </div>

              {/* Headlines & Hooks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-200">Headlines</h3>
                  <ul className="space-y-2">
                    {result.headlines.map((h, i) => (
                      <li
                        key={i}
                        className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 text-xs text-slate-200 flex items-start justify-between gap-2"
                      >
                        <span className="leading-relaxed">{h}</span>
                        <CopyButton
                          text={h}
                          label={t.common.copy}
                          copiedLabel={t.common.copied}
                          className="py-1 px-2 text-[10px]"
                        />
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-200">Opening hooks</h3>
                  <ul className="space-y-2">
                    {result.hooks.map((h, i) => (
                      <li
                        key={i}
                        className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 text-xs text-slate-200 flex items-start justify-between gap-2"
                      >
                        <span className="leading-relaxed">{h}</span>
                        <CopyButton
                          text={h}
                          label={t.common.copy}
                          copiedLabel={t.common.copied}
                          className="py-1 px-2 text-[10px]"
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Structured Sections */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-200">Scene-by-scene script</h3>
                <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800/80 bg-[#0A101E]/60 overflow-hidden">
                  {result.sections.map((sec, idx) => (
                    <div key={idx} className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-violet-300">{sec.label}</p>
                        <span className="font-mono text-[11px] tabular-nums text-slate-500">
                          {sec.timestamp}
                        </span>
                      </div>
                      <p className="text-sm text-slate-100 leading-relaxed whitespace-pre-line">
                        {sec.spokenText}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Visual cue: {sec.visualCue}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Call to Action */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-blue-300">Call to action</p>
                  <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                    {result.callToAction}
                  </p>
                </div>
                <CopyButton
                  text={result.callToAction}
                  label={t.common.copy}
                  copiedLabel={t.common.copied}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
