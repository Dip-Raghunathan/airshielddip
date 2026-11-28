import { HourlySmogPoint, MonitoringStation } from '../types/aeroshield';

export const WHO_SAFE_PM25_24H = 15; // µg/m³

export function buildDiurnalCurve(basePm25: number, inversionStrength: number): HourlySmogPoint[] {
  // Typical winter urban smog wave: peaks 7-10 AM and 8-11 PM, dips 12:30-3 PM
  const diurnalMultipliers = [
    1.12, // 00:00
    1.10, // 01:00
    1.08, // 02:00
    1.06, // 03:00
    1.07, // 04:00
    1.11, // 05:00
    1.18, // 06:00
    1.30, // 07:00 morning spike
    1.36, // 08:00 morning peak
    1.28, // 09:00
    1.14, // 10:00
    0.92, // 11:00
    0.72, // 12:00
    0.58, // 13:00 solar mixing trough
    0.55, // 14:00 solar mixing trough
    0.64, // 15:00
    0.82, // 16:00
    0.98, // 17:00 sunset inversion starts
    1.14, // 18:00
    1.25, // 19:00
    1.34, // 20:00 evening peak
    1.38, // 21:00 evening peak
    1.31, // 22:00
    1.20, // 23:00
  ];

  return diurnalMultipliers.map((mult, hour) => {
    const adjustedMult = 1 + (mult - 1) * inversionStrength;
    const pm25 = Math.max(14, Math.round(basePm25 * adjustedMult));
    const isDaytimeDip = hour >= 12 && hour <= 15;
    const mixingHeightM = isDaytimeDip
      ? Math.round(520 - inversionStrength * 140)
      : Math.round(280 - inversionStrength * 120);

    const formattedHour = hour.toString().padStart(2, '0') + ':00';
    return {
      hour,
      label: formattedHour,
      pm25,
      mixingHeightM,
    };
  });
}

