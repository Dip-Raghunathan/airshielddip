import React from 'react';
import {
  MapPin,
  Wind,
  Thermometer,
  Droplets,
  Sun,
  ShieldAlert,
  Users,
  RefreshCw,
} from 'lucide-react';
import { FamilyProfile, MonitoringStation } from '../types/aeroshield';
import { WHO_SAFE_PM25_24H } from '../data/stations';
import { TranslationBundle } from '../data/i18n';

interface StationOverviewProps {
  stations: MonitoringStation[];
  activeStation: MonitoringStation;
  onSelectStation: (stationId: string) => void;
  profile: FamilyProfile;
  onOpenProfile: () => void;
  liveSource?: 'open-meteo' | 'offline-baseline' | null;
  isLoadingLive?: boolean;
  onRefreshLive?: () => void;
  t: TranslationBundle;
}

function getAqiBadgeStyle(band: MonitoringStation['band']) {
  switch (band) {
    case 'severe':
      return {
        label: 'Severe',
        textClass: 'text-rose-800',
        bgClass: 'bg-rose-50 border-rose-200',
        barClass: 'bg-rose-700',
      };
    case 'very-poor':
      return {
        label: 'Very Poor',
        textClass: 'text-amber-800',
        bgClass: 'bg-amber-50 border-amber-200',
        barClass: 'bg-amber-600',
      };
    case 'poor':
      return {
        label: 'Poor',
        textClass: 'text-amber-700',
        bgClass: 'bg-amber-50/70 border-amber-200',
        barClass: 'bg-amber-500',
      };
    default:
      return {
        label: 'Moderate',
        textClass: 'text-teal-800',
        bgClass: 'bg-teal-50 border-teal-200',
        barClass: 'bg-teal-600',
      };
  }
}

export const StationOverview: React.FC<StationOverviewProps> = ({
  stations,
  activeStation,
  onSelectStation,
  profile,
  onOpenProfile,
  liveSource,
  isLoadingLive,
  onRefreshLive,
  t,
}) => {
  const whoMultiple = (activeStation.pm25 / WHO_SAFE_PM25_24H).toFixed(1);
  const aqiMeta = getAqiBadgeStyle(activeStation.band);
  const whoBarPct = Math.min(100, Math.round((activeStation.pm25 / 320) * 100));

  const profileSummaryParts: string[] = [`${profile.familySize} members`];
  if (profile.hasInfants) profileSummaryParts.push('Infant');
  if (profile.hasSeniors) profileSummaryParts.push('Senior');
  if (profile.conditions.length > 0) profileSummaryParts.push(profile.conditions[0]);

  return (
    <section aria-label="Station air quality intelligence" className="space-y-4">
      {/* Top Station Picker & Family Profile Context Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
          <label
            htmlFor="station-select"
            className="text-xs font-medium text-slate-500 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <MapPin className="w-4 h-4 text-teal-700" aria-hidden="true" />
            <span>{t.hero.stationLabel}</span>
          </label>
          <select
            id="station-select"
            value={activeStation.id}
            onChange={(e) => onSelectStation(e.target.value)}
            className="w-full sm:w-auto min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer"
          >
            {stations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.city} (AQI {s.aqi})
              </option>
            ))}
          </select>
          <div className="text-xs text-slate-500 truncate">
            {activeStation.region} · {activeStation.grapLevel}
            {liveSource === 'open-meteo' ? ' · Live Open-Meteo' : ''}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onRefreshLive && (
            <button
              type="button"
              onClick={onRefreshLive}
              disabled={isLoadingLive}
              aria-label="Refresh live AQI"
              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-teal-700 ${isLoadingLive ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{isLoadingLive ? 'Updating...' : 'Live Sync'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenProfile}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-medium flex items-center justify-between sm:justify-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>{t.hero.editFamily}:</span>
            </span>
            <span className="text-slate-600 font-normal">
              {profileSummaryParts.join(' · ')}
            </span>
          </button>
        </div>
      </div>

      {/* Main Telemetry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Primary AQI & WHO Comparison Card */}
        <div
          aria-live="polite"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {activeStation.name} · {activeStation.city}
                </p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-slate-900 tabular-nums">
                    {activeStation.aqi}
                  </span>
                  <span className="text-sm font-semibold text-slate-600">
                    AQI · <span className={aqiMeta.textClass}>{aqiMeta.label}</span>
                  </span>
                </div>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-xs text-slate-500">PM2.5 / PM10</div>
                <div className="text-base font-mono font-semibold text-slate-900 mt-0.5">
                  {activeStation.pm25} / {activeStation.pm10}
                  <span className="text-xs font-normal text-slate-500 ml-1">µg/m³</span>
                </div>
              </div>
            </div>

            {/* WHO 15 µg/m³ Multiplier Bar */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-600 font-medium">{t.hero.whoComparison}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {whoMultiple}× safe limit
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="PM2.5 level relative to WHO 24-hour safe limit"
                aria-valuemin={0}
                aria-valuemax={320}
                aria-valuenow={Math.min(320, activeStation.pm25)}
                className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${aqiMeta.barClass}`}
                  style={{ width: `${whoBarPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Meteorological Strip */}
          <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <Thermometer className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <div className="tabular-nums">
                <div className="text-slate-400">Temp</div>
                <div className="font-mono font-semibold text-slate-900">{activeStation.tempC}°C</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Wind className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <div className="tabular-nums">
                <div className="text-slate-400">Wind</div>
                <div className="font-mono font-semibold text-slate-900">{activeStation.windKmh} km/h</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Droplets className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <div className="tabular-nums">
                <div className="text-slate-400">Humidity</div>
                <div className="font-mono font-semibold text-slate-900">{activeStation.humidityPct}%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Thermal Inversion & GRAP Advisory Card */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Inversion State */}
            <div className={`rounded-xl border p-4 ${activeStation.inversionActive ? 'bg-amber-50/50 border-amber-200' : 'bg-teal-50/50 border-teal-200'}`}>
              <div className="text-xs font-medium text-slate-500">
                {t.hero.mixingHeight} · <span className="font-mono tabular-nums">{activeStation.mixingLayerM}m</span>
              </div>
              <div className="mt-1.5 text-sm font-semibold text-slate-900">
                {activeStation.inversionActive
                  ? t.hero.inversionActive
                  : t.hero.inversionClear}
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                {activeStation.inversionActive
                  ? 'Cold surface air pins tailpipe and biomass plumes under 250m until midday sun heats the ground.'
                  : 'Vertical convective lift is helping dilute surface smoke across a deeper air column.'}
              </p>
            </div>

            {/* Daytime Solar Mixing Window */}
            <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-4">
              <div className="text-xs font-medium text-teal-800 flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.hero.solarWindow}</span>
              </div>
              <div className="mt-1.5 text-base font-mono font-semibold text-slate-900 tabular-nums">
                {activeStation.solarWindowStart} – {activeStation.solarWindowEnd}
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Best daily window for a crisp 15-minute cross-ventilation flush and damp floor mopping.
              </p>
            </div>
          </div>

          {/* GRAP Level & Advisory */}
          <div className="pt-3 border-t border-slate-100 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-xs font-medium text-slate-500">
                {t.hero.grapStatus} · <span className="text-slate-800 font-semibold">{activeStation.grapLevel}</span>
              </div>
              <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                {activeStation.grapAdvisory}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
