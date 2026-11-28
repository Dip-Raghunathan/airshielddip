import { describe, it, expect } from 'vitest';
import { calculateImpact } from './impactMath.ts';
import { MONITORING_STATIONS } from '../data/stations.ts';
import type { FamilyProfile, ImpactInputs } from '../types/aeroshield.ts';

const baseProfile: FamilyProfile = {
  familySize: 4,
  hasInfants: true,
  hasSeniors: true,
  conditions: ['asthma'],
  defaultCommute: 'metro',
  purifierOwnership: 'diy_cr',
};

const baseInputs: ImpactInputs = {
  shieldedHours: 10,
  filtration: 'diy_cr',
  commute: 'metro',
  oneWayDistanceKm: 14,
  wetMopping: true,
  draftSealed: true,
  kitchenExhaust: true,
};

describe('Frontend calculateImpact math', () => {
  it('computes positive exposure savings and capped readiness score', () => {
    const res = calculateImpact(MONITORING_STATIONS[0], baseProfile, baseInputs);
    expect(res.pm25AvoidedUg).toBeGreaterThan(1000);
    expect(res.passiveCigarettesAvoided).toBeGreaterThan(0);
    expect(res.tailpipeEmissionsSparedG).toBeGreaterThan(0);
    expect(res.readinessScore).toBeGreaterThanOrEqual(80);
    expect(res.readinessScore).toBeLessThanOrEqual(100);
  });

  it('reflects kitchenExhaust, wetMopping, and filtration improvements', () => {
    const minimal = calculateImpact(MONITORING_STATIONS[0], baseProfile, {
      ...baseInputs,
      filtration: 'none',
      wetMopping: false,
      draftSealed: false,
      kitchenExhaust: false,
      commute: 'solo',
    });
    const full = calculateImpact(MONITORING_STATIONS[0], baseProfile, baseInputs);

    expect(full.indoorEstimatedPm25).toBeLessThan(minimal.indoorEstimatedPm25);
    expect(full.readinessScore).toBeGreaterThan(minimal.readinessScore);
    expect(full.tailpipeEmissionsSparedG).toBeGreaterThan(minimal.tailpipeEmissionsSparedG);
  });
});
