import React, { useState } from 'react';
import {
  Check,
  Loader2,
  Save,
  Share2,
} from 'lucide-react';
import { Language, ProjectCategory, SocialKit } from '../types';
import { LANGUAGE_OPTIONS, TranslationStrings } from '../lib/i18n';
import { ApiError, generateSocialKit } from '../lib/api';
import {
  CopyButton,
  EmptyState,
  ErrorNotice,
  LoadingSkeleton,
  SetupBanner,
  StudioHeader,
} from '../components/ui/Controls';

export function SocialStudioPage({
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
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState<'Both' | 'YouTube' | 'Instagram'>('Both');
  const [tone, setTone] = useState('engaging');
  const [lang, setLang] = useState<Language>(language);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupMsg, setSetupMsg] = useState('');
  const [kit, setKit] = useState<SocialKit | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Describe your video or post topic first.');
      return;
    }
    setLoading(true);
    setError('');
    setSetupMsg('');
    setSavedFlag(false);
    try {
      const res = await generateSocialKit({
        topic: topic.trim(),
        platform,
        tone,
        language: lang,
      });
      setKit(res.kit);
      onTrackUsage(topic.trim());
    } catch (err) {
      if (err instanceof ApiError && err.setupRequired) {
        setSetupMsg(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to generate social kit.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fullText = kit
    ? [
        'YOUTUBE TITLES:',
        ...kit.youtubeTitles.map((x, i) => `${i + 1}. ${x}`),
        '',
        'YOUTUBE DESCRIPTION:',
        kit.youtubeDescription,
        '',
        'INSTAGRAM CAPTIONS:',
        ...kit.instagramCaptions.map((c, i) => `Option ${i + 1}:\n${c}`),
        '',
        'HASHTAGS:',
        kit.hashtags.join(' '),
        '',
        'CONTENT IDEAS:',
        ...kit.contentIdeas.map((x) => `- ${x}`),
      ].join('\n')
    : '';

  const handleSave = () => {
    if (!kit) return;
    onSaveProject({
      title: `Social Kit: ${topic.trim().slice(0, 42)}`,
      category: 'Social Kit',
      platform,
      summary: kit.youtubeTitles[0] || topic.trim(),
      content: fullText,
      language: lang,
    });
    setSavedFlag(true);
  };

  return (
    <div className="space-y-6">
      <StudioHeader
        title={t.nav['social-studio']}
        subtitle={t.toolDescriptions['social-studio']}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-4 p-5 sm:p-6 rounded-2xl glass-panel space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              Video or post topic
            </label>
            <textarea
              rows={4}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., 5 camera settings every beginner YouTuber should fix"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-2">
              Platform focus
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800">
              {(['Both', 'YouTube', 'Instagram'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  className={`py-2 text-xs font-medium rounded-lg cursor-pointer ${
                    platform === p ? 'bg-violet-600/25 text-white' : 'text-slate-400'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Tone
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              >
                <option value="engaging">Engaging</option>
                <option value="professional">Professional</option>
                <option value="funny and playful">Funny</option>
                <option value="inspirational">Inspirational</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                {t.common.language}
              </label>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Language)}
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel}
                  </option>
                ))}
              </select>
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
                <Share2 className="w-4 h-4" />
                <span>Generate Social Kit</span>
              </>
            )}
          </button>
        </form>

        <div className="xl:col-span-8 space-y-5">
          {loading ? (
            <div className="p-6 rounded-2xl glass-panel">
              <LoadingSkeleton rows={6} />
            </div>
          ) : !kit ? (
            <EmptyState
              icon={<Share2 className="w-5 h-5" />}
              title="Ready to package your upload"
              description="Generate high-click YouTube titles, SEO descriptions, Instagram captions, hashtags, follow-up ideas, and a recommended posting schedule."
            />
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-white">Launch Kit</h2>
                <div className="flex items-center gap-2">
                  <CopyButton
                    text={fullText}
                    label="Copy all"
                    copiedLabel={t.common.copied}
                  />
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl glass-panel space-y-3">
                  <h3 className="text-xs font-semibold text-violet-300">YouTube titles</h3>
                  <ul className="space-y-2">
                    {kit.youtubeTitles.map((title, i) => (
                      <li key={i} className="flex items-start justify-between gap-2 text-xs text-slate-200">
                        <span className="leading-relaxed">{title}</span>
                        <CopyButton
                          text={title}
                          label={t.common.copy}
                          copiedLabel={t.common.copied}
                          className="py-1 px-2 text-[10px]"
                        />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-xl glass-panel space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-blue-300">YouTube description</h3>
                    <CopyButton
                      text={kit.youtubeDescription}
                      label={t.common.copy}
                      copiedLabel={t.common.copied}
                      className="py-1 px-2 text-[10px]"
                    />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                    {kit.youtubeDescription}
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-xl glass-panel space-y-3">
                <h3 className="text-xs font-semibold text-violet-300">Instagram captions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {kit.instagramCaptions.map((cap, i) => (
                    <div
                      key={i}
                      className="flex flex-col justify-between gap-3 pt-2 border-t border-slate-800/80 md:border-t-0 md:pt-0"
                    >
                      <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                        {cap}
                      </p>
                      <CopyButton
                        text={cap}
                        label={t.common.copy}
                        copiedLabel={t.common.copied}
                        className="self-start py-1 px-2.5 text-[11px]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl glass-panel space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-slate-200">Hashtags</h3>
                    <CopyButton
                      text={kit.hashtags.join(' ')}
                      label={t.common.copy}
                      copiedLabel={t.common.copied}
                      className="py-1 px-2 text-[10px]"
                    />
                  </div>
                  <p className="text-xs text-blue-300 leading-relaxed">
                    {kit.hashtags.join(' ')}
                  </p>
                </div>

                <div className="p-5 rounded-xl glass-panel space-y-2.5">
                  <h3 className="text-xs font-semibold text-slate-200">Follow-up content ideas</h3>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                    {kit.contentIdeas.map((idea, i) => (
                      <li key={i} className="leading-relaxed">
                        {idea}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-5 rounded-xl glass-panel space-y-3">
                <h3 className="text-xs font-semibold text-slate-200">Posting plan</h3>
                <div className="divide-y divide-slate-800/80">
                  {kit.postingPlan.map((step, i) => (
                    <div
                      key={i}
                      className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="text-slate-200">
                        <span className="font-semibold text-violet-300">{step.day}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{step.platform}</span>
                        <span aria-hidden="true"> — </span>
                        <span className="text-slate-300">{step.action}</span>
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                        {step.bestTime}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
