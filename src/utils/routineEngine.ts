import { FamilyProfile, MonitoringStation, RoutineSlot } from '../types/aeroshield';

export function buildPersonalizedRoutine(
  station: MonitoringStation,
  profile: FamilyProfile
): RoutineSlot[] {
  const highRisk = station.aqi >= 300;
  const moderateOrPoor = station.aqi >= 150 && station.aqi < 300;

  const vulnerabilityList: string[] = [];
  if (profile.hasInfants) vulnerabilityList.push('infants/toddlers');
  if (profile.hasSeniors) vulnerabilityList.push('elderly seniors');
  if (profile.conditions.length > 0) {
    vulnerabilityList.push(profile.conditions.join(', '));
  }

  const vulnerableLabel =
    vulnerabilityList.length > 0
      ? `Tailored for ${vulnerabilityList.join(' & ')}`
      : `Calibrated for household of ${profile.familySize}`;

  const hasPurifier = profile.purifierOwnership !== 'none';

  return [
    {
      key: 'morning_inversion',
      timeWindow: '06:30 – 10:00 AM',
      title: 'Morning Inversion Spike',
      statusLabel: highRisk ? 'Strict Indoor Shield' : 'Caution Outdoors',
      riskTone: highRisk ? 'high' : 'caution',
      guidance: station.inversionActive
        ? `Ground thermal inversion (${station.mixingLayerM}m lid) traps early traffic and biomass smoke at breathing height. Keep morning walks and outdoor sports indoors.`
        : `Morning rush-hour particulates peak briefly before solar warmth lifts surface air.`,
      familyAdaptation: profile.hasInfants
        ? `${vulnerableLabel}: Keep infants indoors away from unsealed balconies; avoid morning stroller walks until after ${station.solarWindowStart}.`
        : profile.hasSeniors
        ? `${vulnerableLabel}: Shift senior morning pranayama or stretching to a filtered interior room with warm hydration.`
        : `${vulnerableLabel}: Delay outdoor exercise until the midday solar dispersion window.`,
      actionChecklist: [
        'Keep exterior doors and balcony sliders latched.',
        hasPurifier
          ? 'Run HEPA or Corsi-Rosenthal fan on medium-high in the primary living space.'
          : 'Damp-wipe breakfast table and play mats before children gather.',
        profile.conditions.includes('asthma') || profile.conditions.includes('copd')
          ? 'Verify prescribed reliever inhaler and spacer are packed before stepping out.'
          : 'Check school/office transit advisory before departure.',
      ],
    },
    {
      key: 'commute_strategy',
      timeWindow: '08:00 – 10:30 AM',
      title: 'Commute Strategy',
      statusLabel:
        profile.defaultCommute === 'wfh'
          ? 'Zero-Exhaust Remote'
          : highRisk
          ? 'N95 + Recirculation'
          : 'Filtered Transit',
      riskTone: profile.defaultCommute === 'wfh' ? 'safe' : highRisk ? 'high' : 'caution',
      guidance:
        profile.defaultCommute === 'wfh'
          ? 'Working from home shields commuters from peak roadside PM2.5 (often 2× station readings at intersections) and spares tailpipe exhaust.'
          : profile.defaultCommute === 'metro'
          ? 'Underground or elevated Metro corridors bypass street-level diesel plumes. Wear a snug N95/KF94 mask for last-mile walking.'
          : profile.defaultCommute === 'carpool'
          ? 'Carpooling cuts per-person street emissions. Keep car AC on Air Recirculation Mode with windows fully rolled up.'
          : 'Solo driving or two-wheeler exposure spikes inhalation along traffic bottlenecks. Consider Metro/carpool and enforce closed-cabin recirculation.',
      familyAdaptation: `${vulnerableLabel}: Use certified N95/FFP2 masks with nose-wire pinch seal (avoid cloth masks, which pass >75% of fine PM2.5).`,
      actionChecklist: [
        'Set vehicle HVAC to internal recirculation (not fresh outside air intake).',
        'Avoid idling behind buses or diesel trucks at red signals.',
        'Wash face and rinse nasal passages with saline upon returning indoors.',
      ],
    },
    {
      key: 'solar_ventilation',
      timeWindow: `${station.solarWindowStart} – ${station.solarWindowEnd}`,
      title: 'Solar Ventilation Window',
      statusLabel: moderateOrPoor || !highRisk ? 'Optimal Cross-Vent' : 'Brief 15-Min Flush',
      riskTone: 'safe',
      guidance: `Midday sun heats the ground and lifts the mixing layer above 380m, creating the day's lowest PM2.5 trough. Briefly flush accumulated indoor CO₂ without letting dense smoke in.`,
      familyAdaptation: hasPurifier
        ? `${vulnerableLabel}: Pause purifier during a crisp 15-minute cross-breeze flush, then close windows and resume filtration.`
        : `${vulnerableLabel}: Open opposite windows for 15–20 minutes only while sunshine is strongest; close immediately if haze thickens.`,
      actionChecklist: [
        'Open cross-facing windows to clear stale indoor CO₂ and kitchen odors.',
        'Complete damp microfiber floor mopping while air is dry and sunlit.',
        'Run essential outdoor errands or senior sunlight walks during this window.',
      ],
    },
    {
      key: 'sunset_sealing',
      timeWindow: '04:45 – 07:00 PM',
      title: 'Sunset Pre-Sealing',
      statusLabel: 'Seal Before Cooling',
      riskTone: highRisk ? 'high' : 'caution',
      guidance: `As temperatures drop toward ${station.tempC}°C after sunset, the cold ground inversion layer reforms and traps evening rush-hour smoke and neighborhood open fires.`,
      familyAdaptation: profile.hasInfants || profile.conditions.length > 0
        ? `${vulnerableLabel}: Seal sliding tracks and place door draft stoppers by 5:00 PM before outdoor PM2.5 climbs past 250 µg/m³.`
        : `${vulnerableLabel}: Latch windows early and switch on kitchen exhaust 3 minutes before evening cooking.`,
      actionChecklist: [
        'Close all balcony doors, ventilators, and bathroom louvers before 5:15 PM.',
        'Place rolled cloth draft stoppers under entry and balcony door gaps.',
        'Use covered pots and rear burners under kitchen exhaust during dinner prep.',
      ],
    },
    {
      key: 'night_hygiene',
      timeWindow: '08:30 – 11:30 PM',
      title: 'Night Air Hygiene',
      statusLabel: 'Protected Sleep Zone',
      riskTone: hasPurifier ? 'safe' : 'caution',
      guidance: `Smog peaks between 8 PM and 11 PM under calm winds (${station.windKmh} km/h). Creating one clean bedroom zone protects 8 hours of uninterrupted respiratory recovery.`,
      familyAdaptation: profile.hasInfants || profile.hasSeniors
        ? `${vulnerableLabel}: Consolidate sleeping rooms if you have 1 purifier/Corsi-Rosenthal unit so infants and seniors sleep in the cleanest room.`
        : `${vulnerableLabel}: Keep bedroom doors closed overnight and place a damp cloth wipe near bedsides.`,
      actionChecklist: [
        hasPurifier
          ? 'Run bedroom purifier/Corsi-Rosenthal box continuously on quiet sleep speed.'
          : 'Position a damp cotton sheet or wet-mopped floor perimeter to trap settling dust.',
        'Avoid lighting incense, mosquito coils, or scented candles indoors.',
        'Keep warm water handy to soothe dry winter throat irritation.',
      ],
    },
  ];
}
