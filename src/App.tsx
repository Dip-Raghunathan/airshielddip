import { useEffect, useMemo, useState } from 'react';
import {
  Shield,
  BarChart3,
  Wrench,
  Users,
  MessageSquare,
  Globe,
} from 'lucide-react';
import {
  AqiBand,
  CommunityPost,
  FamilyProfile,
  ImpactInputs,
  LanguageCode,
  MonitoringStation,
  PledgeCategory,
  RoutineSlot,
} from './types/aeroshield';
import { buildDiurnalCurve, MONITORING_STATIONS } from './data/stations';
import { CLEAN_AIR_HACKS } from './data/hacks';
import { TRANSLATIONS } from './data/i18n';
import { calculateImpact } from './utils/impactMath';
import { buildPersonalizedRoutine } from './utils/routineEngine';
import { StationOverview } from './components/StationOverview';
import { DiurnalSmogChart } from './components/DiurnalSmogChart';
import { DiurnalRoutineSection } from './components/DiurnalRoutineSection';
import { ImpactCalculatorSection } from './components/ImpactCalculatorSection';
import { HacksLabSection } from './components/HacksLabSection';
import { CommunityWallSection } from './components/CommunityWallSection';
import { FamilyProfileDrawer } from './components/FamilyProfileDrawer';
import { AssistantDrawer } from './components/AssistantDrawer';

