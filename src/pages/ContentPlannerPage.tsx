import React, { useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { CalendarItem, Language } from '../types';
import { TranslationStrings, WEEKDAYS } from '../lib/i18n';
import { ApiError, generateWeeklyPlan } from '../lib/api';
import { createId } from '../lib/storage';
import {
  EmptyState,
  ErrorNotice,
  SetupBanner,
  StudioHeader,
} from '../components/ui/Controls';

export function ContentPlannerPage({
  language,
  defaultNiche,
  items,
  t,
  onUpdateItems,
  onTrackUsage,
}: {
  language: Language;
  defaultNiche: string;
  items: CalendarItem[];
  t: TranslationStrings;
  onUpdateItems: (next: CalendarItem[]) => void;
  onTrackUsage: (label: string) => void;
}) {
  const [niche, setNiche] = useState(defaultNiche);
  const [goal, setGoal] = useState('Consistent growth across YouTube and Reels');
  const [frequency, setFrequency] = useState('5 posts per week');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupMsg, setSetupMsg] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Idea' | 'Draft' | 'Completed'>('All');

  // Manual quick-add state
  const [addTitle, setAddTitle] = useState('');
  const [addDay, setAddDay] = useState(0);
  const [addPlatform, setAddPlatform] = useState<'YouTube' | 'Instagram' | 'Both'>('YouTube');
  const [addFormat, setAddFormat] = useState<'Long Video' | 'Reel' | 'Short' | 'Carousel'>('Reel');

  const dayNames = WEEKDAYS[language] || WEEKDAYS.en;

  const handleGenerateWeek = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!niche.trim()) {
      setError('Enter your channel niche to generate a weekly plan.');
      return;
    }
    setLoading(true);
    setError('');
    setSetupMsg('');
    try {
      const res = await generateWeeklyPlan({
        niche: niche.trim(),
        goal: goal.trim(),
        frequency,
        language,
      });
      const mapped: CalendarItem[] = res.items.map((item) => ({
        id: createId('cal'),
        dayIndex: Math.min(6, Math.max(0, Number(item.dayIndex) || 0)),
        title: item.title,
        platform: item.platform,
        format: item.format,
        hook: item.hook,
        notes: item.notes,
        status: 'Idea',
      }));
      onUpdateItems([...items, ...mapped]);
      onTrackUsage(`${mapped.length}-post week (${niche.trim()})`);
    } catch (err) {
      if (err instanceof ApiError && err.setupRequired) {
        setSetupMsg(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to generate calendar.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addTitle.trim()) return;
    const next: CalendarItem = {
      id: createId('cal'),
      dayIndex: addDay,
      title: addTitle.trim(),
      platform: addPlatform,
      format: addFormat,
      hook: '',
      notes: '',
      status: 'Draft',
    };
    onUpdateItems([...items, next]);
    setAddTitle('');
  };

  const cycleStatus = (id: string) => {
    const order: Array<CalendarItem['status']> = ['Idea', 'Draft', 'Completed'];
    onUpdateItems(
      items.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = order[(order.indexOf(item.status) + 1) % order.length];
        return { ...item, status: nextStatus };
      })
    );
  };

  const handleDelete = (id: string) => {
    onUpdateItems(items.filter((item) => item.id !== id));
  };

  const filteredItems =
    statusFilter === 'All'
      ? items
      : items.filter((item) => item.status === statusFilter);

  return (
    <div className="space-y-6">
      <StudioHeader
        title={t.nav['content-planner']}
        subtitle={t.toolDescriptions['content-planner']}
      />

      {/* AI Generator + Quick Add Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <form
          onSubmit={handleGenerateWeek}
          className="xl:col-span-7 p-5 rounded-2xl glass-panel space-y-4"
        >
          <h2 className="text-xs font-semibold text-slate-200">
            Generate weekly AI plan
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="Channel niche"
              className="px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Weekly goal"
              className="px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-violet-500"
            >
              <option value="3 posts per week">3 posts / week</option>
              <option value="5 posts per week">5 posts / week</option>
              <option value="7 daily posts">7 daily posts</option>
            </select>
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
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white rounded-lg studio-gradient-btn cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{t.common.generating}</span>
              </>
            ) : (
              <>
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Build Weekly Calendar</span>
              </>
            )}
          </button>
        </form>

        <form
          onSubmit={handleQuickAdd}
          className="xl:col-span-5 p-5 rounded-2xl glass-panel space-y-3"
        >
          <h2 className="text-xs font-semibold text-slate-200">Add idea manually</h2>
          <input
            type="text"
            value={addTitle}
            onChange={(e) => setAddTitle(e.target.value)}
            placeholder="Video or Reel idea title…"
            className="w-full px-3 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={addDay}
              onChange={(e) => setAddDay(Number(e.target.value))}
              className="px-2 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              {dayNames.map((d, idx) => (
                <option key={d} value={idx}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={addPlatform}
              onChange={(e) =>
                setAddPlatform(e.target.value as 'YouTube' | 'Instagram' | 'Both')
              }
              className="px-2 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              <option value="YouTube">YouTube</option>
              <option value="Instagram">Instagram</option>
              <option value="Both">Both</option>
            </select>
            <select
              value={addFormat}
              onChange={(e) =>
                setAddFormat(
                  e.target.value as 'Long Video' | 'Reel' | 'Short' | 'Carousel'
                )
              }
              className="px-2 py-2 text-xs rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              <option value="Reel">Reel</option>
              <option value="Short">Short</option>
              <option value="Long Video">Long Video</option>
              <option value="Carousel">Carousel</option>
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add to week</span>
          </button>
        </form>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/90 border border-slate-800">
          {(['All', 'Idea', 'Draft', 'Completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                statusFilter === status
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {status === 'All'
                ? t.common.all
                : status === 'Idea'
                ? t.common.idea
                : status === 'Draft'
                ? t.common.draft
                : t.common.completed}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-400 tabular-nums">
          {filteredItems.length} scheduled item{filteredItems.length === 1 ? '' : 's'}
        </p>
      </div>

      {/* Weekly 7-Day Grid */}
      {items.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="w-5 h-5" />}
          title="Your week is open"
          description="Generate a 7-day plan with AI or add your first idea above to track posts from Idea to Draft to Completed."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {dayNames.map((day, idx) => {
            const dayItems = filteredItems.filter((i) => i.dayIndex === idx);
            return (
              <div
                key={day}
                className="rounded-xl border border-slate-800/80 bg-[#0A101E]/75 p-3 space-y-2.5 min-h-[200px]"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-800/70">
                  <span className="text-xs font-semibold text-white">{day}</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">
                    {dayItems.length}
                  </span>
                </div>

                {dayItems.length === 0 ? (
                  <p className="text-[11px] text-slate-600 pt-2">No posts</p>
                ) : (
                  dayItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-lg bg-slate-950/90 border border-slate-800/90 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium text-slate-100 leading-snug">
                          {item.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="text-slate-600 hover:text-rose-400 shrink-0 cursor-pointer"
                          aria-label="Delete item"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {item.platform} · {item.format}
                      </p>
                      {item.hook && (
                        <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                          {item.hook}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => cycleStatus(item.id)}
                        className="inline-flex items-center gap-1.5 text-[11px] font-medium text-violet-300 hover:text-white cursor-pointer"
                      >
                        {item.status === 'Completed' ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Circle className="w-3 h-3 text-slate-500" />
                        )}
                        <span>{item.status}</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
