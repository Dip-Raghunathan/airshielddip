import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  AqiQuerySchema,
  ChatRequestSchema,
  RoutineRequestSchema,
} from './lib/validation/schemas.ts';
import { getAqiReading } from './lib/aqi/openMeteo.ts';
import {
  askSmogAssistant,
  generateCustomRoutine,
  PromptGuardrailError,
} from './lib/ai/gemini.ts';
import { listMonitoredLocations } from './lib/locations/stations.ts';
import {
  addCommunityPost,
  cheerCommunityPost,
  getCommunityFeed,
} from './lib/community/pledgeStore.ts';
import type { FamilyProfile } from './lib/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

/**
 * Normalizes legacy frontend FamilyProfile shapes into the canonical backend FamilyProfile.
 */
function normalizeLegacyFamilyProfile(raw: Record<string, unknown>): FamilyProfile {
  const familySize =
    typeof raw.familySize === 'number' && Number.isFinite(raw.familySize)
      ? Math.max(1, Math.min(15, Math.round(raw.familySize)))
      : 4;
  const hasInfants = Boolean(raw.hasInfants);
  const hasElderly = Boolean(raw.hasElderly ?? raw.hasSeniors);
  const conditions = Array.isArray(raw.conditions) ? raw.conditions : [];
  const hasRespiratoryIssues = Boolean(
    raw.hasRespiratoryIssues ?? conditions.length > 0
  );

  const rawCommute = String(raw.commuteMode ?? raw.defaultCommute ?? 'metro');
  const commuteMode: FamilyProfile['commuteMode'] =
    rawCommute === 'solo' || rawCommute === 'car_solo'
      ? 'car_solo'
      : rawCommute === 'carpool'
      ? 'carpool'
      : rawCommute === 'two_wheeler'
      ? 'two_wheeler'
      : rawCommute === 'bus'
      ? 'bus'
      : rawCommute === 'wfh'
      ? 'wfh'
      : 'metro';

  const hasAirPurifier =
    typeof raw.hasAirPurifier === 'boolean'
      ? raw.hasAirPurifier
      : raw.purifierOwnership !== 'none';

  return {
    familySize,
    hasInfants,
    hasElderly,
    hasRespiratoryIssues,
    commuteMode,
    hasAirPurifier,
    cookingFuel: 'lpg',
    homeInsulation: 'standard',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'aeroshield-api' });
  });

  // List monitored stations (coarse location metadata only; zero user GPS tracking)
  app.get('/api/locations', (_req, res) => {
    res.json({ locations: listMonitoredLocations() });
  });

  // GET /api/aqi?locationId={id}
  app.get('/api/aqi', async (req, res) => {
    const parsed = AqiQuerySchema.safeParse({
      locationId: typeof req.query.locationId === 'string' ? req.query.locationId : '',
    });

    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid or missing locationId parameter.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const reading = await getAqiReading(parsed.data.locationId);
    if (!reading) {
      res.status(404).json({ error: 'Monitored location not found.' });
      return;
    }

    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=60');
    res.json(reading);
  });

  // POST /api/assistant/routine
  app.post('/api/assistant/routine', async (req, res) => {
    const parsed = RoutineRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid routine request payload.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const { locationId, familyProfile, language, focusNote } = parsed.data;
    const reading = await getAqiReading(locationId);
    if (!reading) {
      res.status(404).json({ error: 'Monitored location not found.' });
      return;
    }

    const { routine, source } = await generateCustomRoutine(
      reading.locationName,
      reading,
      familyProfile,
      { language, focusNote }
    );

    res.json({ routine, reading, source });
  });

  // POST /api/assistant/chat
  app.post('/api/assistant/chat', async (req, res) => {
    const parsed = ChatRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid chat request payload.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const { question, locationId, familyProfile, language } = parsed.data;
    const reading = await getAqiReading(locationId);
    if (!reading) {
      res.status(404).json({ error: 'Monitored location not found.' });
      return;
    }

    try {
      const reply = await askSmogAssistant(question, {
        locationName: reading.locationName,
        aqiReading: reading,
        familyProfile,
        language,
      });
      res.json({ ...reply, reading });
    } catch (err) {
      if (err instanceof PromptGuardrailError) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.status(502).json({ error: 'Unable to process assistant request.' });
    }
  });

  // Legacy-compatible UI endpoint: /api/routine/regenerate
  app.post('/api/routine/regenerate', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const stationObj = (body.station ?? {}) as Record<string, unknown>;
    const rawProfile = (body.familyProfile ?? {}) as Record<string, unknown>;

    const locationId =
      typeof stationObj.id === 'string' && stationObj.id.trim()
        ? stationObj.id.trim()
        : 'anand-vihar';
    const language = typeof body.language === 'string' ? body.language : 'en';
    const focusNote = typeof body.focusNote === 'string' ? body.focusNote : '';

    const reading = await getAqiReading(locationId);
    if (!reading) {
      res.status(404).json({ error: 'Station not found.' });
      return;
    }

    const normalizedProfile = normalizeLegacyFamilyProfile(rawProfile);
    const { routine, source } = await generateCustomRoutine(
      reading.locationName,
      reading,
      normalizedProfile,
      { language, focusNote }
    );

    const slotKeys = [
      'morning_inversion',
      'commute_strategy',
      'solar_ventilation',
      'sunset_sealing',
      'night_hygiene',
    ] as const;

    const slots = routine.map((item, idx) => ({
      key: slotKeys[idx] ?? 'night_hygiene',
      timeWindow: item.timeSlot,
      title: item.activity,
      statusLabel:
        item.safetyLevel === 'danger'
          ? 'Strict Shield'
          : item.safetyLevel === 'safe'
          ? 'Optimal Window'
          : 'Caution',
      riskTone:
        item.safetyLevel === 'danger'
          ? 'high'
          : item.safetyLevel === 'safe'
          ? 'safe'
          : 'caution',
      guidance: item.recommendation,
      familyAdaptation: item.inversionRisk,
      actionChecklist: [item.recommendation],
    }));

    res.json({
      summaryNote: `Routine adapted for ${reading.locationName} (AQI ${reading.aqi}, source: ${source}).`,
      slots,
    });
  });

  // Legacy-compatible UI endpoint: /api/chat
  app.post('/api/chat', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const message = typeof body.message === 'string' ? body.message : '';
    const stationObj = (body.station ?? {}) as Record<string, unknown>;
    const rawProfile = (body.familyProfile ?? {}) as Record<string, unknown>;
    const language = typeof body.language === 'string' ? body.language : 'en';

    const locationId =
      typeof stationObj.id === 'string' && stationObj.id.trim()
        ? stationObj.id.trim()
        : 'anand-vihar';

    const reading = await getAqiReading(locationId);
    if (!reading) {
      res.status(404).json({ error: 'Station not found.' });
      return;
    }

    try {
      const result = await askSmogAssistant(message, {
        locationName: reading.locationName,
        aqiReading: reading,
        familyProfile: normalizeLegacyFamilyProfile(rawProfile),
        language,
      });

      const formattedReply = [
        result.answer,
        '',
        ...result.actionableSteps.map((s) => `• ${s}`),
        '',
        `Direct Impact: ${result.directImpactNote}`,
      ].join('\n');

      res.json({ reply: formattedReply });
    } catch (err) {
      if (err instanceof PromptGuardrailError) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.status(502).json({ error: 'Unable to reach assistant service.' });
    }
  });

  // Community Clean Air Wall & Action Pledges
  app.get('/api/community', (_req, res) => {
    res.json(getCommunityFeed());
  });

  app.post('/api/community', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const author = typeof body.author === 'string' ? body.author.trim() : '';
    const neighborhood =
      typeof body.neighborhood === 'string' ? body.neighborhood.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const category = typeof body.category === 'string' ? body.category : 'community';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const impactNote =
      typeof body.impactNote === 'string' ? body.impactNote.trim() : undefined;

    if (!author || !neighborhood || !city || !message) {
      res.status(400).json({
        error: 'Please complete your name, neighborhood, city, and action message.',
      });
      return;
    }

    const created = addCommunityPost({
      author,
      neighborhood,
      city,
      category,
      message,
      impactNote,
    });
    res.status(201).json(created);
  });

  app.post('/api/community/:id/cheer', (req, res) => {
    const id = String(req.params.id || '');
    const action = req.body?.action === 'uncheer' ? 'uncheer' : 'cheer';
    const result = cheerCommunityPost(id, action);
    if (!result) {
      res.status(404).json({ error: 'Community post not found.' });
      return;
    }
    res.json(result);
  });

  const isProduction =
    process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AeroShield server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AeroShield server:', err);
  process.exit(1);
});
