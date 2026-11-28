import { describe, expect, it } from 'vitest';
import { calculateImpactMetrics } from './impact';

describe('calculateImpactMetrics (Deterministic Exposure & Emission Engine)', () => {
  it('computes PM2.5 avoided and Berkeley Earth cigarette equivalence accurately for a vulnerable household', () => {
    const result = calculateImpactMetrics({
      outdoorPm25: 300,
      indoorHoursProtected: 10,
      hasActiveFilter: true, // 82% + 8% wet mop = 90%
      wetMopping: true,
      commuteMode: 'metro',
      oneWayDistanceKm: 12,
      familyProfile: {
        familySize: 4,
        hasInfants: true, // +0.8
        hasElderly: true, // +0.5
        hasRespiratoryIssues: true, // +1.0
        homeInsulation: 'standard',
      },
    });

    // Outdoor rate: 300 * 1.6 = 480 µg/hr
    // Indoor PM2.5: 300 * (1 - 0.90) = 30 µg/m³ -> Indoor rate: 30 * 0.6 = 18 µg/hr
    // Avoided/hr/person = 462 µg; weighted family = 4 + 2.3 = 6.3; 10 hrs = 29,106 µg
    expect(result.pm25InhaledAvoidedMicrograms).toBe(29106);
    expect(result.equivalentPassiveCigarettesSaved).toBeCloseTo(29106 / 320, 1);
    expect(result.cleanAirScore).toBeGreaterThanOrEqual(85);
    expect(result.cleanAirScore).toBeLessThanOrEqual(100);
  });

  it('calculates WFH round-trip emission savings and wet-mop soot reduction', () => {
    const wfhResult = calculateImpactMetrics({
      outdoorPm25: 250,
      indoorHoursProtected: 12,
      hasActiveFilter: true,
      wetMopping: true,
      commuteMode: 'car_solo',
      isWfh: true,
      oneWayDistanceKm: 15,
      familyProfile: {
        familySize: 2,
        hasInfants: false,
        hasElderly: false,
        hasRespiratoryIssues: false,
        homeInsulation: 'weather_sealed',
      },
    });

    // WFH = 15 * 2 * 140g = 4200g + 15g wet mop = 4215g
    expect(wfhResult.tailpipeEmissionsAvoidedGrams).toBe(4215);
    // 4215 / 60g per tree = 70.25 trees
    expect(wfhResult.neighborhoodTreesPreservedEquivalent).toBe(70.25);
  });

  it('gives zero transit emissions spared for solo driving without wet mopping', () => {
    const soloResult = calculateImpactMetrics({
      outdoorPm25: 200,
      indoorHoursProtected: 4,
      hasActiveFilter: false,
      wetMopping: false,
      commuteMode: 'car_solo',
      oneWayDistanceKm: 10,
      familyProfile: {
        familySize: 1,
        hasInfants: false,
        hasElderly: false,
        hasRespiratoryIssues: false,
        homeInsulation: 'drafty',
      },
    });

    expect(soloResult.tailpipeEmissionsAvoidedGrams).toBe(0);
    expect(soloResult.neighborhoodTreesPreservedEquivalent).toBe(0);
    expect(soloResult.cleanAirScore).toBeGreaterThanOrEqual(0);
    expect(soloResult.cleanAirScore).toBeLessThan(50);
  });

  it('rewards carpool vs solo driving proportionally by distance', () => {
    const carpoolResult = calculateImpactMetrics({
      outdoorPm25: 180,
      indoorHoursProtected: 8,
      hasActiveFilter: false,
      wetMopping: true,
      commuteMode: 'carpool',
      oneWayDistanceKm: 10,
      familyProfile: {
        familySize: 3,
        hasInfants: false,
        hasElderly: false,
        hasRespiratoryIssues: false,
        homeInsulation: 'standard',
      },
    });

    // Carpool: 10 * 2 * 85 = 1700 + 15 wet mop = 1715g
    expect(carpoolResult.tailpipeEmissionsAvoidedGrams).toBe(1715);
  });
});
