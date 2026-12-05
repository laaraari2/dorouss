import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

function getApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return apiKey;
}

function getAiClient(): GoogleGenAI {
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: getApiKey(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

function getTtsClient(): GoogleGenAI {
  if (!cachedTtsAi) {
    cachedTtsAi = new GoogleGenAI({
      apiKey: getApiKey(),
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsAi;
}

function isTransientError(err: any): boolean {
  const msg = String(err?.message || err || '').toLowerCase();
  const status = err?.status || err?.code;
  // Never retry daily quota exhaustion
  if (
    msg.includes('exceeded your current quota') ||
    msg.includes('generaterequestsperday') ||
    msg.includes('resource_exhausted')
  ) {
    return false;
  }
  return (
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    status === 429 ||
    msg.includes('500') ||
    msg.includes('502') ||
    msg.includes('503') ||
    msg.includes('504') ||
    msg.includes('429') ||
    msg.includes('internal') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('fetch failed') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('timed out')
  );
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callWithRetry<T>(fn: () => Promise<T>, retries = 2, timeoutMs = 25000): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await withTimeout(fn(), timeoutMs, 'Gemini API request');
    } catch (err: any) {
      lastError = err;
      if (attempt < retries && isTransientError(err)) {
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
        continue;
      }
      break;
    }
  }
  throw lastError;
}

async function generateWithFallback(params: {
  contents: any;
  config?: Record<string, any>;
  thinkingLevel?: ThinkingLevel;
  timeoutMs?: number;
}) {
  const ai = getAiClient();
  const baseConfig = { ...(params.config || {}) };
  // Never pass deprecated sampling params to Gemini 4
  delete baseConfig.temperature;
  delete baseConfig.topP;
  delete baseConfig.topK;
  delete baseConfig.candidateCount;

  const primaryConfig = {
    ...baseConfig,
    thinkingConfig: {
      thinkingLevel: params.thinkingLevel ?? ThinkingLevel.LOW,
    },
  };

  try {
    return await callWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: params.contents,
          config: primaryConfig,
        }),
      1,
      params.timeoutMs ?? 28000
    );
  } catch (primaryErr: any) {
    if (!isTransientError(primaryErr)) {
      throw primaryErr;
    }
    console.warn('Primary model gemini-4-hydrogen unavailable, falling back to gemini-3.1-flash-lite:', primaryErr?.message);
    return await callWithRetry(
      () =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: params.contents,
          config: baseConfig,
        }),
      1,
      params.timeoutMs ?? 28000
    );
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Generic text / structured JSON generation
  app.post('/api/gemini/generate', async (req, res) => {
    try {
      const { prompt, systemInstruction, responseMimeType, schemaType } = req.body;
      if (!prompt) {
        res.status(400).json({ error: 'Prompt is required' });
        return;
      }

      const config: any = {};
      if (systemInstruction) config.systemInstruction = systemInstruction;
      if (responseMimeType) config.responseMimeType = responseMimeType;

      if (schemaType === 'LESSON_PLAN') {
        config.responseMimeType = 'application/json';
        config.responseSchema = {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
            materials: { type: Type.ARRAY, items: { type: Type.STRING } },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING },
                  activity: { type: Type.STRING },
                  duration: { type: Type.STRING },
                },
                required: ['phase', 'activity', 'duration'],
              },
            },
          },
          required: ['title', 'objectives', 'materials', 'steps'],
        };
      } else if (schemaType === 'EXAM') {
        config.responseMimeType = 'application/json';
        config.responseSchema = {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            level: { type: Type.STRING },
            duration: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  points: { type: Type.STRING },
                  correction: { type: Type.STRING },
                },
                required: ['text', 'points', 'correction'],
              },
            },
          },
          required: ['title', 'level', 'duration', 'questions'],
        };
      } else if (schemaType === 'QUIZ') {
        config.responseMimeType = 'application/json';
        config.responseSchema = {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.NUMBER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['title', 'questions'],
        };
      } else if (schemaType === 'MARKETING') {
        config.responseMimeType = 'application/json';
        config.responseSchema = {
          type: Type.OBJECT,
          properties: {
            hook: { type: Type.STRING },
            body: { type: Type.STRING },
            cta: { type: Type.STRING },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
            strategyTip: { type: Type.STRING },
          },
          required: ['hook', 'body', 'cta', 'hashtags', 'strategyTip'],
        };
      }

      const response = await generateWithFallback({
        contents: prompt,
        config,
        thinkingLevel: ThinkingLevel.LOW,
      });

      res.json({ text: response.text || '' });
    } catch (err: any) {
      console.error('Gemini generate error:', err);
      res.status(500).json({ error: err?.message || 'Generation failed' });
    }
  });

  // Interactive Video-Style Lesson Storyboard generation
  app.post('/api/gemini/interactive-lesson', async (req, res) => {
    try {
      const { level, subject, lessonTitle, isInternational } = req.body;
      if (!lessonTitle) {
        res.status(400).json({ error: 'lessonTitle is required' });
        return;
      }

      const langLabel = isInternational ? 'FRENCH (Moroccan BIOF curriculum)' : 'ARABIC (Moroccan National Curriculum)';
      const prompt = `You are a master Moroccan teacher creating a 6-scene interactive animated video lesson.
Lesson: "${lessonTitle}"
Level: "${level}"
Subject: "${subject}"
Language: ${langLabel}

Create 6 concise, high-impact scenes aligned with the Moroccan Ministry of Education curriculum:
1. INTRO: Engaging problem situation / hook
2. CONCEPT: Core concept 1
3. FORMULA: Core rule / formula / second concept
4. EXAMPLE: Worked practical example step by step
5. CHECKPOINT: Interactive quiz (MUST include checkpointQuestion with 4 options, correctIndex 0-3, explanation)
6. SUMMARY: Golden summary & exam tips

For each scene provide crisp title, short badge, visualType ("INTRO"|"CONCEPT"|"FORMULA"|"EXAMPLE"|"CHECKPOINT"|"SUMMARY"), 2-3 concise keyPoints, central highlightBox (formula in $$...$$ if math/science or key definition), warm spoken narration (2 sentences for TTS), and durationSeconds (12-18). Return valid JSON.`;

      const response = await generateWithFallback({
        contents: prompt,
        thinkingLevel: ThinkingLevel.LOW,
        timeoutMs: 30000,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              totalDurationLabel: { type: Type.STRING },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    badge: { type: Type.STRING },
                    visualType: { type: Type.STRING },
                    keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                    highlightBox: { type: Type.STRING },
                    narration: { type: Type.STRING },
                    durationSeconds: { type: Type.NUMBER },
                    checkpointQuestion: {
                      type: Type.OBJECT,
                      properties: {
                        question: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        correctIndex: { type: Type.NUMBER },
                        explanation: { type: Type.STRING },
                      },
                    },
                  },
                  required: ['title', 'badge', 'visualType', 'keyPoints', 'narration', 'durationSeconds'],
                },
              },
            },
            required: ['title', 'subtitle', 'totalDurationLabel', 'scenes'],
          },
        },
      });

      const rawText = (response.text || '').trim();
      const parsed = JSON.parse(rawText || '{}');
      if (!parsed || !Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
        throw new Error('Empty storyboard returned by model');
      }
      res.json(parsed);
    } catch (err: any) {
      console.error('Interactive lesson error:', err);
      res.status(500).json({ error: err?.message || 'Interactive lesson generation failed' });
    }
  });

  // Text-to-Speech endpoint (requires v1beta client for speechConfig)
  app.post('/api/gemini/tts', async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        res.status(400).json({ error: 'Text is required' });
        return;
      }

      const ttsAi = getTtsClient();
      const response = await callWithRetry(
        () =>
          ttsAi.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [{ role: 'user', parts: [{ text: String(text).slice(0, 1200) }] }],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
          }),
        1,
        20000
      );

      const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
      res.json({ audioBase64 });
    } catch (err: any) {
      const msg = String(err?.message || err || '').toLowerCase();
      const isQuota =
        err?.status === 429 ||
        msg.includes('429') ||
        msg.includes('quota') ||
        msg.includes('resource_exhausted');
      console.warn(`TTS fallback (${isQuota ? 'quota_exceeded' : 'unavailable'}):`, err?.message || err);
      // Return 200 with ttsFallback so client seamlessly switches to browser speech synthesis without noisy 500 console errors
      res.json({
        audioBase64: null,
        ttsFallback: true,
        reason: isQuota ? 'quota_exceeded' : 'unavailable',
      });
    }
  });

  // Vision analysis endpoint (Answer sheets / Dual scanner)
  app.post('/api/gemini/vision', async (req, res) => {
    try {
      const { images, prompt } = req.body;
      if (!Array.isArray(images) || images.length === 0) {
        res.status(400).json({ error: 'At least one image is required' });
        return;
      }

      const parts: any[] = images.map((img: string) => {
        const base64 = img.includes(',') ? img.split(',')[1] : img;
        return { inlineData: { data: base64, mimeType: 'image/jpeg' } };
      });
      parts.push({ text: prompt || 'Analyze these educational documents carefully.' });

      const response = await generateWithFallback({
        contents: { parts },
        thinkingLevel: ThinkingLevel.LOW,
      });

      res.json({ text: response.text || '' });
    } catch (err: any) {
      console.error('Vision error:', err);
      res.status(500).json({ error: err?.message || 'Vision analysis failed' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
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
    console.log(`Prof Maroc AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
