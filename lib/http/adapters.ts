import type {
  AssistantChatResponse,
  FamilyProfile,
  RoutineHour,
} from '../types.ts';

export interface LegacyRoutineSlot {
  key:
    | 'morning_inversion'
    | 'commute_strategy'
    | 'solar_ventilation'
    | 'sunset_sealing'
    | 'night_hygiene';
  timeWindow: string;
  title: string;
  statusLabel: string;
  riskTone: 'high' | 'caution' | 'safe';
  guidance: string;
  familyAdaptation: string;
  actionChecklist: string[];
}

const SLOT_KEYS: ReadonlyArray<LegacyRoutineSlot['key']> = [
  'morning_inversion',
  'commute_strategy',
  'solar_ventilation',
  'sunset_sealing',
  'night_hygiene',
];

/**
 * Normalizes legacy frontend FamilyProfile shapes into the canonical backend FamilyProfile.
 */
export function normalizeLegacyFamilyProfile(
  raw: Record<string, unknown> = {}
): FamilyProfile {
  const familySize =
    typeof raw.familySize === 'number' && Number.isFinite(raw.familySize)
      ? Math.max(1, Math.min(15, Math.round(raw.familySize)))
      : 4;
  const hasInfants = Boolean(raw.hasInfants);
  const hasElderly = Boolean(raw.hasElderly ?? raw.hasSeniors);
  const conditions = Array.isArray(raw.conditions) ? raw.conditions : [];
  const hasRespiratoryIssues = Boolean(
    raw.hasRespiratoryIssues ?? conditions.length > 0
  );

  const rawCommute = String(raw.commuteMode ?? raw.defaultCommute ?? 'metro');
  const commuteMode: FamilyProfile['commuteMode'] =
    rawCommute === 'solo' || rawCommute === 'car_solo'
      ? 'car_solo'
      : rawCommute === 'carpool'
      ? 'carpool'
      : rawCommute === 'two_wheeler'
      ? 'two_wheeler'
      : rawCommute === 'bus'
      ? 'bus'
      : rawCommute === 'wfh'
      ? 'wfh'
      : 'metro';

  const hasAirPurifier =
    typeof raw.hasAirPurifier === 'boolean'
      ? raw.hasAirPurifier
      : raw.purifierOwnership !== 'none';

  return {
    familySize,
    hasInfants,
    hasElderly,
    hasRespiratoryIssues,
    commuteMode,
    hasAirPurifier,
    cookingFuel: 'lpg',
    homeInsulation: 'standard',
  };
}

/**
 * Maps canonical RoutineHour items into the UI RoutineSlot structure.
 */
export function mapRoutineToLegacySlots(
  routine: ReadonlyArray<RoutineHour>
): LegacyRoutineSlot[] {
  return routine.map((item, idx) => ({
    key: SLOT_KEYS[idx] ?? 'night_hygiene',
    timeWindow: item.timeSlot,
    title: item.activity,
    statusLabel:
      item.safetyLevel === 'danger'
        ? 'Strict Shield'
        : item.safetyLevel === 'safe'
        ? 'Optimal Window'
        : 'Caution',
    riskTone:
      item.safetyLevel === 'danger'
        ? 'high'
        : item.safetyLevel === 'safe'
        ? 'safe'
        : 'caution',
    guidance: item.recommendation,
    familyAdaptation: item.inversionRisk,
    actionChecklist: [item.recommendation],
  }));
}

/**
 * Formats structured AssistantChatResponse output into a clean bulleted message for the drawer.
 */
export function formatLegacyAssistantReply(
  result: AssistantChatResponse
): string {
  return [
    result.answer,
    '',
    ...result.actionableSteps.map((step) => `• ${step}`),
    '',
    `Direct Impact: ${result.directImpactNote}`,
  ].join('\n');
}