type ActiveSection = 'shield' | 'impact' | 'hacks' | 'community';

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [activeSection, setActiveSection] = useState<ActiveSection>('shield');
  const [stationId, setStationId] = useState<string>(MONITORING_STATIONS[0].id);

  const [familyProfile, setFamilyProfile] = useState<FamilyProfile>({
    familySize: 4,
    hasInfants: true,
    hasSeniors: true,
    conditions: ['asthma'],
    defaultCommute: 'metro',
    purifierOwnership: 'diy_cr',
  });

  const [impactInputs, setImpactInputs] = useState<ImpactInputs>({
    shieldedHours: 10,
    filtration: 'diy_cr',
    commute: 'metro',
    oneWayDistanceKm: 14,
    wetMopping: true,
    draftSealed: true,
    kitchenExhaust: false,
  });

  const [activeHacks, setActiveHacks] = useState<Record<string, boolean>>({
    'corsi-rosenthal': true,
    'wet-mopping': true,
    'draft-sealing': true,
    'kitchen-exhaust': false,
  });

  const [customRoutineSlots, setCustomRoutineSlots] = useState<RoutineSlot[] | null>(null);
  const [routineSummaryNote, setRoutineSummaryNote] = useState<string | null>(null);
  const [isRegeneratingRoutine, setIsRegeneratingRoutine] = useState(false);
  const [routineError, setRoutineError] = useState<string | null>(null);

  const [profileOpen, setProfileOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);
  const [activeRegionalShields, setActiveRegionalShields] = useState<number>(14820);
  const [communityLoading, setCommunityLoading] = useState<boolean>(true);
  const [liveReading, setLiveReading] = useState<{
    locationId: string;
    aqi: number;
    pm25: number;
    pm10: number;
    temperature: number;
    humidity: number;
    windSpeed: number;
    isInversionActive: boolean;
    severity: string;
    healthAdvisory: string;
    source: 'open-meteo' | 'offline-baseline';
  } | null>(null);
  const [isLoadingLiveAqi, setIsLoadingLiveAqi] = useState<boolean>(false);
  const [networkNotice, setNetworkNotice] = useState<string | null>(null);

  const t = TRANSLATIONS[language];

  const baseStation = useMemo(
    () =>
      MONITORING_STATIONS.find((s) => s.id === stationId) ?? MONITORING_STATIONS[0],
    [stationId]
  );

  const activeStation: MonitoringStation = useMemo(() => {
    if (!liveReading || liveReading.locationId !== baseStation.id) {
      return baseStation;
    }
    const band: AqiBand =
      liveReading.severity === 'hazardous' || liveReading.severity === 'severe'
        ? 'severe'
        : liveReading.severity === 'verypoor'
        ? 'very-poor'
        : liveReading.severity === 'poor'
        ? 'poor'
        : 'moderate';

    return {
      ...baseStation,
      aqi: liveReading.aqi,
      band,
      pm25: liveReading.pm25,
      pm10: liveReading.pm10,
      tempC: liveReading.temperature,
      humidityPct: liveReading.humidity,
      windKmh: liveReading.windSpeed,
      inversionActive: liveReading.isInversionActive,
      grapAdvisory: liveReading.healthAdvisory || baseStation.grapAdvisory,
      hourlyCurve: buildDiurnalCurve(
        liveReading.pm25,
        liveReading.isInversionActive ? 1.0 : 0.65
      ),
    };
  }, [baseStation, liveReading]);

  const fetchLiveAqi = async (targetLocationId: string) => {
    setIsLoadingLiveAqi(true);
    setNetworkNotice(null);
    try {
      const res = await fetch(`/api/aqi?locationId=${encodeURIComponent(targetLocationId)}`);
      if (!res.ok) {
        setNetworkNotice('Showing verified offline station baseline while live sync reconnects.');
        return;
      }
      const data = await res.json();
      if (data && typeof data.aqi === 'number') {
        setLiveReading(data);
      }
    } catch {
      setNetworkNotice('Showing verified offline station baseline while live sync reconnects.');
    } finally {
      setIsLoadingLiveAqi(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch(`/api/aqi?locationId=${encodeURIComponent(stationId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data && typeof data.aqi === 'number') {
          setLiveReading(data);
          setNetworkNotice(null);
        } else {
          setNetworkNotice('Showing verified offline station baseline while live sync reconnects.');
        }
      })
      .catch(() => {
        if (active) {
          setNetworkNotice('Showing verified offline station baseline while live sync reconnects.');
        }
      });
    return () => {
      active = false;
    };
  }, [stationId]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = t.dir;
  }, [language, t.dir]);

  const baselineRoutineSlots = useMemo(
    () => buildPersonalizedRoutine(activeStation, familyProfile),
    [activeStation, familyProfile]
  );

  const displayedRoutineSlots = customRoutineSlots ?? baselineRoutineSlots;

  const impactResults = useMemo(
    () => calculateImpact(activeStation, familyProfile, impactInputs),
    [activeStation, familyProfile, impactInputs]
  );

  // Fetch initial community wall posts from backend
  useEffect(() => {
    let active = true;
    fetch('/api/community')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.posts)) {
          setCommunityPosts(data.posts);
        }
        if (typeof data.activeRegionalShields === 'number') {
          setActiveRegionalShields(data.activeRegionalShields);
        }
      })
      .catch(() => {
        if (active) {
          setNetworkNotice('Community feed is currently offline; you can still use Defense Shield & Impact Lens.');
        }
      })
      .finally(() => {
        if (active) setCommunityLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectStation = (nextId: string) => {
    setStationId(nextId);
    setCustomRoutineSlots(null);
    setRoutineSummaryNote(null);
    setRoutineError(null);
  };

  const handleProfileChange = (nextProfile: FamilyProfile) => {
    setFamilyProfile(nextProfile);
    setCustomRoutineSlots(null);
    setRoutineSummaryNote(null);
    setImpactInputs((prev) => ({
      ...prev,
      commute: nextProfile.defaultCommute,
      filtration:
        nextProfile.purifierOwnership === 'none'
          ? 'none'
          : nextProfile.purifierOwnership === 'diy_cr'
          ? 'diy_cr'
          : 'hepa',
    }));
  };

  const handleToggleHack = (hackId: string) => {
    setActiveHacks((prev) => {
      const nextVal = !prev[hackId];
      if (hackId === 'wet-mopping') {
        setImpactInputs((inp) => ({ ...inp, wetMopping: nextVal }));
      } else if (hackId === 'draft-sealing') {
        setImpactInputs((inp) => ({ ...inp, draftSealed: nextVal }));
      } else if (hackId === 'kitchen-exhaust') {
        setImpactInputs((inp) => ({ ...inp, kitchenExhaust: nextVal }));
      } else if (hackId === 'corsi-rosenthal') {
        setImpactInputs((inp) => ({
          ...inp,
          filtration: nextVal ? 'diy_cr' : 'none',
        }));
      }
      return { ...prev, [hackId]: nextVal };
    });
  };

  const handleRegenerateRoutine = async (focusNote: string) => {
    setIsRegeneratingRoutine(true);
    setRoutineError(null);
    try {
      const response = await fetch('/api/routine/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          station: activeStation,
          familyProfile,
          language,
          focusNote,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not regenerate routine right now.');
      }
      if (Array.isArray(data.slots) && data.slots.length > 0) {
        setCustomRoutineSlots(data.slots);
        setRoutineSummaryNote(typeof data.summaryNote === 'string' ? data.summaryNote : null);
      } else {
        throw new Error('Unexpected routine format received.');
      }
    } catch (err) {
      setRoutineError(
        err instanceof Error ? err.message : 'Unable to reach Gemini routine service.'
      );
    } finally {
      setIsRegeneratingRoutine(false);
    }
  };

  const handleCheerPost = async (postId: string) => {
    const target = communityPosts.find((p) => p.id === postId);
    if (!target) return;
    const action = target.cheeredByMe ? 'uncheer' : 'cheer';

    // Optimistic update
    setCommunityPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              cheers: Math.max(0, p.cheers + (action === 'cheer' ? 1 : -1)),
              cheeredByMe: action === 'cheer',
            }
          : p
      )
    );

    try {
      const res = await fetch(`/api/community/${encodeURIComponent(postId)}/cheer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        const updated = await res.json();
        setCommunityPosts((prev) =>
          prev.map((p) => (p.id === postId ? { ...p, cheers: updated.cheers } : p))
        );
      }
    } catch {
      // Keep UI responsive
    }
  };

  const handleSubmitPost = async (payload: {
    author: string;
    neighborhood: string;
    city: string;
    category: PledgeCategory;
    message: string;
    impactNote: string;
  }): Promise<boolean> => {
    try {
      const res = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (data.post) {
        setCommunityPosts((prev) => [data.post, ...prev]);
      }
      if (typeof data.activeRegionalShields === 'number') {
        setActiveRegionalShields(data.activeRegionalShields);
      }
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div dir={t.dir} className="min-h-screen flex flex-col bg-[#F8FAFB] text-slate-900 pb-20 md:pb-10">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-teal-700 focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      {/* Top Bar Contract: 1 row, 3 separated zones on desktop */}
      <header className="bg-white border-b border-slate-200 md:sticky md:top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#main-content"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('shield');
            }}
            className="text-xl font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            AeroShield
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              aria-current={activeSection === 'shield' ? 'page' : undefined}
              onClick={() => setActiveSection('shield')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'shield'
                  ? 'border-teal-700 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {t.nav.shield}
            </button>
            <button
              type="button"
              aria-current={activeSection === 'impact' ? 'page' : undefined}
              onClick={() => setActiveSection('impact')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'impact'
                  ? 'border-teal-700 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {t.nav.impact}
            </button>
            <button
              type="button"
              aria-current={activeSection === 'hacks' ? 'page' : undefined}
              onClick={() => setActiveSection('hacks')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'hacks'
                  ? 'border-teal-700 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {t.nav.hacks}
            </button>
            <button
              type="button"
              aria-current={activeSection === 'community' ? 'page' : undefined}
              onClick={() => setActiveSection('community')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'community'
                  ? 'border-teal-700 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {t.nav.community}
            </button>
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="py-1 border-b-2 border-transparent hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.profile}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>{t.nav.askAi}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6 focus:outline-none">
        {/* Workspace Toolbar: Dual-Lens Switcher + Regional Language Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Dual-Lens Primary Toggle */}
          <div
            role="tablist"
            aria-label="Dual-lens assistant switcher"
            className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-xl self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'shield'}
              onClick={() => setActiveSection('shield')}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'shield'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.hero.defenseLens}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'impact'}
              onClick={() => setActiveSection('impact')}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'impact'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.hero.impactLens}
            </button>
          </div>

          {/* Regional Language Switcher */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Globe className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <div role="group" aria-label="Language selection" className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-xl">
              {(['en', 'hi', 'bn'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={language === code}
                  onClick={() => setLanguage(code)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    language === code
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {TRANSLATIONS[code].nativeLabel}
                </button>
              ))}
            </div>
          </div>
        </div>

        {networkNotice && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-3"
          >
            <span>{networkNotice}</span>
            <button
              type="button"
              onClick={() => void fetchLiveAqi(stationId)}
              className="font-semibold underline hover:text-amber-950 shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Always show Station Intelligence Selector at top of Shield & Impact views */}
        {(activeSection === 'shield' || activeSection === 'impact') && (
          <StationOverview
            stations={MONITORING_STATIONS}
            activeStation={activeStation}
            onSelectStation={handleSelectStation}
            profile={familyProfile}
            onOpenProfile={() => setProfileOpen(true)}
            liveSource={liveReading?.locationId === activeStation.id ? liveReading.source : null}
            isLoadingLive={isLoadingLiveAqi}
            onRefreshLive={() => void fetchLiveAqi(activeStation.id)}
            t={t}
          />
        )}

        {/* Defense Lens View */}
        {activeSection === 'shield' && (
          <div className="space-y-6">
            <DiurnalSmogChart
              curve={activeStation.hourlyCurve}
              title={t.routine.diurnalTitle}
              note={t.routine.diurnalNote}
            />
            <DiurnalRoutineSection
              slots={displayedRoutineSlots}
              summaryNote={routineSummaryNote}
              isRegenerating={isRegeneratingRoutine}
              errorMsg={routineError}
              onRegenerate={handleRegenerateRoutine}
              t={t}
            />
          </div>
        )}

        {/* Impact Lens View */}
        {activeSection === 'impact' && (
          <ImpactCalculatorSection
            station={activeStation}
            profile={familyProfile}
            inputs={impactInputs}
            results={impactResults}
            onChangeInputs={setImpactInputs}
            t={t}
          />
        )}

        {/* Frugal Clean-Air Hacks Lab View */}
        {activeSection === 'hacks' && (
          <HacksLabSection
            hacks={CLEAN_AIR_HACKS}
            activeHacks={activeHacks}
            onToggleHack={handleToggleHack}
            t={t}
          />
        )}

        {/* Community Wall View */}
        {activeSection === 'community' && (
          <CommunityWallSection
            posts={communityPosts}
            activeRegionalShields={activeRegionalShields}
            activeCity={activeStation.city}
            isLoading={communityLoading}
            onCheer={handleCheerPost}
            onSubmitPost={handleSubmitPost}
            t={t}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-t border-slate-200/80 mt-10">
        <span>AeroShield · Family Winter Smog & Urban Clean-Air Assistant</span>
        <span>WHO 24h PM2.5 Benchmark: 15 µg/m³ · Environmental Lifestyle Hygiene Guidance</span>
      </footer>

      {/* Mobile Bottom Tab Bar (Thumb Zone, <15% viewport height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 h-14 grid grid-cols-4 items-center"
      >
        <button
          type="button"
          onClick={() => setActiveSection('shield')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            activeSection === 'shield' ? 'text-teal-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <Shield className="w-5 h-5" aria-hidden="true" />
          <span className="text-[10px] tracking-tight truncate max-w-[76px]">
            {t.nav.shield}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('impact')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            activeSection === 'impact' ? 'text-teal-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <BarChart3 className="w-5 h-5" aria-hidden="true" />
          <span className="text-[10px] tracking-tight truncate max-w-[76px]">
            {t.nav.impact}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('hacks')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            activeSection === 'hacks' ? 'text-teal-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <Wrench className="w-5 h-5" aria-hidden="true" />
          <span className="text-[10px] tracking-tight truncate max-w-[76px]">
            {t.nav.hacks}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('community')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            activeSection === 'community' ? 'text-teal-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <Users className="w-5 h-5" aria-hidden="true" />
          <span className="text-[10px] tracking-tight truncate max-w-[76px]">
            {t.nav.community}
          </span>
        </button>
      </nav>

      {/* Drawers */}
      <FamilyProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={familyProfile}
        onChangeProfile={handleProfileChange}
      />

      <AssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        station={activeStation}
        profile={familyProfile}
        impactResults={impactResults}
        t={t}
      />
    </div>
  );
}
