import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  AqiQuerySchema,
  ChatRequestSchema,
  CommunityCheerSchema,
  CommunityPostInputSchema,
  LegacyChatRequestSchema,
  LegacyRoutineRequestSchema,
  RoutineRequestSchema,
} from '../validation/schemas.ts';
import { getAqiReading } from '../aqi/openMeteo.ts';
import {
  askSmogAssistant,
  generateCustomRoutine,
  PromptGuardrailError,
} from '../ai/gemini.ts';
import { listMonitoredLocations } from '../locations/stations.ts';
import {
  addCommunityPost,
  cheerCommunityPost,
  getCommunityFeed,
} from '../community/pledgeStore.ts';
import {
  formatLegacyAssistantReply,
  mapRoutineToLegacySlots,
  normalizeLegacyFamilyProfile,
} from './adapters.ts';

export interface CreateApiAppOptions {
  /** Maximum AI/mutation requests per IP per minute (defaults to 40). */
  rateLimitMax?: number;
}

function createSlidingWindowRateLimiter(maxRequestsPerMinute: number) {
  const buckets = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const windowStart = now - 60_000;
    const key = req.ip || 'local';
    const timestamps = (buckets.get(key) ?? []).filter((ts) => ts > windowStart);

    if (timestamps.length >= maxRequestsPerMinute) {
      res.status(429).json({
        error: 'Too many requests. Please wait a moment before sending another request.',
      });
      return;
    }

    timestamps.push(now);
    buckets.set(key, timestamps);
    next();
  };
}

/**
 * Creates the Express API application with security headers, Zod input validation,
 * sliding-window rate limiting on AI/write routes, and JSON error handling.
 */
export function createApiApp(options: CreateApiAppOptions = {}): express.Express {
  const app = express();
  const limitMiddleware = createSlidingWindowRateLimiter(options.rateLimitMax ?? 40);

  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    next();
  });

  app.use(express.json({ limit: '4mb' }));

  // Clean JSON syntax-error handler so malformed bodies never leak stack traces
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({ error: 'Malformed JSON request body.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'aeroshield-api' });
  });

  // List monitored Indian stations (coarse metadata only; zero GPS tracking)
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
  app.post('/api/assistant/routine', limitMiddleware, async (req, res) => {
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

    try {
      const { routine, source } = await generateCustomRoutine(
        reading.locationName,
        reading,
        familyProfile,
        { language, focusNote }
      );
      res.json({ routine, reading, source });
    } catch (err) {
      if (err instanceof PromptGuardrailError) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.status(502).json({ error: 'Unable to generate adaptive routine.' });
    }
  });

  // POST /api/assistant/chat
  app.post('/api/assistant/chat', limitMiddleware, async (req, res) => {
    const parsed = ChatRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid chat request payload.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const { question, locationId, familyProfile, language, history, imageAttachment } =
      parsed.data;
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
        history,
        imageAttachment,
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
  app.post('/api/routine/regenerate', limitMiddleware, async (req, res) => {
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

    try {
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
        source,
      });
    } catch (err) {
      if (err instanceof PromptGuardrailError) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.status(502).json({ error: 'Unable to regenerate routine right now.' });
    }
  });

  // UI-compatible endpoint: /api/chat
  app.post('/api/chat', limitMiddleware, async (req, res) => {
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
        history: parsed.data.history,
        imageAttachment: parsed.data.imageAttachment,
      });

      res.json({
        reply: formatLegacyAssistantReply(result),
        source: result.source,
        groundingMetadata: result.groundingMetadata,
      });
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

  app.post('/api/community', limitMiddleware, (req, res) => {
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

  return app;
}
