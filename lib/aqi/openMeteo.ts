import type { AqiReading, AqiSeverity, MonitoredLocation } from '../types.ts';
import { getMonitoredLocationById } from '../locations/stations.ts';

interface OpenMeteoCurrentResponse {
  current?: {
    time?: string;
    pm10?: number;
    pm2_5?: number;
    nitrogen_dioxide?: number;
    boundary_layer_height?: number;
  };
}

interface OpenMeteoWeatherResponse {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    wind_speed_10m?: number;
  };
}

interface CacheEntry {
  reading: AqiReading;
  expiresAtMs: number;
}

const CACHE_TTL_MS = 300 * 1000; // 300s server-side cache (revalidate: 300)
const readingCache = new Map<string, CacheEntry>();

export function clearAqiCache(): void {
  readingCache.clear();
}

/**
 * Computes CPCB-aligned Indian AQI from PM2.5 and PM10 concentrations (µg/m³).
 */
export function calculateAqiFromParticulates(pm25: number, pm10: number): number {
  const subIndexPm25 = linearBreakpoint(pm25, [
    [0, 30, 0, 50],
    [30, 60, 51, 100],
    [60, 90, 101, 200],
    [90, 120, 201, 300],
    [120, 250, 301, 400],
    [250, 500, 401, 500],
  ]);

  const subIndexPm10 = linearBreakpoint(pm10, [
    [0, 50, 0, 50],
    [50, 100, 51, 100],
    [100, 250, 101, 200],
    [250, 350, 201, 300],
    [350, 430, 301, 400],
    [430, 600, 401, 500],
  ]);

  return Math.max(10, Math.min(500, Math.round(Math.max(subIndexPm25, subIndexPm10))));
}

function linearBreakpoint(
  concentration: number,
  bands: ReadonlyArray<readonly [number, number, number, number]>
): number {
  const c = Math.max(0, concentration);
  for (const [cLow, cHigh, iLow, iHigh] of bands) {
    if (c <= cHigh) {
      return ((iHigh - iLow) / (cHigh - cLow)) * (c - cLow) + iLow;
    }
  }
  const last = bands[bands.length - 1];
  const extra = (c - last[1]) * 0.4;
  return Math.min(500, last[3] + extra);
}

export function classifyAqiSeverity(aqi: number): {
  severity: AqiSeverity;
  healthAdvisory: string;
} {
  if (aqi <= 50) {
    return {
      severity: 'good',
      healthAdvisory: 'Air quality is clean; safe for normal outdoor activities and ventilation.',
    };
  }
  if (aqi <= 100) {
    return {
      severity: 'moderate',
      healthAdvisory:
        'Acceptable baseline; sensitive individuals with asthma should limit sustained roadside exertion.',
    };
  }
  if (aqi <= 200) {
    return {
      severity: 'poor',
      healthAdvisory:
        'Breathing discomfort likely for children, seniors, and asthmatics; move exercise indoors.',
    };
  }
  if (aqi <= 300) {
    return {
      severity: 'verypoor',
      healthAdvisory:
        'Very Poor air: keep windows closed during morning/evening peaks and wear snug N95 masks outdoors.',
    };
  }
  if (aqi <= 400) {
    return {
      severity: 'severe',
      healthAdvisory:
        'Severe smog alert: maintain strict indoor filtration, wet-mop surfaces, and halt outdoor exertion.',
    };
  }
  return {
    severity: 'hazardous',
    healthAdvisory:
      'Hazardous emergency (GRAP Stage IV+): protect infants, seniors, and respiratory patients in sealed filtered rooms.',
  };
}

/**
 * Detects ground thermal inversion during nocturnal/early-morning cooling hours
 * (7–10 AM, 8–11 PM, or overnight 0–6 AM) or when boundary layer height < 250m.
 */
