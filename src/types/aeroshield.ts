export type LanguageCode = 'en' | 'hi' | 'bn';

export type AqiBand = 'moderate' | 'poor' | 'very-poor' | 'severe';

export interface HourlySmogPoint {
  hour: number; // 0 to 23
  label: string;
  pm25: number;
  mixingHeightM: number;
}

export interface MonitoringStation {
  id: string;
  name: string;
  city: string;
  region: string;
  aqi: number;
  band: AqiBand;
  pm25: number; // µg/m³
  pm10: number; // µg/m³
  tempC: number;
  windKmh: number;
  humidityPct: number;
  inversionActive: boolean;
  mixingLayerM: number; // <250m traps smoke
  solarWindowStart: string;
  solarWindowEnd: string;
  grapLevel: string;
  grapAdvisory: string;
  hourlyCurve: HourlySmogPoint[];
}

export type CommuteMode = 'wfh' | 'metro' | 'carpool' | 'solo';

export type PurifierOwnership = 'none' | 'diy_cr' | 'single_hepa' | 'multi_hepa';

export type RespiratoryCondition = 'asthma' | 'bronchitis' | 'copd' | 'rhinitis';

export interface FamilyProfile {
  familySize: number;
  hasInfants: boolean;
  hasSeniors: boolean;
  conditions: RespiratoryCondition[];
  defaultCommute: CommuteMode;
  purifierOwnership: PurifierOwnership;
}

export type RoutineSlotKey =
  | 'morning_inversion'
  | 'commute_strategy'
  | 'solar_ventilation'
  | 'sunset_sealing'
  | 'night_hygiene';

export interface RoutineSlot {
  key: RoutineSlotKey;
  timeWindow: string;
  title: string;
  statusLabel: string;
  riskTone: 'high' | 'caution' | 'safe';
  guidance: string;
  familyAdaptation: string;
  actionChecklist: string[];
}

export interface ImpactInputs {
  shieldedHours: number;
  filtration: 'none' | 'diy_cr' | 'hepa';
  commute: CommuteMode;
  oneWayDistanceKm: number;
  wetMopping: boolean;
  draftSealed: boolean;
  kitchenExhaust?: boolean;
}

export interface ImpactResults {
  pm25AvoidedUg: number;
  passiveCigarettesAvoided: number;
  tailpipeEmissionsSparedG: number;
  treeReliefEquivalent: number;
  readinessScore: number;
  indoorEstimatedPm25: number;
  readinessTips: string[];
}

export interface CleanAirHack {
  id: string;
  title: string;
  tagline: string;
  imageUrl: string;
  costEstimate: string;
  setupTime: string;
  efficacyRating: string;
  efficacyPercent: number;
  materials: string[];
  steps: string[];
  mechanism: string;
  mythBuster: string;
}

export type PledgeCategory = 'transit' | 'heating' | 'cleaning' | 'community';

export interface CommunityPost {
  id: string;
  author: string;
  neighborhood: string;
  city: string;
  category: PledgeCategory;
  message: string;
  impactNote: string;
  cheers: number;
  createdAtLabel: string;
  cheeredByMe?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
