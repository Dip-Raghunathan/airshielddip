import { beforeEach, describe, expect, it } from 'vitest';
import {
  calculateAqiFromParticulates,
  classifyAqiSeverity,
  clearAqiCache,
  detectThermalInversion,
  getAqiReading,
} from './openMeteo';
import { getMonitoredLocationById, listMonitoredLocations } from '../locations/stations';

describe('Open-Meteo AQI & Inversion Service', () => {
  beforeEach(() => {
    clearAqiCache();
  });

  it('covers all major target cities including Delhi-NCR, Mumbai, Kolkata, Lucknow, Patna, Bengaluru, Lahore, and Dhaka', () => {
    const locations = listMonitoredLocations();
    const cities = new Set(locations.map((l) => l.city));
    expect(cities.has('Delhi-NCR')).toBe(true);
    expect(cities.has('Mumbai')).toBe(true);
    expect(cities.has('Kolkata')).toBe(true);
    expect(cities.has('Lucknow')).toBe(true);
    expect(cities.has('Patna')).toBe(true);
    expect(cities.has('Bengaluru')).toBe(true);
    expect(cities.has('Lahore')).toBe(true);
    expect(cities.has('Dhaka')).toBe(true);
    expect(getMonitoredLocationById('anand-vihar')?.typicalHotspotFactor).toBeGreaterThan(1.2);
  });

  it('classifies AQI severity bands accurately from good to hazardous', () => {
    expect(classifyAqiSeverity(35).severity).toBe('good');
    expect(classifyAqiSeverity(88).severity).toBe('moderate');
    expect(classifyAqiSeverity(165).severity).toBe('poor');
    expect(classifyAqiSeverity(265).severity).toBe('verypoor');
    expect(classifyAqiSeverity(355).severity).toBe('severe');
    expect(classifyAqiSeverity(440).severity).toBe('hazardous');
  });

  it('detects ground thermal inversion during morning/evening cooling peaks and clears during midday solar mixing', () => {
    const morningPeak = detectThermalInversion({
      localHour: 8,
      boundaryLayerHeightM: 170,
      windSpeedKmh: 3.5,
    });
    expect(morningPeak.isInversionActive).toBe(true);

    const eveningPeak = detectThermalInversion({
      localHour: 21,
      boundaryLayerHeightM: 190,
      windSpeedKmh: 3.0,
    });
    expect(eveningPeak.isInversionActive).toBe(true);

    const solarWindow = detectThermalInversion({
      localHour: 14,
      boundaryLayerHeightM: 480,
      windSpeedKmh: 9.2,
    });
    expect(solarWindow.isInversionActive).toBe(false);
  });

  it('returns deterministic offline baseline reading in mock mode without network', async () => {
    const morningUtcForIst8Am = new Date('2026-11-28T02:30:00Z'); // 08:00 IST
    const reading = await getAqiReading('anand-vihar', {
      mockMode: true,
      now: morningUtcForIst8Am,
    });

    expect(reading).not.toBeNull();
    expect(reading?.locationId).toBe('anand-vihar');
    expect(reading?.source).toBe('offline-baseline');
    expect(reading?.isInversionActive).toBe(true);
    expect(reading?.aqi).toBeGreaterThan(350);
  });

  it('applies hotspot factor to mocked Open-Meteo response and falls back gracefully on network failure', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          current: {
            pm2_5: 200,
            pm10: 300,
            nitrogen_dioxide: 50,
            boundary_layer_height: 160,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );

    const liveReading = await getAqiReading('anand-vihar', {
      mockMode: false,
      fetchImpl: mockFetch,
      bypassCache: true,
    });

    expect(liveReading).not.toBeNull();
    expect(liveReading?.source).toBe('open-meteo');
    // 200 * 1.28 hotspot factor = 256
    expect(liveReading?.pm25).toBe(256);
    expect(liveReading?.aqi).toBe(calculateAqiFromParticulates(256, 384));

    const failingFetch: typeof fetch = async () => {
      throw new Error('Offline simulated');
    };
    const fallbackReading = await getAqiReading('dhaka-gulshan', {
      mockMode: false,
      fetchImpl: failingFetch,
      bypassCache: true,
    });
    expect(fallbackReading).not.toBeNull();
    expect(fallbackReading?.source).toBe('offline-baseline');
  });

  it('returns null for unknown station IDs', async () => {
    const missing = await getAqiReading('unknown-station-xyz', { mockMode: true });
    expect(missing).toBeNull();
  });
});