export function detectThermalInversion(params: {
  localHour: number;
  boundaryLayerHeightM?: number;
  windSpeedKmh: number;
}): { isInversionActive: boolean; inversionDescription: string } {
  const { localHour, boundaryLayerHeightM, windSpeedKmh } = params;

  const isMorningInversionWindow = localHour >= 6 && localHour <= 10;
  const isEveningInversionWindow = localHour >= 19 && localHour <= 23;
  const isOvernightTrap = localHour >= 0 && localHour < 6;
  const isLowBoundaryLayer =
    typeof boundaryLayerHeightM === 'number' && boundaryLayerHeightM < 250;
  const isCalmCoolingAir = windSpeedKmh < 5 && (localHour < 11 || localHour >= 17);

  if (isLowBoundaryLayer || isMorningInversionWindow || isEveningInversionWindow || isOvernightTrap || isCalmCoolingAir) {
    const heightText =
      typeof boundaryLayerHeightM === 'number'
        ? `${Math.round(boundaryLayerHeightM)}m`
        : '<250m';
    return {
      isInversionActive: true,
      inversionDescription: `Cold ground thermal inversion active (mixing lid ~${heightText}), trapping vehicular and biomass smoke close to breathing height.`,
    };
  }

  return {
    isInversionActive: false,
    inversionDescription:
      'Daytime solar heating has lifted the boundary layer (>350m), enabling brief cross-ventilation dispersion.',
  };
}

function getLocalHourInAsiaKolkata(date: Date): number {
  // Use UTC + 5h30m deterministic offset for IST without locale runtime quirks
  const istMs = date.getTime() + 330 * 60 * 1000;
  return new Date(istMs).getUTCHours();
}

function buildBaselineReading(
  location: MonitoredLocation,
  now: Date
): AqiReading {
  const localHour = getLocalHourInAsiaKolkata(now);
  const inversion = detectThermalInversion({
    localHour,
    boundaryLayerHeightM:
      localHour >= 12 && localHour <= 15 ? 420 : location.baselineWindKmh < 5 ? 180 : 230,
    windSpeedKmh: location.baselineWindKmh,
  });

  // Apply diurnal variation and hotspot factor
  const diurnalFactor =
    localHour >= 12 && localHour <= 15
      ? 0.68
      : localHour >= 7 && localHour <= 10
      ? 1.12
      : localHour >= 20 && localHour <= 23
      ? 1.15
      : 1.0;

  const pm25 = Math.round(location.baselinePm25 * diurnalFactor * (location.typicalHotspotFactor > 1.2 ? 1.04 : 1.0));
  const pm10 = Math.round(location.baselinePm10 * diurnalFactor);
  const no2 = Math.round(location.baselineNo2 * diurnalFactor);
  const aqi = calculateAqiFromParticulates(pm25, pm10);
  const { severity, healthAdvisory } = classifyAqiSeverity(aqi);

  return {
    locationId: location.id,
    locationName: `${location.name}, ${location.city}`,
    timestamp: now.toISOString(),
    aqi,
    pm25,
    pm10,
    no2,
    temperature: location.baselineTempC,
    humidity: location.baselineHumidityPct,
    windSpeed: location.baselineWindKmh,
    isInversionActive: inversion.isInversionActive,
    inversionDescription: inversion.inversionDescription,
    severity,
    healthAdvisory,
    source: 'offline-baseline',
  };
}

export interface GetAqiOptions {
  mockMode?: boolean;
  now?: Date;
  fetchImpl?: typeof fetch;
  bypassCache?: boolean;
}

