import { FamilyProfile, ImpactInputs, ImpactResults, MonitoringStation } from '../types/aeroshield';

/**
 * Computes scientifically grounded household exposure reduction and localized emission savings:
 * - Average adult + child weighted minute ventilation ≈ 13.5 m³/day inhaled air per person.
 * - Berkeley Earth equivalence: ~22 µg/m³ PM2.5 over 24 hours ≈ 1 passive cigarette.
 * - Indoor/Outdoor infiltration ratio (I/O):
 *     Unsealed / no filter: ~0.78
 *     Draft sealed + wet mop: ~0.52
 *     With DIY Corsi-Rosenthal Box: drops by ~65% inside shielded rooms
 *     With True HEPA purifier: drops by ~78% inside shielded rooms
 * - Tailpipe PM2.5 + NOx localized street savings vs solo petrol/diesel drive (~1.85 g localized exhaust/km).
 */
export function calculateImpact(
  station: MonitoringStation,
  profile: FamilyProfile,
  inputs: ImpactInputs
): ImpactResults {
  const outdoorPm25 = station.pm25;
  const baselineIoRatio =
    (inputs.draftSealed ? 0.56 : 0.78) *
    (inputs.wetMopping ? 0.88 : 1.0) *
    (inputs.kitchenExhaust ? 0.92 : 1.0);

  let filtrationEfficiency = 0;
  if (inputs.filtration === 'diy_cr') filtrationEfficiency = 0.65;
  if (inputs.filtration === 'hepa') filtrationEfficiency = 0.78;

  const indoorEstimatedPm25 = Math.max(
    6,
    Math.round(outdoorPm25 * baselineIoRatio * (1 - filtrationEfficiency))
  );

  // Alveolar inhalation avoided across the entire household during shielded hours
  const dailyAirM3PerPerson = 13.5;
  const hourlyAirM3 = dailyAirM3PerPerson / 24;
  const concentrationDelta = Math.max(0, outdoorPm25 - indoorEstimatedPm25);
  const commuteMaskBonus =
    inputs.commute === 'wfh'
      ? 1.15
      : inputs.commute === 'metro'
      ? 1.08
      : inputs.commute === 'carpool'
      ? 1.03
      : 0.95;

  const pm25AvoidedUg = Math.round(
    concentrationDelta * hourlyAirM3 * inputs.shieldedHours * profile.familySize * commuteMaskBonus
  );

  // Berkeley Earth equivalent: 22 µg/m³ over 24h = 1 cigarette
  // Per person daily average exposure saved / 22
  const perPersonDailyReductionUgM3 =
    (concentrationDelta * (inputs.shieldedHours / 24)) * commuteMaskBonus;
  const passiveCigarettesAvoided = Number(
    ((perPersonDailyReductionUgM3 / 22) * profile.familySize).toFixed(1)
  );

  // Street-level tailpipe emissions spared (localized PM + NOx + VOCs in grams)
  const roundTripKm = inputs.oneWayDistanceKm * 2;
  let emissionSavingsPerKmG = 0;
  if (inputs.commute === 'wfh') emissionSavingsPerKmG = 2.4; // Full round trip prevented
  else if (inputs.commute === 'metro') emissionSavingsPerKmG = 2.1; // Electric rail vs solo road tailpipe
  else if (inputs.commute === 'carpool') emissionSavingsPerKmG = 1.45; // Shared 3+ passenger split
  else emissionSavingsPerKmG = 0; // Solo drive

  const tailpipeEmissionsSparedG = Math.round(roundTripKm * emissionSavingsPerKmG);

  // Urban Tree Relief Equivalent: ~2.6g localized particulate interception capacity per mature urban tree per day
  const treeReliefEquivalent = Number(
    ((tailpipeEmissionsSparedG + pm25AvoidedUg / 1000) / 2.6).toFixed(1)
  );

  // Clean Air Shield Readiness Score (0 to 100)
  let score = 18; // Baseline awareness
  score += Math.min(24, Math.round((inputs.shieldedHours / 12) * 24));
  if (inputs.filtration === 'hepa') score += 24;
  else if (inputs.filtration === 'diy_cr') score += 21;
  if (inputs.wetMopping) score += 11;
  if (inputs.draftSealed) score += 9;
  if (inputs.kitchenExhaust) score += 6;
  if (inputs.commute === 'wfh' || inputs.commute === 'metro') score += 8;
  else if (inputs.commute === 'carpool') score += 5;

  const readinessScore = Math.min(100, Math.max(0, score));

  const readinessTips: string[] = [];
  if (inputs.filtration === 'none') {
    readinessTips.push('Add a DIY Corsi-Rosenthal Box or HEPA filter to boost Readiness by +21 pts.');
  }
  if (!inputs.wetMopping) {
    readinessTips.push('Switch from dry brooms to damp microfiber mopping (+11 pts) to stop settled soot resuspension.');
  }
  if (!inputs.draftSealed) {
    readinessTips.push('Seal balcony/window crevices before 5 PM (+9 pts) to block <250m nocturnal smoke.');
  }
  if (!inputs.kitchenExhaust) {
    readinessTips.push('Run kitchen exhaust 3 mins before cooking (+6 pts) to vent indoor PM spikes.');
  }
  if (inputs.shieldedHours < 8 && station.aqi > 250) {
    readinessTips.push('Shift morning/evening errands indoors so you shield at least 8 peak inversion hours.');
  }
  if (readinessTips.length === 0) {
    readinessTips.push('Your household defense stack is well-calibrated for today’s smog curve.');
  }

  return {
    pm25AvoidedUg,
    passiveCigarettesAvoided,
    tailpipeEmissionsSparedG,
    treeReliefEquivalent,
    readinessScore,
    indoorEstimatedPm25,
    readinessTips,
  };
}
