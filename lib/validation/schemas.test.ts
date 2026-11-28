import { describe, it, expect } from 'vitest';
import {
  AqiQuerySchema,
  ChatRequestSchema,
  CommunityCheerSchema,
  CommunityPostInputSchema,
  LegacyChatRequestSchema,
  LegacyRoutineRequestSchema,
  RoutineRequestSchema,
} from './schemas.ts';

describe('Zod validation schemas', () => {
  it('validates AqiQuerySchema and rejects invalid locationId characters', () => {
    expect(AqiQuerySchema.safeParse({ locationId: 'anand-vihar' }).success).toBe(true);
    expect(AqiQuerySchema.safeParse({ locationId: '../etc/passwd' }).success).toBe(false);
    expect(AqiQuerySchema.safeParse({ locationId: '' }).success).toBe(false);
  });

  it('validates RoutineRequestSchema with supported Indian languages only', () => {
    const validPayload = {
      locationId: 'kolkata-victoria',
      language: 'bn',
      focusNote: 'baby nap',
      familyProfile: {
        familySize: 4,
        hasInfants: true,
        hasElderly: false,
        hasRespiratoryIssues: true,
        commuteMode: 'metro',
        hasAirPurifier: true,
        cookingFuel: 'lpg',
        homeInsulation: 'standard',
      },
    };
    expect(RoutineRequestSchema.safeParse(validPayload).success).toBe(true);
    expect(
      RoutineRequestSchema.safeParse({ ...validPayload, language: 'ur' }).success
    ).toBe(false);
  });

  it('enforces length bounds on ChatRequestSchema and LegacyChatRequestSchema', () => {
    expect(
      ChatRequestSchema.safeParse({
        question: 'A',
        locationId: 'anand-vihar',
        familyProfile: {
          familySize: 2,
          hasInfants: false,
          hasElderly: false,
          hasRespiratoryIssues: false,
          commuteMode: 'wfh',
          hasAirPurifier: false,
          cookingFuel: 'lpg',
          homeInsulation: 'standard',
        },
      }).success
    ).toBe(false);

    expect(
      LegacyChatRequestSchema.safeParse({
        message: 'Should we open windows at 2 PM?',
        station: { id: 'lucknow-lalbagh' },
        language: 'hi',
      }).success
    ).toBe(true);

    expect(
      LegacyRoutineRequestSchema.safeParse({
        station: { id: 'invalid/id!' },
      }).success
    ).toBe(false);
  });

  it('validates CommunityPostInputSchema and CommunityCheerSchema', () => {
    expect(
      CommunityPostInputSchema.safeParse({
        author: 'Asha Rao',
        neighborhood: 'Indiranagar',
        city: 'Bengaluru',
        category: 'transit',
        message: 'Used Metro instead of solo car today.',
      }).success
    ).toBe(true);

    expect(
      CommunityPostInputSchema.safeParse({
        author: '',
        neighborhood: 'Indiranagar',
        city: 'Bengaluru',
        message: 'ok',
      }).success
    ).toBe(false);

    expect(CommunityCheerSchema.safeParse({ action: 'uncheer' }).success).toBe(true);
    expect(CommunityCheerSchema.safeParse({ action: 'invalid' }).success).toBe(false);
  });
});
