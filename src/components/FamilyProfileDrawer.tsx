import React, { useEffect, useRef } from 'react';
import { X, Users, Check } from 'lucide-react';
import {
  CommuteMode,
  FamilyProfile,
  PurifierOwnership,
  RespiratoryCondition,
} from '../types/aeroshield';

interface FamilyProfileDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: FamilyProfile;
  onChangeProfile: (next: FamilyProfile) => void;
}

const CONDITION_OPTIONS: { value: RespiratoryCondition; label: string }[] = [
  { value: 'asthma', label: 'Asthma' },
  { value: 'bronchitis', label: 'Bronchitis' },
  { value: 'copd', label: 'COPD' },
  { value: 'rhinitis', label: 'Allergic Rhinitis' },
];

const COMMUTE_OPTIONS: { value: CommuteMode; label: string }[] = [
  { value: 'metro', label: 'Metro / Rail' },
  { value: 'carpool', label: 'Carpool' },
  { value: 'wfh', label: 'Work from Home' },
  { value: 'solo', label: 'Solo Car / Bike' },
];

const PURIFIER_OPTIONS: { value: PurifierOwnership; label: string }[] = [
  { value: 'none', label: 'No Purifier Yet' },
  { value: 'diy_cr', label: 'DIY Corsi-Rosenthal Box' },
  { value: 'single_hepa', label: '1 HEPA Purifier' },
  { value: 'multi_hepa', label: 'Multi-Room HEPA' },
];

export const FamilyProfileDrawer: React.FC<FamilyProfileDrawerProps> = ({
  open,
  onClose,
  profile,
  onChangeProfile,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const toggleCondition = (cond: RespiratoryCondition) => {
    const exists = profile.conditions.includes(cond);
    const nextConditions = exists
      ? profile.conditions.filter((c) => c !== cond)
      : [...profile.conditions, cond];
    onChangeProfile({ ...profile, conditions: nextConditions });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="family-profile-title"
    >
      <button
        type="button"
        aria-label="Close family profile backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs cursor-default"
      />
      <div className="relative z-10 w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col justify-between overflow-y-auto">
        <div className="p-5 sm:p-6 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-teal-700" aria-hidden="true" />
              <div>
                <h2 id="family-profile-title" className="text-lg font-display font-bold text-slate-900">
                  Family Vulnerability Profile
                </h2>
                <p className="text-xs text-slate-500">
                  Personalizes every diurnal routine, lung calculation, and GenAI answer.
                </p>
              </div>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close family profile"
              className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Family Size */}
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="family-size-range" className="font-semibold text-slate-800">
                Household Members
              </label>
              <span className="font-mono font-semibold text-teal-800 tabular-nums">
                {profile.familySize} {profile.familySize === 1 ? 'person' : 'people'}
              </span>
            </div>
            <input
              id="family-size-range"
              type="range"
              min={1}
              max={10}
              value={profile.familySize}
              onChange={(e) =>
                onChangeProfile({ ...profile, familySize: Number(e.target.value) })
              }
              className="w-full aeroshield-slider"
            />
          </div>

          {/* Vulnerable Age Groups */}
          <div className="space-y-2.5">
            <div className="text-sm font-semibold text-slate-800">
              Sensitive Age Groups at Home
            </div>
            <button
              type="button"
              aria-pressed={profile.hasInfants}
              onClick={() => onChangeProfile({ ...profile, hasInfants: !profile.hasInfants })}
              className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
                profile.hasInfants
                  ? 'bg-teal-50/70 border-teal-300 text-slate-900'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <div>
                <div className="text-sm font-medium">Infants or Toddlers (0–5 yrs)</div>
                <div className="text-xs text-slate-500">Higher breathing rate near floor dust</div>
              </div>
              <span
                aria-hidden="true"
                className={`w-6 h-6 rounded-md flex items-center justify-center ${
                  profile.hasInfants ? 'bg-teal-700 text-white' : 'border border-slate-300'
                }`}
              >
                {profile.hasInfants && <Check className="w-4 h-4" />}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={profile.hasSeniors}
              onClick={() => onChangeProfile({ ...profile, hasSeniors: !profile.hasSeniors })}
              className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
                profile.hasSeniors
                  ? 'bg-teal-50/70 border-teal-300 text-slate-900'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <div>
                <div className="text-sm font-medium">Elderly Seniors (65+ yrs)</div>
                <div className="text-xs text-slate-500">Elevated cardiopulmonary sensitivity</div>
              </div>
              <span
                aria-hidden="true"
                className={`w-6 h-6 rounded-md flex items-center justify-center ${
                  profile.hasSeniors ? 'bg-teal-700 text-white' : 'border border-slate-300'
                }`}
              >
                {profile.hasSeniors && <Check className="w-4 h-4" />}
              </span>
            </button>
          </div>

          {/* Respiratory Vulnerabilities */}
          <div>
            <div className="text-sm font-semibold text-slate-800 mb-2">
              Respiratory Sensitivities
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CONDITION_OPTIONS.map((opt) => {
                const selected = profile.conditions.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleCondition(opt.value)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                      selected
                        ? 'bg-teal-50 border-teal-300 text-teal-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Default Commute */}
          <div>
            <div className="text-sm font-semibold text-slate-800 mb-2">
              Primary Daily Commute
            </div>
            <div className="grid grid-cols-2 gap-2">
              {COMMUTE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={profile.defaultCommute === opt.value}
                  onClick={() => onChangeProfile({ ...profile, defaultCommute: opt.value })}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium text-center transition-colors cursor-pointer ${
                    profile.defaultCommute === opt.value
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Purifier Ownership */}
          <div>
            <div className="text-sm font-semibold text-slate-800 mb-2">
              Indoor Air Purifier Setup
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PURIFIER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={profile.purifierOwnership === opt.value}
                  onClick={() => onChangeProfile({ ...profile, purifierOwnership: opt.value })}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium text-center transition-colors cursor-pointer ${
                    profile.purifierOwnership === opt.value
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-slate-100 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Apply Profile to Shield & Impact
          </button>
        </div>
      </div>
    </div>
  );
};
