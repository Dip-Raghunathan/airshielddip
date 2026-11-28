import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  AqiQuerySchema,
  ChatRequestSchema,
  CommunityCheerSchema,
  CommunityPostInputSchema,
  LegacyChatRequestSchema,
  LegacyRoutineRequestSchema,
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
import {
  formatLegacyAssistantReply,
  mapRoutineToLegacySlots,
  normalizeLegacyFamilyProfile,
} from './lib/http/adapters.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });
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

  // UI-compatible endpoint: /api/routine/regenerate
  app.post('/api/routine/regenerate', async (req, res) => {
    const parsed = LegacyRoutineRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid routine regeneration payload.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const locationId = parsed.data.station?.id ?? 'anand-vihar';
    const reading = await getAqiReading(locationId);
    if (!reading) {
      res.status(404).json({ error: 'Station not found.' });
      return;
    }

    const normalizedProfile = normalizeLegacyFamilyProfile(parsed.data.familyProfile);
    const { routine, source } = await generateCustomRoutine(
      reading.locationName,
      reading,
      normalizedProfile,
      {
        language: parsed.data.language,
        focusNote: parsed.data.focusNote,
      }
    );

    res.json({
      summaryNote: `Routine adapted for ${reading.locationName} (AQI ${reading.aqi}, source: ${source}).`,
      slots: mapRoutineToLegacySlots(routine),
    });
  });

  // UI-compatible endpoint: /api/chat
  app.post('/api/chat', async (req, res) => {
    const parsed = LegacyChatRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid chat message payload.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const locationId = parsed.data.station?.id ?? 'anand-vihar';
    const reading = await getAqiReading(locationId);
    if (!reading) {
      res.status(404).json({ error: 'Station not found.' });
      return;
    }

    try {
      const result = await askSmogAssistant(parsed.data.message, {
        locationName: reading.locationName,
        aqiReading: reading,
        familyProfile: normalizeLegacyFamilyProfile(parsed.data.familyProfile),
        language: parsed.data.language,
      });

      res.json({ reply: formatLegacyAssistantReply(result) });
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
    const parsed = CommunityPostInputSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please complete your name, neighborhood, city, and action message.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const created = addCommunityPost(parsed.data);
    res.status(201).json(created);
  });

  app.post('/api/community/:id/cheer', (req, res) => {
    const parsed = CommunityCheerSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid cheer action.' });
      return;
    }

    const result = cheerCommunityPost(req.params.id, parsed.data.action);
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
