import React, { useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { HealthStatus, Language, UserPreferences } from '../types';
import { LANGUAGE_OPTIONS, TranslationStrings } from '../lib/i18n';
import { PrivacyNotice, StudioHeader } from '../components/ui/Controls';

export function SettingsPage({
  prefs,
  language,
  health,
  t,
  onSavePrefs,
  onLanguageChange,
  onClearAllData,
}: {
  prefs: UserPreferences;
  language: Language;
  health: HealthStatus | null;
  t: TranslationStrings;
  onSavePrefs: (next: UserPreferences) => void;
  onLanguageChange: (lang: Language) => void;
  onClearAllData: () => void;
}) {
  const [creatorName, setCreatorName] = useState(prefs.creatorName);
  const [channelNiche, setChannelNiche] = useState(prefs.channelNiche);
  const [defaultPlatform, setDefaultPlatform] = useState(prefs.defaultPlatform);
  const [savedFlag, setSavedFlag] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePrefs({
      ...prefs,
      creatorName: creatorName.trim() || 'Creator',
      channelNiche: channelNiche.trim(),
      defaultPlatform,
      defaultLanguage: language,
    });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1800);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <StudioHeader
        title={t.nav.settings}
        subtitle="Personalize your workspace language, creator defaults, and local storage."
      />

      <form onSubmit={handleSave} className="p-6 rounded-2xl glass-panel space-y-5">
        <h2 className="text-sm font-semibold text-white">Creator preferences</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Display name
            </label>
            <input
              type="text"
              value={creatorName}
              onChange={(e) => setCreatorName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Channel niche
            </label>
            <input
              type="text"
              value={channelNiche}
              onChange={(e) => setChannelNiche(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.common.language}
            </label>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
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
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Default platform
            </label>
            <select
              value={defaultPlatform}
              onChange={(e) =>
                setDefaultPlatform(e.target.value as 'YouTube' | 'Instagram' | 'Both')
              }
              className="w-full px-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
            >
              <option value="Both">YouTube & Instagram</option>
              <option value="YouTube">YouTube</option>
              <option value="Instagram">Instagram</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white rounded-lg studio-gradient-btn cursor-pointer"
        >
          {savedFlag && <Check className="w-3.5 h-3.5" />}
          <span>{savedFlag ? 'Preferences saved' : 'Save preferences'}</span>
        </button>
      </form>

      {/* AI Connection Notice (no key inputs) */}
      <div className="p-6 rounded-2xl glass-panel space-y-2">
        <h2 className="text-sm font-semibold text-white">Server AI integration</h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          {health?.aiConfigured
            ? 'Server-side AI services are connected and ready across Video Director, Script Writer, Thumbnail Studio, Voiceover Studio, Caption Studio, Social Studio, and Content Planner.'
            : 'Some AI actions require server-side configuration. When unavailable, tools display a setup-required notice instead of generating placeholder results.'}
        </p>
      </div>

      <PrivacyNotice t={t} />

      {/* Local Data Reset */}
      <div className="p-6 rounded-2xl glass-panel space-y-3">
        <h2 className="text-sm font-semibold text-white">Local workspace data</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          Projects, content calendar items, activity history, and usage counts are stored only in
          this browser. Clearing removes them permanently.
        </p>
        {confirmClear ? (
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onClearAllData();
                setConfirmClear(false);
              }}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
            >
              Confirm delete all local data
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="px-3 py-2 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              {t.common.cancel}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-rose-500/35 text-rose-300 hover:bg-rose-950/30 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear local workspace data</span>
          </button>
        )}
      </div>
    </div>
  );
}
