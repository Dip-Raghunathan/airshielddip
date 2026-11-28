import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Shield } from 'lucide-react';
import { CleanAirHack } from '../types/aeroshield';
import { TranslationBundle } from '../data/i18n';

interface HacksLabSectionProps {
  hacks: CleanAirHack[];
  activeHacks: Record<string, boolean>;
  onToggleHack: (hackId: string) => void;
  t: TranslationBundle;
}

export const HacksLabSection: React.FC<HacksLabSectionProps> = ({
  hacks,
  activeHacks,
  onToggleHack,
  t,
}) => {
  const [expandedId, setExpandedId] = useState<string>(hacks[0]?.id ?? 'corsi-rosenthal');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section aria-label="Frugal Indoor Clean-Air Hacks Lab" className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
          {t.hacks.heading}
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          {t.hacks.subheading}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {hacks.map((hack) => {
          const isExpanded = expandedId === hack.id;
          const isActive = Boolean(activeHacks[hack.id]);
          const imgFailed = Boolean(failedImages[hack.id]);

          return (
            <article
              key={hack.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
            >
              {/* Daylight Editorial Visual */}
              <div className="aspect-[4/3] w-full bg-slate-100 relative overflow-hidden">
                {!imgFailed ? (
                  <img
                    src={hack.imageUrl}
                    alt={`${hack.title} indoor clean air setup`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [hack.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-teal-50 p-6 text-center">
                    <Shield className="w-10 h-10 text-teal-700 mb-2" aria-hidden="true" />
                    <span className="text-sm font-semibold text-slate-800">{hack.title}</span>
                  </div>
                )}
              </div>

              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  {/* Quiet Unboxed Inline Metadata */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                    <span>{hack.costEstimate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{hack.setupTime}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-teal-800 font-semibold">{hack.efficacyRating}</span>
                  </div>

                  <h3 className="mt-2 text-lg font-display font-bold text-slate-900">
                    {hack.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {hack.tagline}
                  </p>
                </div>

                {/* Expandable Protocol & Science */}
                {isExpanded && (
                  <div className="pt-4 border-t border-slate-100 space-y-4 text-sm">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                        {t.hacks.materialsTitle}
                      </h4>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                        {hack.materials.map((mat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-teal-700 font-bold" aria-hidden="true">·</span>
                            <span>{mat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                        {t.hacks.stepsTitle}
                      </h4>
                      <ol className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {hack.steps.map((step, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-mono font-semibold text-teal-800 tabular-nums">
                              0{i + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
                      <div>
                        <span className="font-semibold text-slate-900">
                          {t.hacks.mechanismTitle}:{' '}
                        </span>
                        <span className="text-slate-600 leading-relaxed">{hack.mechanism}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-200">
                        <span className="font-semibold text-amber-800">
                          {t.hacks.mythTitle}:{' '}
                        </span>
                        <span className="text-slate-700 leading-relaxed">{hack.mythBuster}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Card Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedId(isExpanded ? '' : hack.id)}
                    className="min-h-[44px] px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{isExpanded ? 'Hide Guide' : 'View Full Guide'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onToggleHack(hack.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isActive ? t.hacks.activeInHome : t.hacks.markActive}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
