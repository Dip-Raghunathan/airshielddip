import { z } from 'zod';

export const CommuteModeSchema = z.enum([
  'metro',
  'car_solo',
  'carpool',
  'two_wheeler',
  'bus',
  'wfh',
]);

export const CookingFuelSchema = z.enum([
  'lpg',
  'electric_induction',
  'png',
  'biomass',
]);

export const HomeInsulationSchema = z.enum([
  'drafty',
  'standard',
  'weather_sealed',
]);

export const FamilyProfileSchema = z.object({
  familySize: z.number().int().min(1).max(15),
  hasInfants: z.boolean(),
  hasElderly: z.boolean(),
  hasRespiratoryIssues: z.boolean(),
  commuteMode: CommuteModeSchema,
  hasAirPurifier: z.boolean(),
  cookingFuel: CookingFuelSchema,
  homeInsulation: HomeInsulationSchema,
});

export const AqiQuerySchema = z.object({
  locationId: z
    .string()
    .trim()
    .min(1, 'locationId is required')
    .max(64, 'locationId too long')
    .regex(/^[a-z0-9-]+$/i, 'Invalid locationId format'),
});

export const RoutineRequestSchema = z.object({
  locationId: z
    .string()
    .trim()
    .min(1, 'locationId is required')
    .max(64)
    .regex(/^[a-z0-9-]+$/i, 'Invalid locationId format'),
  familyProfile: FamilyProfileSchema,
  language: z.enum(['en', 'hi', 'bn', 'ur']).optional().default('en'),
  focusNote: z.string().trim().max(200).optional().default(''),
});

export const ChatRequestSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, 'Question must be at least 2 characters')
    .max(500, 'Question cannot exceed 500 characters'),
  locationId: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[a-z0-9-]+$/i, 'Invalid locationId format'),
  familyProfile: FamilyProfileSchema,
  language: z.enum(['en', 'hi', 'bn', 'ur']).optional().default('en'),
});

export const RoutineHourSchema = z.object({
  timeSlot: z.string().min(1),
  activity: z.string().min(1),
  category: z.enum(['outdoor', 'commute', 'indoor', 'ventilation', 'wellness']),
  safetyLevel: z.enum(['danger', 'caution', 'safe']),
  recommendation: z.string().min(1),
  inversionRisk: z.string().min(1),
});

export const RoutineArraySchema = z.array(RoutineHourSchema).length(5);

export const AssistantChatResponseSchema = z.object({
  answer: z.string().min(1),
  actionableSteps: z.array(z.string().min(1)).min(1).max(6),
  directImpactNote: z.string().min(1),
});

export const CommunityPledgeCreateSchema = z.object({
  author: z.string().trim().min(2).max(60),
  subRegion: z.string().trim().min(2).max(80),
  action: z.string().trim().min(5).max(320),
  impactScore: z.number().int().min(1).max(100).optional().default(15),
});
