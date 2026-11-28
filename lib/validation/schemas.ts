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
  language: z.enum(['en', 'hi', 'bn']).optional().default('en'),
  focusNote: z.string().trim().max(200).optional().default(''),
});

export const ChatHistoryItemSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(1500),
});

export const ImageAttachmentSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  base64Data: z
    .string()
    .trim()
    .min(16)
    .max(2_800_000, 'Image attachment exceeds 2 MB limit')
    .regex(/^[A-Za-z0-9+/=]+$/, 'Invalid base64 image payload'),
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
  language: z.enum(['en', 'hi', 'bn']).optional().default('en'),
  history: z.array(ChatHistoryItemSchema).max(6).optional().default([]),
  imageAttachment: ImageAttachmentSchema.optional(),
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

export const CommunityPostInputSchema = z.object({
  author: z.string().trim().min(1, 'Author is required').max(60),
  neighborhood: z.string().trim().min(1, 'Neighborhood is required').max(60),
  city: z.string().trim().min(1, 'City is required').max(40),
  category: z.enum(['transit', 'heating', 'cleaning', 'community']).optional().default('community'),
  message: z.string().trim().min(2, 'Message is required').max(320),
  impactNote: z.string().trim().max(80).optional(),
});

export const CommunityCheerSchema = z.object({
  action: z.enum(['cheer', 'uncheer']).optional().default('cheer'),
});

export const LegacyRoutineRequestSchema = z.object({
  station: z
    .object({
      id: z.string().trim().min(1).max(64).regex(/^[a-z0-9-]+$/i).optional(),
    })
    .optional(),
  familyProfile: z.record(z.string(), z.unknown()).optional(),
  language: z.enum(['en', 'hi', 'bn']).optional().default('en'),
  focusNote: z.string().trim().max(200).optional().default(''),
});

export const LegacyChatRequestSchema = z.object({
  message: z.string().trim().min(1, 'Message is required').max(500),
  history: z.array(ChatHistoryItemSchema).max(6).optional().default([]),
  imageAttachment: ImageAttachmentSchema.optional(),
  station: z
    .object({
      id: z.string().trim().min(1).max(64).regex(/^[a-z0-9-]+$/i).optional(),
    })
    .optional(),
  familyProfile: z.record(z.string(), z.unknown()).optional(),
  language: z.enum(['en', 'hi', 'bn']).optional().default('en'),
});

