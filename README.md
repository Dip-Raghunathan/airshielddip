# AeroShield — Winter Smog & Urban Clean-Air Defense Assistant

AeroShield is a full-stack GenAI-powered environmental air-hygiene application designed for Indian households navigating severe winter smog and thermal inversions. It pairs live CPCB-aligned air quality telemetry with personalized hourly routines, a pulmonary exposure & emissions impact calculator, low-cost DIY household interventions, and a neighborhood action wall across **English (`en`)**, **Hindi (`hi`)**, and **Bengali (`bn`)**.

---

## Problem Statement Alignment

During North and East Indian winters, cold surface air creates **ground thermal inversions** (mixing height `< 250 m`) that trap vehicular exhaust, construction dust, and biomass smoke at breathing height—especially between **7:00–10:00 AM** and **8:00–11:00 PM**, while midday solar warming (**12:30–3:00 PM**) briefly lifts the boundary layer for safe cross-ventilation.

AeroShield translates raw AQI telemetry into actionable family defense through two synchronized lenses:

1. **Defense Shield (Adaptive Hourly Routine):**
   - Monitors 9 Indian stations (*Anand Vihar, Central Delhi ITO, Noida Sector 62, Gurugram Vikas Sadan, Lucknow Lalbagh, Patna Bailey Road, Kolkata Ballygunge, Mumbai BKC, Bengaluru Hebbal*) via live **Open-Meteo Air Quality & Weather APIs** with localized urban hotspot multipliers and `< 250 m` thermal inversion detection.
   - Compares local PM2.5 directly against the **WHO 24-hour safe guideline (15 µg/m³)** and displays civic **GRAP** advisories.
   - Adapts a 5-slot diurnal schedule around each household's **Family Vulnerability Profile** (household size, infants/toddlers, elderly seniors, asthma/COPD/rhinitis, commute mode, and purifier setup) using **Google Gemini (`@google/genai`)**.
2. **Impact Lens (Exposure & Emissions Calculator) + Frugal Hacks Lab:**
   - Quantifies **Toxic PM2.5 Avoided (µg)**, **Passive Cigarettes Shielded** (Berkeley Earth equivalence), **Tailpipe Exhaust Spared (g)**, **Urban Tree Relief**, and a **0–100 Clean Air Shield Readiness Score**.
   - Connects directly to 4 low-cost, science-backed household interventions (**DIY Corsi-Rosenthal Box**, **Wet Mopping**, **Door & Window Draft Sealing**, and **Kitchen Exhaust Control**).
3. **Multilingual & Multimodal GenAI Advisor + Community Wall:**
   - **Ask AeroShield** injects live station AQI, mixing-layer state, multi-turn conversation history, optional **multimodal haze/filter photo inspection** (`image/jpeg`, `image/png`, `image/webp`), and family profile context into guarded Gemini Q&A (with prompt-injection filtering, `safetySettings`, and strict non-medical air-hygiene boundaries).
   - **Community Wall** enables neighborhoods to post and cheer micro-actions (Metro switches, guard heaters, society wet-mopping, school carpools).

---

## Architecture

```text
├── server.ts                    # Vite dev / static prod entrypoint mounting createApiApp()
├── lib/
│   ├── ai/gemini.ts             # @google/genai client, multimodal/history, guardrails & fallbacks
│   ├── aqi/openMeteo.ts         # Live Open-Meteo sync, CPCB AQI sub-index, 300s TTL cache
│   ├── calculator/impact.ts     # Deterministic pulmonary & emission formulas
│   ├── community/pledgeStore.ts # Seeded Indian community feed & cheer state
│   ├── http/app.ts              # Decoupled Express API factory, rate limiter & JSON error guard
│   ├── http/adapters.ts         # Pure payload & routine response adapters
│   ├── locations/stations.ts    # 9 Indian monitoring stations with coarse coordinates
│   ├── validation/schemas.ts    # Strict Zod request & AI output schemas
│   └── types.ts                 # Shared strict TypeScript domain types
└── src/
    ├── App.tsx                  # Dual-lens UI, live sync, English/Hindi/Bengali switcher
    ├── components/              # Accessible daylight UI sections, ErrorBoundary & drawers
    ├── data/                    # Station baselines, DIY hacks, i18n bundles
    └── utils/                   # Frontend exposure math & routine engine
```

---

## Local Development, Testing & Verification

### 1. Environment Variables
Copy `.env.example` to `.env` and set your Gemini key for live AI responses (the app and test suite automatically fall back to deterministic offline engines when `GEMINI_API_KEY` is omitted or `MOCK_MODE=true`):

```bash
cp .env.example .env
```

### 2. Install & Run

```bash
npm install
npm run dev      # Starts Express + Vite on http://localhost:3000
```

### 3. Typecheck, Lint, Test & Production Build

```bash
npm run lint     # Strict TypeScript (tsc --noEmit) + oxlint (React & jsx-a11y)
npm test         # Offline Vitest unit & Express API integration suite (35 tests)
npm run build    # Production Vite bundle into dist/
npm start        # Runs production server (node server.ts)
```

---

## Key API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/locations` | List 9 monitored Indian stations |
| `GET` | `/api/aqi?locationId=...` | Live Open-Meteo AQI, PM2.5/PM10, weather & inversion status |
| `POST` | `/api/assistant/routine` | Generate validated 5-slot diurnal routine via Gemini |
| `POST` | `/api/assistant/chat` | Context-aware Q&A with prompt-injection guardrails |
| `POST` | `/api/routine/regenerate` | Frontend-adapted routine regeneration endpoint |
| `POST` | `/api/chat` | Frontend-adapted chat endpoint |
| `GET` / `POST` | `/api/community` | Fetch or publish neighborhood clean-air pledges |
| `POST` | `/api/community/:id/cheer` | Cheer or uncheer a community pledge |