export const MONITORING_STATIONS: MonitoringStation[] = [
  {
    id: 'anand-vihar',
    name: 'Anand Vihar',
    city: 'Delhi-NCR',
    region: 'East Delhi Transit Hub',
    aqi: 428,
    band: 'severe',
    pm25: 286,
    pm10: 442,
    tempC: 9,
    windKmh: 3.2,
    humidityPct: 84,
    inversionActive: true,
    mixingLayerM: 165,
    solarWindowStart: '12:45 PM',
    solarWindowEnd: '3:00 PM',
    grapLevel: 'GRAP Stage IV (Severe+)',
    grapAdvisory:
      'Strict indoor shield for children & seniors; diesel heavy vehicles restricted; schools in hybrid mode.',
    hourlyCurve: buildDiurnalCurve(275, 1.05),
  },
  {
    id: 'central-delhi',
    name: 'Central Delhi (ITO)',
    city: 'Delhi-NCR',
    region: 'Central Ridge & Secretariat',
    aqi: 364,
    band: 'very-poor',
    pm25: 218,
    pm10: 356,
    tempC: 10,
    windKmh: 4.5,
    humidityPct: 78,
    inversionActive: true,
    mixingLayerM: 195,
    solarWindowStart: '12:30 PM',
    solarWindowEnd: '3:15 PM',
    grapLevel: 'GRAP Stage IV (Severe)',
    grapAdvisory:
      'Avoid outdoor morning walks; N95 masks required for outdoor transit; wet sweeping & anti-smog sprinklers active.',
    hourlyCurve: buildDiurnalCurve(215, 0.98),
  },
  {
    id: 'noida-sec62',
    name: 'Noida Sector 62',
    city: 'Delhi-NCR',
    region: 'Gautam Buddha Nagar',
    aqi: 392,
    band: 'very-poor',
    pm25: 245,
    pm10: 388,
    tempC: 9,
    windKmh: 3.8,
    humidityPct: 81,
    inversionActive: true,
    mixingLayerM: 175,
    solarWindowStart: '12:30 PM',
    solarWindowEnd: '3:00 PM',
    grapLevel: 'GRAP Stage IV (Severe)',
    grapAdvisory:
      'Construction halted; WFH encouraged for 50% offices; seal balcony sliding doors before 5 PM.',
    hourlyCurve: buildDiurnalCurve(240, 1.02),
  },
  {
    id: 'gurugram-vikas',
    name: 'Gurugram Vikas Sadan',
    city: 'Delhi-NCR',
    region: 'South NCR Expressway',
    aqi: 342,
    band: 'very-poor',
    pm25: 196,
    pm10: 318,
    tempC: 11,
    windKmh: 5.4,
    humidityPct: 73,
    inversionActive: true,
    mixingLayerM: 215,
    solarWindowStart: '12:30 PM',
    solarWindowEnd: '3:30 PM',
    grapLevel: 'GRAP Stage III (Very Poor)',
    grapAdvisory:
      'Use Metro or carpool along NH-48; keep asthma rescue inhalers accessible during early commute.',
    hourlyCurve: buildDiurnalCurve(194, 0.92),
  },
  {
    id: 'lahore-gulberg',
    name: 'Lahore Gulberg III',
    city: 'Lahore',
    region: 'Punjab Basin',
    aqi: 412,
    band: 'severe',
    pm25: 271,
    pm10: 415,
    tempC: 10,
    windKmh: 2.9,
    humidityPct: 86,
    inversionActive: true,
    mixingLayerM: 155,
    solarWindowStart: '1:00 PM',
    solarWindowEnd: '3:00 PM',
    grapLevel: 'Smog Emergency Level 4',
    grapAdvisory:
      'Green lockdown zones enforced; mandatory masks for outdoor work; evening park & market curfews.',
    hourlyCurve: buildDiurnalCurve(265, 1.06),
  },
  {
    id: 'lucknow-lalbagh',
    name: 'Lucknow Lalbagh',
    city: 'Lucknow',
    region: 'Central Gomti Plains',
    aqi: 338,
    band: 'very-poor',
    pm25: 188,
    pm10: 294,
    tempC: 11,
    windKmh: 4.1,
    humidityPct: 79,
    inversionActive: true,
    mixingLayerM: 210,
    solarWindowStart: '12:30 PM',
    solarWindowEnd: '3:15 PM',
    grapLevel: 'Winter Smog Alert Stage III',
    grapAdvisory:
      'Avoid evening roadside exposure near dense intersections; wet-mop floors twice daily.',
    hourlyCurve: buildDiurnalCurve(186, 0.94),
  },
  {
    id: 'patna-bailey',
    name: 'Patna Bailey Road',
    city: 'Patna',
    region: 'Gangetic Floodplain',
    aqi: 356,
    band: 'very-poor',
    pm25: 204,
    pm10: 330,
    tempC: 12,
    windKmh: 3.9,
    humidityPct: 82,
    inversionActive: true,
    mixingLayerM: 190,
    solarWindowStart: '12:30 PM',
    solarWindowEnd: '3:15 PM',
    grapLevel: 'GRAP Stage III Advisory',
    grapAdvisory:
      'High river-valley humidity binds fine dust; keep infant cribs away from unsealed window sills.',
    hourlyCurve: buildDiurnalCurve(202, 0.96),
  },
  {
    id: 'kolkata-victoria',
    name: 'Kolkata Ballygunge',
    city: 'Kolkata',
    region: 'Lower Bengal Delta',
    aqi: 254,
    band: 'poor',
    pm25: 132,
    pm10: 226,
    tempC: 16,
    windKmh: 6.2,
    humidityPct: 74,
    inversionActive: true,
    mixingLayerM: 235,
    solarWindowStart: '12:00 PM',
    solarWindowEnd: '3:30 PM',
    grapLevel: 'GRAP Stage II (Poor)',
    grapAdvisory:
      'Evening cooling traps coal and diesel soot near ground level; shift outdoor errands to midday.',
    hourlyCurve: buildDiurnalCurve(130, 0.85),
  },
  {
    id: 'mumbai-bkc',
    name: 'Mumbai BKC',
    city: 'Mumbai',
    region: 'Bandra Kurla Complex',
    aqi: 178,
    band: 'poor',
    pm25: 84,
    pm10: 158,
    tempC: 23,
    windKmh: 11.4,
    humidityPct: 68,
    inversionActive: false,
    mixingLayerM: 390,
    solarWindowStart: '11:30 AM',
    solarWindowEnd: '4:00 PM',
    grapLevel: 'GRAP Stage I (Moderate-Poor)',
    grapAdvisory:
      'Sea-breeze reversal temporarily stalls particulates in late mornings; keep construction dust dampened.',
    hourlyCurve: buildDiurnalCurve(84, 0.65),
  },
  {
    id: 'bengaluru-hebbal',
    name: 'Bengaluru Hebbal',
    city: 'Bengaluru',
    region: 'North Outer Ring Corridor',
    aqi: 96,
    band: 'moderate',
    pm25: 34,
    pm10: 68,
    tempC: 20,
    windKmh: 13.8,
    humidityPct: 61,
    inversionActive: false,
    mixingLayerM: 580,
    solarWindowStart: '10:30 AM',
    solarWindowEnd: '4:30 PM',
    grapLevel: 'Moderate Baseline',
    grapAdvisory:
      'Good convective dispersion during midday; asthmatic commuters should still mask along heavy traffic corridors.',
    hourlyCurve: buildDiurnalCurve(34, 0.45),
  },
  {
    id: 'dhaka-gulshan',
    name: 'Dhaka Gulshan-2',
    city: 'Dhaka',
    region: 'Dhaka Metropolitan Basin',
    aqi: 374,
    band: 'very-poor',
    pm25: 224,
    pm10: 362,
    tempC: 15,
    windKmh: 4.0,
    humidityPct: 79,
    inversionActive: true,
    mixingLayerM: 185,
    solarWindowStart: '12:15 PM',
    solarWindowEnd: '3:00 PM',
    grapLevel: 'Winter Brick-Kiln & Smog Alert',
    grapAdvisory:
      'Brick-kiln windward smoke traps fine soot under 200m overnight; seal balcony sliders by 5 PM and run indoor filtration.',
    hourlyCurve: buildDiurnalCurve(224, 0.96),
  },
];