export async function getAqiReading(
  locationId: string,
  options: GetAqiOptions = {}
): Promise<AqiReading | null> {
  const location = getMonitoredLocationById(locationId);
  if (!location) {
    return null;
  }

  const now = options.now ?? new Date();
  const isMock =
    options.mockMode ??
    (process.env.MOCK_MODE === 'true' || process.env.NODE_ENV === 'test');

  if (!options.bypassCache && !isMock) {
    const cached = readingCache.get(location.id);
    if (cached && cached.expiresAtMs > now.getTime()) {
      return cached.reading;
    }
  }

  if (isMock) {
    return buildBaselineReading(location, now);
  }

  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchFn !== 'function') {
    return buildBaselineReading(location, now);
  }

  const url =
    `https://air-quality-api.open-meteo.com/v1/air-quality` +
    `?latitude=${encodeURIComponent(String(location.latitude))}` +
    `&longitude=${encodeURIComponent(String(location.longitude))}` +
    `&current=pm10,pm2_5,nitrogen_dioxide,boundary_layer_height` +
    `&timezone=Asia%2FKolkata`;

  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${encodeURIComponent(String(location.latitude))}` +
    `&longitude=${encodeURIComponent(String(location.longitude))}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m` +
    `&timezone=Asia%2FKolkata`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const [response, weatherResponse] = await Promise.all([
      fetchFn(url, { signal: controller.signal }),
      fetchFn(weatherUrl, { signal: controller.signal }).catch(() => null),
    ]);
    clearTimeout(timeoutId);

    if (!response.ok) {
      return buildBaselineReading(location, now);
    }

    const payload = (await response.json()) as OpenMeteoCurrentResponse;
    const rawPm25 = payload.current?.pm2_5;
    const rawPm10 = payload.current?.pm10;
    const rawNo2 = payload.current?.nitrogen_dioxide;

    if (typeof rawPm25 !== 'number' || typeof rawPm10 !== 'number') {
      return buildBaselineReading(location, now);
    }

    let temperature = location.baselineTempC;
    let humidity = location.baselineHumidityPct;
    let windSpeed = location.baselineWindKmh;

    if (weatherResponse && weatherResponse.ok) {
      try {
        const weatherPayload = (await weatherResponse.json()) as OpenMeteoWeatherResponse;
        if (typeof weatherPayload.current?.temperature_2m === 'number') {
          temperature = Math.round(weatherPayload.current.temperature_2m);
        }
        if (typeof weatherPayload.current?.relative_humidity_2m === 'number') {
          humidity = Math.round(weatherPayload.current.relative_humidity_2m);
        }
        if (typeof weatherPayload.current?.wind_speed_10m === 'number') {
          windSpeed = Number(weatherPayload.current.wind_speed_10m.toFixed(1));
        }
      } catch (weatherErr) {
        console.warn('Open-Meteo weather parse fallback:', weatherErr instanceof Error ? weatherErr.message : 'unknown');
      }
    }

    // Apply localized urban hotspot multiplier
    const pm25 = Math.round(rawPm25 * location.typicalHotspotFactor);
    const pm10 = Math.round(rawPm10 * location.typicalHotspotFactor);
    const no2 = Math.round((rawNo2 ?? location.baselineNo2) * location.typicalHotspotFactor);

    const aqi = calculateAqiFromParticulates(pm25, pm10);
    const { severity, healthAdvisory } = classifyAqiSeverity(aqi);
    const localHour = getLocalHourInAsiaKolkata(now);
    const inversion = detectThermalInversion({
      localHour,
      boundaryLayerHeightM: payload.current?.boundary_layer_height,
      windSpeedKmh: windSpeed,
    });

    const reading: AqiReading = {
      locationId: location.id,
      locationName: `${location.name}, ${location.city}`,
      timestamp: now.toISOString(),
      aqi,
      pm25,
      pm10,
      no2,
      temperature,
      humidity,
      windSpeed,
      isInversionActive: inversion.isInversionActive,
      inversionDescription: inversion.inversionDescription,
      severity,
      healthAdvisory,
      source: 'open-meteo',
    };

    readingCache.set(location.id, {
      reading,
      expiresAtMs: now.getTime() + CACHE_TTL_MS,
    });

    return reading;
  } catch (err) {
    console.warn('Open-Meteo live AQI fetch fallback:', err instanceof Error ? err.message : 'unknown');
    return buildBaselineReading(location, now);
  }
}
