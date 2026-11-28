import { describe, it, expect } from 'vitest';
import {
  getMonitoredLocationById,
  listMonitoredLocations,
  MONITORED_LOCATIONS,
} from './stations.ts';

describe('Monitored Indian stations registry', () => {
  it('lists 9 Indian monitoring stations with valid coordinates', () => {
    const locations = listMonitoredLocations();
    expect(locations.length).toBe(9);
    for (const loc of locations) {
      expect(loc.stateOrCountry.toLowerCase()).toContain('india');
      expect(loc.latitude).toBeGreaterThan(6);
      expect(loc.latitude).toBeLessThan(38);
      expect(loc.longitude).toBeGreaterThan(68);
      expect(loc.longitude).toBeLessThan(98);
    }
  });

  it('looks up stations by id and returns undefined for unknown ids', () => {
    expect(getMonitoredLocationById('anand-vihar')?.city).toBe('Delhi-NCR');
    expect(getMonitoredLocationById('kolkata-victoria')?.city).toBe('Kolkata');
    expect(getMonitoredLocationById('unknown-station')).toBeUndefined();
    expect(listMonitoredLocations()).not.toBe(MONITORED_LOCATIONS);
  });
});
