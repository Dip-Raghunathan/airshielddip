import type { CommuteMode, FamilyProfile, ImpactMetrics } from '../types.ts';

export interface ImpactCalculationInput {
  outdoorPm25: number;
  indoorHoursProtected: number;
  hasActiveFilter: boolean;
  wetMopping: boolean;
  commuteMode: CommuteMode;
  oneWayDistanceKm: number;
  isWfh?: boolean;
  familyProfile: Pick<
    FamilyProfile,
    'familySize' | 'hasInfants' | 'hasElderly' | 'hasRespiratoryIssues' | 'homeInsulation'
  >;
}

const RESTING_BREATHING_RATE_M3_PER_HR = 0.6;
const OUTDOOR_EXERTION_RATE_M3_PER_HR = 1.6;
const MICROGRAMS_PER_PASSIVE_CIGARETTE = 320;
const DAILY_TREE_OFFSET_GRAMS = 60;

/**
 * Pure, deterministic pulmonary exposure and localized emission calculator.
 * All constants follow clinical ventilation rates, Berkeley Earth particulate equivalences,
 * and South Asian urban tailpipe factors.
 */
export function calculateImpactMetrics(input: ImpactCalculationInput): ImpactMetrics {
  const safeOutdoorPm25 = Math.max(0, input.outdoorPm25);
  const protectedHours = Math.min(24, Math.max(0, input.indoorHoursProtected));
  const distanceKm = Math.max(0, input.oneWayDistanceKm);
  const familySize = Math.max(1, Math.round(input.familyProfile.familySize));

  // 1. Indoor PM2.5 filtration efficiency
  // Baseline indoor enclosure cuts 35%; active HEPA/CR box cuts 82%; wet mopping adds +8%
  let reductionRatio = input.hasActiveFilter ? 0.82 : 0.35;
  if (input.wetMopping) {
    reductionRatio += 0.08;
  }
  if (input.familyProfile.homeInsulation === 'weather_sealed') {
    reductionRatio += 0.04;
  } else if (input.familyProfile.homeInsulation === 'drafty') {
    reductionRatio -= 0.08;
  }
  reductionRatio = Math.min(0.94, Math.max(0.15, reductionRatio));

  const indoorPm25 = safeOutdoorPm25 * (1 - reductionRatio);

  // 2. Vulnerability-weighted family breathing multiplier
  const vulnerabilityBonus =
    (input.familyProfile.hasInfants ? 0.8 : 0) +
    (input.familyProfile.hasRespiratoryIssues ? 1.0 : 0) +
    (input.familyProfile.hasElderly ? 0.5 : 0);
  const weightedFamilyFactor = familySize + vulnerabilityBonus;

  // 3. Inhaled PM2.5 exposure avoided (µg)
  // Compares staying outdoors at exertion (1.6 m³/h) vs resting/indoors (0.6 m³/h) at filtered indoor concentration
  const outdoorBaselineInhaledPerPersonHr = safeOutdoorPm25 * OUTDOOR_EXERTION_RATE_M3_PER_HR;
  const indoorActualInhaledPerPersonHr = indoorPm25 * RESTING_BREATHING_RATE_M3_PER_HR;
  const avoidedPerPersonHr = Math.max(
    0,
    outdoorBaselineInhaledPerPersonHr - indoorActualInhaledPerPersonHr
  );

  const pm25InhaledAvoidedMicrograms = Math.round(
    avoidedPerPersonHr * protectedHours * weightedFamilyFactor
  );

  // 4. Berkeley Earth Equivalence (~320 µg inhaled PM2.5 ≈ 1 passive cigarette)
  const equivalentPassiveCigarettesSaved = Number(
    (pm25InhaledAvoidedMicrograms / MICROGRAMS_PER_PASSIVE_CIGARETTE).toFixed(2)
  );

  // 5. Localized Tailpipe & Resuspended Soot Emissions Spared (grams)
  const roundTripKm = distanceKm * 2;
  const effectiveCommute: CommuteMode = input.isWfh ? 'wfh' : input.commuteMode;

  let transitEmissionsAvoidedGrams = 0;
  switch (effectiveCommute) {
    case 'wfh':
      transitEmissionsAvoidedGrams = roundTripKm * 140;
      break;
    case 'metro':
      transitEmissionsAvoidedGrams = roundTripKm * 130;
      break;
    case 'bus':
      transitEmissionsAvoidedGrams = roundTripKm * 105;
      break;
    case 'carpool':
      transitEmissionsAvoidedGrams = roundTripKm * 85;
      break;
    case 'two_wheeler':
      transitEmissionsAvoidedGrams = roundTripKm * 20;
      break;
    case 'car_solo':
    default:
      transitEmissionsAvoidedGrams = 0;
      break;
  }

  const wetMopSootAvoidedGrams = input.wetMopping ? 15 : 0;
  const tailpipeEmissionsAvoidedGrams = Math.round(
    transitEmissionsAvoidedGrams + wetMopSootAvoidedGrams
  );

  // 6. Neighborhood Urban Tree Equivalent (1 mature street tree offsets ~60g CO2-eq daily)
  const neighborhoodTreesPreservedEquivalent = Number(
    (tailpipeEmissionsAvoidedGrams / DAILY_TREE_OFFSET_GRAMS).toFixed(2)
  );

  // 7. Clean Air Shield Readiness Score (0 - 100)
  let score = 15; // Baseline situational awareness
  score += Math.min(30, Math.round((protectedHours / 12) * 30));
  score += input.hasActiveFilter ? 28 : 6;
  score += input.wetMopping ? 10 : 0;
  score +=
    input.familyProfile.homeInsulation === 'weather_sealed'
      ? 7
      : input.familyProfile.homeInsulation === 'standard'
      ? 3
      : 0;

  if (effectiveCommute === 'wfh' || effectiveCommute === 'metro') {
    score += 10;
  } else if (effectiveCommute === 'carpool' || effectiveCommute === 'bus') {
    score += 7;
  } else if (effectiveCommute === 'two_wheeler') {
    score += 2;
  }

  const cleanAirScore = Math.min(100, Math.max(0, score));

  const summarySentence =
    `Your household shield kept ${pm25InhaledAvoidedMicrograms.toLocaleString()} µg of PM2.5 out of your lungs (~${equivalentPassiveCigarettesSaved} passive cigarettes avoided) and prevented ${tailpipeEmissionsAvoidedGrams}g of localized exhaust today.`;

  return {
    pm25InhaledAvoidedMicrograms,
    equivalentPassiveCigarettesSaved,
    tailpipeEmissionsAvoidedGrams,
    neighborhoodTreesPreservedEquivalent,
    cleanAirScore,
    summarySentence,
  };
}
