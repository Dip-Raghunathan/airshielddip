import React from 'react';
import { ShieldCheck, CigaretteOff, Wind, TreePine, Check } from 'lucide-react';
import {
  CommuteMode,
  FamilyProfile,
  ImpactInputs,
  ImpactResults,
  MonitoringStation,
} from '../types/aeroshield';
import { TranslationBundle } from '../data/i18n';

interface ImpactCalculatorSectionProps {
  station: MonitoringStation;
  profile: FamilyProfile;
  inputs: ImpactInputs;
  results: ImpactResults;
  onChangeInputs: (next: ImpactInputs) => void;
  t: TranslationBundle;
}

const FILTRATION_OPTIONS: { value: ImpactInputs['filtration']; label: string }[] = [
  { value: 'none', label: 'No Filter' },
  { value: 'diy_cr', label: 'DIY Corsi-Rosenthal' },
  { value: 'hepa', label: 'True HEPA Purifier' },
];

const COMMUTE_OPTIONS: { value: CommuteMode; label: string }[] = [
  { value: 'wfh', label: 'Work from Home' },
  { value: 'metro', label: 'Metro / Rail' },
  { value: 'carpool', label: 'Carpool (3+)' },
  { value: 'solo', label: 'Solo Drive' },
];

export const ImpactCalculatorSection: React.FC<ImpactCalculatorSectionProps> = ({
  station,
  profile,
  inputs,
  results,
  onChangeInputs,
  t,
}) => {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (results.readinessScore / 100) * circumference;

  return (
    <section aria-label="Direct Impact and Exposure Calculator" className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
              {t.impact.heading}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {t.impact.subheading}
            </p>
          </div>
          <div className="text-xs text-slate-500 tabular-nums shrink-0">
            Calibrated for <span className="font-semibold text-slate-800">{profile.familySize} family members</span> · Outdoor PM2.5{' '}
            <span className="font-mono font-semibold text-slate-900">{station.pm25} µg/m³</span>
          </div>
        </div>

        {/* Interactive Controls + Readiness Score Split */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-8 space-y-5">
            {/* Sliders Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label htmlFor="shielded-hours" className="font-medium text-slate-800">
                    Peak Smog Hours Shielded Indoors
                  </label>
                  <span className="font-mono font-semibold text-teal-800 tabular-nums">
                    {inputs.shieldedHours} hrs/day
                  </span>
                </div>
                <input
                  id="shielded-hours"
                  type="range"
                  min={1}
                  max={14}
                  value={inputs.shieldedHours}
                  onChange={(e) =>
                    onChangeInputs({ ...inputs, shieldedHours: Number(e.target.value) })
                  }
                  className="w-full aeroshield-slider"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
                  <span>1 hr</span>
                  <span>8 hrs</span>
                  <span>14 hrs</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label htmlFor="commute-distance" className="font-medium text-slate-800">
                    One-Way Daily Commute Distance
                  </label>
                  <span className="font-mono font-semibold text-teal-800 tabular-nums">
                    {inputs.oneWayDistanceKm} km
                  </span>
                </div>
                <input
                  id="commute-distance"
                  type="range"
                  min={2}
                  max={40}
                  value={inputs.oneWayDistanceKm}
                  onChange={(e) =>
                    onChangeInputs({ ...inputs, oneWayDistanceKm: Number(e.target.value) })
                  }
                  className="w-full aeroshield-slider"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
                  <span>2 km</span>
                  <span>20 km</span>
                  <span>40 km</span>
                </div>
              </div>
            </div>

            {/* Filtration Segmented Control */}
            <div>
              <div className="text-sm font-medium text-slate-800 mb-2">
                Indoor Air Filtration Method
              </div>
              <div role="group" aria-label="Indoor Air Filtration Method" className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                {FILTRATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={inputs.filtration === opt.value}
                    onClick={() => onChangeInputs({ ...inputs, filtration: opt.value })}
                    className={`min-h-[42px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
                      inputs.filtration === opt.value
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Transit Choice Segmented Control */}
            <div>
              <div className="text-sm font-medium text-slate-800 mb-2">
                Daily Transit Choice
              </div>
              <div role="group" aria-label="Daily Transit Choice" className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl">
                {COMMUTE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={inputs.commute === opt.value}
                    onClick={() => onChangeInputs({ ...inputs, commute: opt.value })}
                    className={`min-h-[42px] px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
                      inputs.commute === opt.value
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cleaning, Sealing & Exhaust Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <button
                type="button"
                aria-pressed={inputs.wetMopping}
                onClick={() => onChangeInputs({ ...inputs, wetMopping: !inputs.wetMopping })}
                className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  inputs.wetMopping
                    ? 'bg-teal-50/70 border-teal-300 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">Wet-Mop Cleaning</div>
                  <div className="text-xs text-slate-500">Instead of dry broom sweeping</div>
                </div>
                <span
                  aria-hidden="true"
                  className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                    inputs.wetMopping ? 'bg-teal-700 text-white' : 'border border-slate-300 bg-white'
                  }`}
                >
                  {inputs.wetMopping && <Check className="w-4 h-4" />}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={inputs.draftSealed}
                onClick={() => onChangeInputs({ ...inputs, draftSealed: !inputs.draftSealed })}
                className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  inputs.draftSealed
                    ? 'bg-teal-50/70 border-teal-300 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">Crevices & Drafts Sealed</div>
                  <div className="text-xs text-slate-500">Window tracks & door stoppers</div>
                </div>
                <span
                  aria-hidden="true"
                  className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                    inputs.draftSealed ? 'bg-teal-700 text-white' : 'border border-slate-300 bg-white'
                  }`}
                >
                  {inputs.draftSealed && <Check className="w-4 h-4" />}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={Boolean(inputs.kitchenExhaust)}
                onClick={() =>
                  onChangeInputs({ ...inputs, kitchenExhaust: !inputs.kitchenExhaust })
                }
                className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  inputs.kitchenExhaust
                    ? 'bg-teal-50/70 border-teal-300 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">Kitchen Exhaust</div>
                  <div className="text-xs text-slate-500">Vent cooking fumes</div>
                </div>
                <span
                  aria-hidden="true"
                  className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                    inputs.kitchenExhaust ? 'bg-teal-700 text-white' : 'border border-slate-300 bg-white'
                  }`}
                >
                  {inputs.kitchenExhaust && <Check className="w-4 h-4" />}
                </span>
              </button>
            </div>
          </div>

          {/* Right Readiness Score Ring */}
          <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center gap-4">
              <div className="relative w-24 h-24 shrink-0" role="status" aria-label={`Clean Air Shield Readiness ${results.readinessScore} out of 100`}>
                <svg aria-hidden="true" className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-display font-bold text-slate-900 tabular-nums">
                    {results.readinessScore}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">/ 100</span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {t.impact.readinessTitle}
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Estimated indoor bedroom PM2.5:{' '}
                  <span className="font-mono font-semibold text-teal-800 tabular-nums">
                    ~{results.indoorEstimatedPm25} µg/m³
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200 space-y-2">
              {results.readinessTips.map((tip, idx) => (
                <p key={idx} className="text-xs text-slate-600 leading-relaxed">
                  · {tip}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Tangible Output Metrics Strip */}
        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{t.impact.pmAvoided}</span>
              <ShieldCheck className="w-4 h-4 text-teal-700" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-display font-bold text-slate-900 tabular-nums">
              {results.pm25AvoidedUg.toLocaleString()}{' '}
              <span className="text-sm font-mono font-normal text-slate-500">µg</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Kept out of family alveolar lungs today
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{t.impact.cigarettesAvoided}</span>
              <CigaretteOff className="w-4 h-4 text-teal-700" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-display font-bold text-slate-900 tabular-nums">
              {results.passiveCigarettesAvoided}{' '}
              <span className="text-sm font-normal text-slate-500">cigs</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Berkeley Earth particulate equivalence
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{t.impact.emissionsSpared}</span>
              <Wind className="w-4 h-4 text-teal-700" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-display font-bold text-slate-900 tabular-nums">
              {results.tailpipeEmissionsSparedG}{' '}
              <span className="text-sm font-mono font-normal text-slate-500">g</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Localized road exhaust prevented
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{t.impact.treeRelief}</span>
              <TreePine className="w-4 h-4 text-teal-700" aria-hidden="true" />
            </div>
            <div className="mt-2 text-2xl font-display font-bold text-slate-900 tabular-nums">
              {results.treeReliefEquivalent}{' '}
              <span className="text-sm font-normal text-slate-500">tree-days</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Neighborhood foliage filtration relief
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
