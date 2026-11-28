import { describe, it, expect } from 'vitest';
import {
  formatLegacyAssistantReply,
  mapRoutineToLegacySlots,
  normalizeLegacyFamilyProfile,
} from './adapters.ts';

describe('HTTP payload and response adapters', () => {
  it('normalizes legacy frontend FamilyProfile fields safely', () => {
    const normalized = normalizeLegacyFamilyProfile({
      familySize: 6,
      hasInfants: true,
      hasSeniors: true,
      conditions: ['asthma'],
      defaultCommute: 'solo',
      purifierOwnership: 'none',
    });

    expect(normalized).toEqual({
      familySize: 6,
      hasInfants: true,
      hasElderly: true,
      hasRespiratoryIssues: true,
      commuteMode: 'car_solo',
      hasAirPurifier: false,
      cookingFuel: 'lpg',
      homeInsulation: 'standard',
    });
  });

  it('maps canonical RoutineHour array to UI LegacyRoutineSlot items', () => {
    const slots = mapRoutineToLegacySlots([
      {
        timeSlot: '07:00 – 10:00 AM',
        activity: 'Morning Shield',
        category: 'indoor',
        safetyLevel: 'danger',
        recommendation: 'Keep windows closed.',
        inversionRisk: 'High',
      },
      {
        timeSlot: '01:00 – 02:30 PM',
        activity: 'Solar Flush',
        category: 'ventilation',
        safetyLevel: 'safe',
        recommendation: 'Open windows briefly.',
        inversionRisk: 'Low',
      },
    ]);

    expect(slots[0].key).toBe('morning_inversion');
    expect(slots[0].riskTone).toBe('high');
    expect(slots[1].key).toBe('commute_strategy');
    expect(slots[1].riskTone).toBe('safe');
  });

  it('formats structured AssistantChatResponse into readable bulleted text', () => {
    const formatted = formatLegacyAssistantReply({
      answer: 'Stay indoors this morning.',
      actionableSteps: ['Run CR box', 'Wear N95 outdoors'],
      directImpactNote: 'Cuts exposure by 65%.',
    });

    expect(formatted).toContain('Stay indoors this morning.');
    expect(formatted).toContain('• Run CR box');
    expect(formatted).toContain('Direct Impact: Cuts exposure by 65%.');
  });
});
