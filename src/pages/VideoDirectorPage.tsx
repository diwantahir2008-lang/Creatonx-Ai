import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clapperboard,
  Download,
  Film,
  Info,
  Loader2,
  Music,
  Palette,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { Language, ProjectCategory, VideoDirectorPlan } from '../types';
import { TranslationStrings } from '../lib/i18n';
import { ApiError, analyzeVideoPlan, triggerFileDownload } from '../lib/api';
import {
  CopyButton,
  EmptyState,
  ErrorNotice,
  LoadingSkeleton,
  PrivacyNotice,
  SetupBanner,
  StudioHeader,
} from '../components/ui/Controls';

const EDITING_STYLES = [
  { id: 'cinematic', label: 'Cinematic', desc: 'Moody pacing, dramatic cuts, ambient risers' },
  { id: 'vlog', label: 'Vlog', desc: 'Energetic jump cuts, natural flow, story beats' },
  { id: 'funny', label: 'Funny', desc: 'Punch-in zooms, comedic timing, SFX hits' },
  { id: 'educational', label: 'Educational', desc: 'Clear structure, chapter callouts, clean visuals' },
  { id: 'professional_reel', label: 'Professional Reel', desc: 'Fast 0–3s hook, crisp captions, high retention' },
];

export function VideoDirectorPage({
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
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [durationSec, setDurationSec] = useState<number>(60);
  const [style, setStyle] = useState<string>('cinematic');
  const [goal, setGoal] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupMsg, setSetupMsg] = useState('');
  const [result, setResult] = useState<{
    analysisMode: 'actual_video' | 'brief_only';
    fileNotice: string;
    fileName: string | null;
    plan: VideoDirectorPlan;
  } | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFilePick = (picked: File | null) => {
    if (!picked) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
    setError('');
    setSavedFlag(false);
  };

  const handleRemoveFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !goal.trim()) {
      setError('Upload a raw video file or describe your desired editing plan.');
      return;
    }
    setLoading(true);
    setError('');
    setSetupMsg('');
    setSavedFlag(false);

    try {
      const response = await analyzeVideoPlan({
        file,
        style,
        goal: goal.trim(),
        language,
        durationSec,
      });
      setResult({
        analysisMode: response.analysisMode,
        fileNotice: response.fileNotice,
        fileName: response.fileName,
        plan: response.plan,
      });
      onTrackUsage(file ? file.name : `${style} editing plan`);
    } catch (err) {
      if (err instanceof ApiError && err.setupRequired) {
        setSetupMsg(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to analyze video.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatPlanText = (plan: VideoDirectorPlan): string => {
    const lines = [
      `CREATORX AI — Editing Plan (${style})`,
      '',
      `Summary: ${plan.summary}`,
      `Hook Strategy: ${plan.hookStrategy}`,
      `Music Mood: ${plan.musicMood}`,
      `Pacing Notes: ${plan.pacingNotes}`,
      `Color & Effects: ${plan.colorAndEffects}`,
      '',
      'Recommended Scene Order:',
      ...plan.recommendedSceneOrder.map((s, i) => `${i + 1}. ${s}`),
      '',
      'Timestamp Timeline:',
      ...plan.timeline.map(
        (seg) =>
          `[${seg.start} - ${seg.end}] ${seg.segmentTitle}\n  Action: ${seg.action}\n  Transition: ${seg.transition}\n  Caption: ${seg.captionOverlay}\n  Effect/Audio: ${seg.effectOrAudio}`
      ),
    ];
    return lines.join('\n');
  };

  const handleExportTxt = () => {
    if (!result) return;
    triggerFileDownload(
      `creatorx-editing-plan-${style}.txt`,
      formatPlanText(result.plan),
      'text/plain;charset=utf-8'
    );
  };

  const handleExportJson = () => {
    if (!result) return;
    triggerFileDownload(
      `creatorx-editing-plan-${style}.json`,
      JSON.stringify(result, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handleSave = () => {
    if (!result) return;
    onSaveProject({
      title: result.fileName ? `Edit Plan: ${result.fileName}` : `Edit Plan (${style})`,
      category: 'Video Edit',
      platform: style === 'professional_reel' ? 'Instagram' : 'Both',
      summary: result.plan.summary,
      content: formatPlanText(result.plan),
      language,
    });
    setSavedFlag(true);
  };

  const fileSizeMb = file ? (file.size / (1024 * 1024)).toFixed(1) : null;
  const exceedsInlineLimit = Boolean(file && file.size > 18 * 1024 * 1024);

  return (
    <div className="space-y-6">
      <StudioHeader
        title={t.nav['video-director']}
        subtitle={t.toolDescriptions['video-director']}
      />

      <PrivacyNotice t={t} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Input Form Column */}
        <form
          onSubmit={handleAnalyze}
          className="xl:col-span-5 p-5 sm:p-6 rounded-2xl glass-panel space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-2">
              Raw video clip ({t.common.optional})
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/x-matroska,video/x-msvideo,video/ogg"
              onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
              className="hidden"
            />
            {!file ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped && dropped.type.startsWith('video/')) {
                    handleFilePick(dropped);
                  }
                }}
                className="w-full py-8 px-4 rounded-xl border border-dashed border-slate-700 hover:border-violet-500/70 bg-slate-950/60 hover:bg-slate-900/60 transition-colors flex flex-col items-center justify-center text-center cursor-pointer"
              >
                <Upload className="w-5 h-5 text-violet-400 mb-2" />
                <span className="text-xs font-medium text-slate-200">
                  Click or drop video file
                </span>
                <span className="mt-1 text-[11px] text-slate-500">
                  MP4, WebM, MOV, MKV, AVI · Under 18 MB for direct frame analysis
                </span>
              </button>
            ) : (
              <div className="space-y-3">
                {previewUrl && (
                  <video
                    src={previewUrl}
                    controls
                    onLoadedMetadata={(e) => {
                      const d = e.currentTarget.duration;
                      if (Number.isFinite(d) && d > 0) setDurationSec(Math.round(d));
                    }}
                    className="w-full max-h-56 rounded-xl bg-black border border-slate-800"
                  />
                )}
                <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-800">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{file.name}</p>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      {fileSizeMb} MB · {durationSec}s
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                    aria-label="Remove video"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {exceedsInlineLimit && (
                  <div className="flex items-start gap-2 text-[11px] text-amber-300 leading-relaxed">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      Clip exceeds 18 MB. The server will build an editing plan from your brief
                      instead of inspecting video frames directly.
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-2">
              Editing style
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EDITING_STYLES.map((opt) => {
                const active = style === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStyle(opt.id)}
                    className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'border-violet-500/70 bg-violet-600/15 text-white'
                        : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <p className="text-xs font-semibold">{opt.label}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Desired editing direction
              </label>
              <textarea
                rows={4}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="Describe your target audience, energy, key moments to highlight, or pacing preferences…"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Duration (sec)
              </label>
              <input
                type="number"
                min={5}
                max={3600}
                value={durationSec}
                onChange={(e) => setDurationSec(Math.max(5, Number(e.target.value) || 60))}
                className="w-full px-3 py-2.5 text-sm font-mono tabular-nums rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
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
                <span>{t.common.generating}</span>
              </>
            ) : (
              <>
                <Clapperboard className="w-4 h-4" />
                <span>Generate Editing Plan</span>
              </>
            )}
          </button>
        </form>

        {/* Output Timeline Column */}
        <div className="xl:col-span-7 space-y-5">
          {loading ? (
            <div className="p-6 rounded-2xl glass-panel space-y-4">
              <p className="text-xs text-slate-300">
                Building timestamped editing sequence…
              </p>
              <LoadingSkeleton rows={5} />
            </div>
          ) : !result ? (
            <EmptyState
              icon={<Film className="w-5 h-5" />}
              title="Ready to direct your edit"
              description="Upload a raw clip or write your brief, pick an editing style, and generate a timestamp-based cut sheet with transitions, captions, and music direction."
            />
          ) : (
            <div className="p-5 sm:p-6 rounded-2xl glass-panel space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-violet-300">
                    {result.analysisMode === 'actual_video'
                      ? 'Direct video frame analysis'
                      : 'Generated from editing brief'}
                    {result.fileName ? ` · ${result.fileName}` : ''}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-white">
                    Editing Blueprint
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton
                    text={formatPlanText(result.plan)}
                    label={t.common.copy}
                    copiedLabel={t.common.copied}
                  />
                  <button
                    type="button"
                    onClick={handleExportTxt}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>TXT</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-violet-600/25 border border-violet-500/40 text-violet-100 hover:bg-violet-600/35 cursor-pointer whitespace-nowrap"
                  >
                    {savedFlag ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.common.saved}</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>{t.common.saveToProjects}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {result.fileNotice && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <p>{result.fileNotice}</p>
                </div>
              )}

              <p className="text-sm text-slate-200 leading-relaxed">{result.plan.summary}</p>

              {/* Key Direction Metadata Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-slate-800/70 rounded-xl overflow-hidden border border-slate-800/80">
                <div className="bg-[#0A101E] p-4 space-y-1">
                  <p className="text-[11px] font-medium text-slate-400">Hook Strategy</p>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {result.plan.hookStrategy}
                  </p>
                </div>
                <div className="bg-[#0A101E] p-4 space-y-1">
                  <p className="text-[11px] font-medium text-slate-400 inline-flex items-center gap-1">
                    <Music className="w-3 h-3" /> Music Mood
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {result.plan.musicMood}
                  </p>
                </div>
                <div className="bg-[#0A101E] p-4 space-y-1">
                  <p className="text-[11px] font-medium text-slate-400 inline-flex items-center gap-1">
                    <Palette className="w-3 h-3" /> Color & Effects
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {result.plan.colorAndEffects}
                  </p>
                </div>
              </div>

              {/* Visual Timeline Track Bar */}
              {result.plan.timeline.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-slate-200">
                    Timeline sequence ({result.plan.timeline.length} cuts)
                  </h3>
                  <div className="flex gap-1.5 overflow-x-auto pb-2">
                    {result.plan.timeline.map((seg, idx) => (
                      <div
                        key={idx}
                        className="min-w-[130px] flex-1 p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 hover:border-violet-500/40 transition-colors"
                      >
                        <p className="text-[11px] font-mono tabular-nums text-violet-300">
                          {seg.start} – {seg.end}
                        </p>
                        <p className="mt-1 text-xs font-medium text-white truncate">
                          {seg.segmentTitle}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Detailed Cut List */}
                  <div className="divide-y divide-slate-800/80 border border-slate-800/80 rounded-xl overflow-hidden bg-[#0A101E]/60">
                    {result.plan.timeline.map((seg, idx) => (
                      <div
                        key={idx}
                        className="p-4 flex flex-col sm:flex-row gap-3 sm:gap-5 hover:bg-slate-800/25 transition-colors"
                      >
                        <div className="sm:w-28 shrink-0">
                          <p className="font-mono text-xs font-medium tabular-nums text-blue-300">
                            {seg.start} – {seg.end}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Cut {idx + 1}
                          </p>
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <p className="text-sm font-semibold text-white">{seg.segmentTitle}</p>
                          <p className="text-xs text-slate-300 leading-relaxed">{seg.action}</p>
                          <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400">
                            <span>
                              <strong className="text-slate-300">Transition:</strong>{' '}
                              {seg.transition}
                            </span>
                            <span>
                              <strong className="text-slate-300">Caption:</strong>{' '}
                              {seg.captionOverlay}
                            </span>
                            <span>
                              <strong className="text-slate-300">Audio/FX:</strong>{' '}
                              {seg.effectOrAudio}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Scene Order */}
              {result.plan.recommendedSceneOrder?.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <h3 className="text-xs font-semibold text-slate-200">
                    Recommended scene order
                  </h3>
                  <ol className="space-y-1.5 text-xs text-slate-300 list-decimal list-inside">
                    {result.plan.recommendedSceneOrder.map((step, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
