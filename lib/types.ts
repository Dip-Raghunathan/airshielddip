export type AqiSeverity =
  | 'good'
  | 'moderate'
  | 'poor'
  | 'verypoor'
  | 'severe'
  | 'hazardous';

export type CommuteMode =
  | 'metro'
  | 'car_solo'
  | 'carpool'
  | 'two_wheeler'
  | 'bus'
  | 'wfh';

export type CookingFuel = 'lpg' | 'electric_induction' | 'png' | 'biomass';

export type HomeInsulation = 'drafty' | 'standard' | 'weather_sealed';

export type RoutineCategory =
  | 'outdoor'
  | 'commute'
  | 'indoor'
  | 'ventilation'
  | 'wellness';

export type RoutineSafetyLevel = 'danger' | 'caution' | 'safe';

export type HackCategory =
  | 'filtration'
  | 'cleaning'
  | 'sealing'
  | 'kitchen';

export interface MonitoredLocation {
  id: string;
  name: string;
  city: string;
  subRegion: string;
  stateOrCountry: string;
  latitude: number;
  longitude: number;
  landmark: string;
  typicalHotspotFactor: number;
  baselinePm25: number;
  baselinePm10: number;
  baselineNo2: number;
  baselineTempC: number;
  baselineHumidityPct: number;
  baselineWindKmh: number;
}

export interface AqiReading {
  locationId: string;
  locationName: string;
  timestamp: string;
  aqi: number;
  pm25: number; // µg/m³
  pm10: number; // µg/m³
  no2: number; // µg/m³
  temperature: number; // °C
  humidity: number; // %
  windSpeed: number; // km/h
  isInversionActive: boolean;
  inversionDescription: string;
  severity: AqiSeverity;
  healthAdvisory: string;
  source: 'open-meteo' | 'offline-baseline';
}

export interface FamilyProfile {
  familySize: number;
  hasInfants: boolean;
  hasElderly: boolean;
  hasRespiratoryIssues: boolean;
  commuteMode: CommuteMode;
  hasAirPurifier: boolean;
  cookingFuel: CookingFuel;
  homeInsulation: HomeInsulation;
}

export interface RoutineHour {
  timeSlot: string;
  activity: string;
  category: RoutineCategory;
  safetyLevel: RoutineSafetyLevel;
  recommendation: string;
  inversionRisk: string;
}

export interface DiyHack {
  id: string;
  title: string;
  subtitle: string;
  costInr: number;
  setupTimeMinutes: number;
  efficacyRating: string;
  pm25ReductionPercent: number;
  category: HackCategory;
  materialsNeeded: string[];
  steps: string[];
  scientificMechanism: string;
  mythBusterNote: string;
}

export interface ImpactMetrics {
  pm25InhaledAvoidedMicrograms: number;
  equivalentPassiveCigarettesSaved: number;
  tailpipeEmissionsAvoidedGrams: number;
  neighborhoodTreesPreservedEquivalent: number;
  cleanAirScore: number; // 0 to 100
  summarySentence: string;
}

export interface CommunityPledge {
  id: string;
  author: string;
  subRegion: string;
  action: string;
  impactScore: number;
  timestamp: string;
  cheersCount: number;
}

export interface AssistantChatResponse {
  answer: string;
  actionableSteps: string[];
  directImpactNote: string;
}
