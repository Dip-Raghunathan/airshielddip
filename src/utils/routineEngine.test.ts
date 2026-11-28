import { describe, it, expect } from 'vitest';
import { buildPersonalizedRoutine } from './routineEngine.ts';
import { MONITORING_STATIONS } from '../data/stations.ts';
import type { FamilyProfile } from '../types/aeroshield.ts';

describe('Frontend buildPersonalizedRoutine engine', () => {
  it('generates 5 chronological slots tailored for infants and asthma', () => {
    const profile: FamilyProfile = {
      familySize: 4,
      hasInfants: true,
      hasSeniors: false,
      conditions: ['asthma'],
      defaultCommute: 'metro',
      purifierOwnership: 'diy_cr',
    };

    const slots = buildPersonalizedRoutine(MONITORING_STATIONS[0], profile);
    expect(slots).toHaveLength(5);
    expect(slots[0].key).toBe('morning_inversion');
    expect(slots[0].familyAdaptation.toLowerCase()).toContain('infant');
    expect(slots[0].actionChecklist.some((item) => item.toLowerCase().includes('inhaler'))).toBe(true);
    expect(slots[2].key).toBe('solar_ventilation');
    expect(slots[2].riskTone).toBe('safe');
  });

  it('adapts commute slot for Work from Home households', () => {
    const profile: FamilyProfile = {
      familySize: 2,
      hasInfants: false,
      hasSeniors: true,
      conditions: [],
      defaultCommute: 'wfh',
      purifierOwnership: 'none',
    };

    const slots = buildPersonalizedRoutine(MONITORING_STATIONS[0], profile);
    const commuteSlot = slots.find((s) => s.key === 'commute_strategy');
    expect(commuteSlot?.riskTone).toBe('safe');
    expect(commuteSlot?.statusLabel).toContain('Zero-Exhaust');
  });
});
