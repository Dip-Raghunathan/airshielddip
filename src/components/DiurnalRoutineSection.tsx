import React, { useState } from 'react';
import { Sparkles, Clock, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { RoutineSlot } from '../types/aeroshield';
import { TranslationBundle } from '../data/i18n';

interface DiurnalRoutineSectionProps {
  slots: RoutineSlot[];
  summaryNote: string | null;
  isRegenerating: boolean;
  errorMsg: string | null;
  onRegenerate: (focusNote: string) => void;
  t: TranslationBundle;
}

function getToneIndicator(tone: RoutineSlot['riskTone']) {
  if (tone === 'high') {
    return {
      text: 'text-rose-800',
      surface: 'bg-rose-50 border-rose-200',
    };
  }
  if (tone === 'safe') {
    return {
      text: 'text-teal-800',
      surface: 'bg-teal-50 border-teal-200',
    };
  }
  return {
    text: 'text-amber-800',
    surface: 'bg-amber-50 border-amber-200',
  };
}

export const DiurnalRoutineSection: React.FC<DiurnalRoutineSectionProps> = ({
  slots,
  summaryNote,
  isRegenerating,
  errorMsg,
  onRegenerate,
  t,
}) => {
  const [focusNote, setFocusNote] = useState('');
  const [completedSlots, setCompletedSlots] = useState<Record<string, boolean>>({});

  const toggleSlotDone = (key: string) => {
    setCompletedSlots((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section aria-label="Dynamic Diurnal Smog-Wave Daily Routine" className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="max-w-2xl">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
            {t.routine.heading}
          </h2>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
            {t.routine.subheading}
          </p>
          {summaryNote && (
            <p
              role="status"
              aria-live="polite"
              className="mt-2.5 text-sm font-medium text-teal-800 bg-teal-50/70 border border-teal-200 rounded-xl px-3.5 py-2"
            >
              {summaryNote}
            </p>
          )}
        </div>

        {/* GenAI Regeneration Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 lg:w-[440px] shrink-0">
          <input
            type="text"
            value={focusNote}
            onChange={(e) => setFocusNote(e.target.value)}
            placeholder={t.routine.focusPlaceholder}
            aria-label="Special household context for today"
            className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          <button
            type="button"
            disabled={isRegenerating}
            onClick={() => onRegenerate(focusNote)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-teal-400 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isRegenerating ? (
              <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isRegenerating ? t.routine.regenerating : t.routine.regenerateBtn}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 5 Time Slots List */}
      <div className="mt-5 divide-y divide-slate-100">
        {slots.map((slot, index) => {
          const tone = getToneIndicator(slot.riskTone);
          const isDone = Boolean(completedSlots[slot.key]);

          return (
            <div
              key={slot.key}
              className={`py-5 first:pt-1 last:pb-1 transition-opacity ${
                isDone ? 'opacity-65' : 'opacity-100'
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* Time & Status Column */}
                <div className="lg:col-span-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 tabular-nums">
                    <span>0{index + 1}.</span>
                    <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    <span>{slot.timeWindow}</span>
                  </div>
                  <h3 className="text-base font-display font-semibold text-slate-900">
                    {slot.title}
                  </h3>
                  <div className="mt-0.5 text-xs font-semibold">
                    <span className={`inline-block px-2.5 py-0.5 rounded-md border ${tone.surface} ${tone.text}`}>
                      {slot.statusLabel}
                    </span>
                  </div>
                </div>

                {/* Guidance & Family Adaptation */}
                <div className="lg:col-span-6 space-y-2">
                  <p className="text-sm text-slate-700 leading-relaxed">{slot.guidance}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <span className="font-semibold text-slate-800">Household focus: </span>
                    {slot.familyAdaptation}
                  </p>
                </div>

                {/* Action Checklist & Completion Toggle */}
                <div className="lg:col-span-3 flex flex-col justify-between gap-3">
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {slot.actionChecklist.map((step, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-teal-700 font-bold mt-0.5" aria-hidden="true">·</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    aria-pressed={isDone}
                    onClick={() => toggleSlotDone(slot.key)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 self-start lg:self-end cursor-pointer ${
                      isDone
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isDone ? 'Completed Today' : 'Mark Complete'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
