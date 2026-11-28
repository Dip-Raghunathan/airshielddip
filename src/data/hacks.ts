import { CleanAirHack } from '../types/aeroshield';

export const CLEAN_AIR_HACKS: CleanAirHack[] = [
  {
    id: 'corsi-rosenthal',
    title: 'Corsi-Rosenthal Box',
    tagline: 'Hospital-grade room filtration built in 25 minutes for a fraction of retail purifier cost.',
    imageUrl: '/src/assets/images/hack_corsi_rosenthal_1795868062268.jpg',
    costEstimate: '₹1,800 – ₹2,500',
    setupTime: '25 mins',
    efficacyRating: '85% PM2.5 Reduction',
    efficacyPercent: 85,
    materials: [
      '4 × MERV-13 pleated HVAC filter panels (20×20×1 in or 16×20 in)',
      '1 × 20-inch square box fan (or standard high-flow floor fan)',
      '1 roll wide cloth duct tape or painter masking tape',
      'Sturdy cardboard sheet for the bottom seal base',
    ],
    steps: [
      'Inspect filter arrows so all four MERV-13 pleats point inward toward the cube center.',
      'Tape the 4 panels edge-to-edge into a hollow square, sealing seams completely with zero gaps.',
      'Cut a square cardboard base and tape it tightly to the bottom of the filter cube.',
      'Mount the box fan face-up on the top opening, blowing clean air upward; tape corner gaps with a cardboard shroud.',
    ],
    mechanism:
      'Pulling air through four pleated filter walls quadruples surface area, cutting airflow resistance while delivering higher Clean Air Delivery Rate (CADR) than many ₹15,000 commercial HEPA units.',
    mythBuster:
      'Indoor houseplants alone remove less than 1% of PM2.5 particulates per room volume — mechanical MERV-13 filtration is ~100× more effective during winter smog.',
  },
  {
    id: 'wet-mopping',
    title: 'Zero-Aerosol Wet-Mop Protocol',
    tagline: 'Capture settled soot and heavy metals without kicking toxic dust back into breathing height.',
    imageUrl: '/src/assets/images/hack_wet_mopping_1795868062450.jpg',
    costEstimate: '₹150 – ₹400',
    setupTime: '12 mins daily',
    efficacyRating: '70% Less Resuspension',
    efficacyPercent: 70,
    materials: [
      'Flat microfiber damp mop or thick cotton floor cloth',
      'Plain lukewarm water bucket (no harsh bleach or pine fragrances)',
      'Damp microfiber cloth for window sills, toys, and bedside tables',
    ],
    steps: [
      'Put away dry bristle brooms and jhadoo during Severe/Very Poor winter smog weeks.',
      'Wring the microfiber mop until damp—not dripping—and wipe in overlapping S-strokes.',
      'Rinse the mop head every single room so captured black carbon isn’t smeared back.',
      'Wipe low-lying infant play mats, table edges, and window ledges with a damp cloth before sunset.',
    ],
    mechanism:
      'Winter PM2.5 settles overnight onto floors alongside tire-wear metals and PAHs. Dry sweeping mechanically launches these settled particles back into the 0–1.2m zone where toddlers and seated adults breathe.',
    mythBuster:
      'Scented floor disinfectants do not purify indoor air; strong synthetic terpenes react with indoor ozone to create secondary ultra-fine aerosols. Plain water + microfiber is cleaner.',
  },
  {
    id: 'draft-sealing',
    title: 'Thermal Draft & Crevice Sealing',
    tagline: 'Stop cold nocturnal inversion smoke from creeping under balcony doors and window tracks.',
    imageUrl: '/src/assets/images/hack_draft_sealing_1795868063668.jpg',
    costEstimate: '₹200 – ₹600',
    setupTime: '30 mins',
    efficacyRating: '55% Less Smoke Ingress',
    efficacyPercent: 55,
    materials: [
      'Self-adhesive EPDM foam or silicone weather-stripping tape',
      'Rolled towel or fabric door snake for main & balcony door bottoms',
      'Painter’s tape for unused exhaust louvers or AC sleeve gaps',
    ],
    steps: [
      'Run the back of your hand along closed sliding window tracks after 6 PM to feel cold draft lines.',
      'Clean tracks dry and press EPDM/silicone weather-strip along meeting stiles and frame edges.',
      'Place a snug fabric draft stopper across the bottom gap of balcony and entrance doors.',
      'Keep bedrooms positively or neutrally sealed between 6 PM and 10 AM when inversion heights drop below 250m.',
    ],
    mechanism:
      'Warm indoor rooms act like a chimney in cold weather (stack effect), sucking frigid, smog-laden outdoor air through millimeter gaps at floor and sill level.',
    mythBuster:
      'Keeping windows visibly "shut" is rarely airtight — unsealed Indian/South Asian sliding aluminum frames leak up to 1.5 air changes per hour of raw street smog.',
  },
  {
    id: 'kitchen-exhaust',
    title: 'Kitchen Inversion Exhaust Protocol',
    tagline: 'Prevent high-heat tadka, frying, and gas combustion from spiking indoor PM2.5 above 400.',
    imageUrl: '/src/assets/images/hack_kitchen_exhaust_1795868064672.jpg',
    costEstimate: '₹0 – ₹350',
    setupTime: '5 mins per meal',
    efficacyRating: '78% Indoor Spike Cut',
    efficacyPercent: 78,
    materials: [
      'Existing chimney hood or kitchen exhaust fan',
      'Fitted stainless lids for simmering pots and pressure cookers',
      'Back-burner cooking habit + closed kitchen door',
    ],
    steps: [
      'Switch on the chimney or exhaust fan 3 minutes before igniting the stove—and keep it on 10 minutes after.',
      'Cook on rear burners closest to the suction hood rather than front burners.',
      'Use lids while boiling or simmering and lower flame before adding spices for tadka.',
      'Close the kitchen partition door during peak cooking so aerosolized cooking oil doesn’t drift into bedrooms.',
    ],
    mechanism:
      'High-temperature oil aerosolization and LPG combustion generate acute ultrafine PM2.5 bursts (often >500 µg/m³) that get trapped inside tightly sealed winter homes.',
    mythBuster:
      'Burning camphor, dhoop, or scented incense "to purify home air" actually adds concentrated carcinogenic PM2.5 and polycyclic aromatics inside closed rooms.',
  },
];
