import type {
  ChannelId,
  GeneratedVariant,
  GenerateVariantsResult,
  GlossaryEntry,
  PolishResult,
  Profile,
  ToneId,
} from '../types';
import {
  buildGeneratePrompt,
  buildPolishPrompt,
  buildSystemPrompt,
} from './prompt';

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

const GENERATE_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    variants: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          text: { type: 'string' },
          notes: { type: 'string' },
        },
        required: ['label', 'text'],
      },
    },
  },
  required: ['variants'],
};

export class GeminiApiError extends Error {
  status: number;
  rawMessage: string;

  constructor(status: number, rawMessage: string) {
    super(`HTTP ${status}: ${rawMessage}`);
    this.name = 'GeminiApiError';
    this.status = status;
    this.rawMessage = rawMessage;
  }
}

export function isModelUnavailableError(err: unknown): err is GeminiApiError {
  if (!(err instanceof GeminiApiError)) return false;
  return (
    (err.status === 400 || err.status === 404) &&
    err.rawMessage.toLowerCase().includes('no longer available')
  );
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    message?: string;
    code?: number;
    status?: string;
  };
}

function stripFencesAndSlice(raw: string): string {
  const withoutFences = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const firstBrace = withoutFences.indexOf('{');
  const lastBrace = withoutFences.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return withoutFences.slice(firstBrace, lastBrace + 1);
  }
  return withoutFences;
}

function tryParseJson<T>(raw: string): { ok: true; value: T } | { ok: false } {
  const candidate = stripFencesAndSlice(raw);
  try {
    return { ok: true, value: JSON.parse(candidate) as T };
  } catch {
    return { ok: false };
  }
}

function rescueVariantsFromTruncated(raw: string): GeneratedVariant[] {
  const rescued: GeneratedVariant[] = [];
  const cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '');

  const variantsIdx = cleaned.indexOf('"variants"');
  const searchArea = variantsIdx !== -1 ? cleaned.slice(variantsIdx) : cleaned;

  let depth = 0;
  let objStart = -1;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < searchArea.length; i++) {
    const ch = searchArea[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === '{') {
      if (depth === 0) objStart = i;
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0 && objStart !== -1) {
        const chunk = searchArea.slice(objStart, i + 1);
        try {
          const parsed = JSON.parse(chunk) as Partial<GeneratedVariant>;
          if (typeof parsed.label === 'string' && typeof parsed.text === 'string') {
            rescued.push({
              label: parsed.label,
              text: parsed.text,
              notes: typeof parsed.notes === 'string' ? parsed.notes : undefined,
            });
          }
        } catch {
          // Ignore incomplete object
        }
        objStart = -1;
      }
    }
  }

  return rescued;
}

async function callGeminiRaw(params: {
  apiKey: string;
  model: string;
  systemInstruction: string;
  userPrompt: string;
  maxOutputTokens: number;
  responseSchema?: object;
}): Promise<string> {
  const key = params.apiKey.trim();
  if (!key) {
    throw new Error('Falta tu Gemini API Key. Agrégala en la pestaña Ajustes.');
  }

  const endpoint = `${GEMINI_BASE_URL}/${encodeURIComponent(params.model)}:generateContent`;

  const generationConfig: Record<string, unknown> = {
    maxOutputTokens: params.maxOutputTokens,
    responseMimeType: 'application/json',
    thinkingConfig: {
      thinkingLevel: 'MEDIUM',
    },
  };
  if (params.responseSchema) {
    generationConfig.responseJsonSchema = params.responseSchema;
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': key,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: params.systemInstruction }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: params.userPrompt }],
        },
      ],
      generationConfig,
    }),
  });

  const rawBody = await res.text();
  let data: GeminiResponse = {};
  try {
    data = JSON.parse(rawBody) as GeminiResponse;
  } catch {
    if (!res.ok) {
      throw new GeminiApiError(res.status, rawBody || res.statusText);
    }
    throw new GeminiApiError(res.status, rawBody);
  }

  if (!res.ok) {
    const rawMessage = data.error?.message || rawBody || res.statusText;
    throw new GeminiApiError(res.status, rawMessage);
  }

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new GeminiApiError(res.status, rawBody || 'Empty candidates in Gemini response');
  }

  return rawText;
}

export async function generatePitchVariants(params: {
  apiKey: string;
  model: string;
  profile: Profile;
  glossary: GlossaryEntry[];
  brief: string;
  channel: ChannelId;
  tone: ToneId;
}): Promise<GenerateVariantsResult> {
  const systemInstruction = buildSystemPrompt(params.profile, params.glossary);
  const userPrompt = buildGeneratePrompt(params.brief, params.channel, params.tone);

  const firstRaw = await callGeminiRaw({
    apiKey: params.apiKey,
    model: params.model,
    systemInstruction,
    userPrompt,
    maxOutputTokens: 65536,
    responseSchema: GENERATE_RESPONSE_SCHEMA,
  });

  const firstParsed = tryParseJson<{ variants?: GeneratedVariant[] }>(firstRaw);
  if (firstParsed.ok && Array.isArray(firstParsed.value.variants) && firstParsed.value.variants.length > 0) {
    return { variants: firstParsed.value.variants.slice(0, 3) };
  }

  // Retry once asking Gemini to complete the truncated JSON
  let bestRaw = firstRaw;
  try {
    const retryRaw = await callGeminiRaw({
      apiKey: params.apiKey,
      model: params.model,
      systemInstruction,
      userPrompt: `${firstRaw}\n\nComplete the JSON only, no prose`,
      maxOutputTokens: 65536,
      responseSchema: GENERATE_RESPONSE_SCHEMA,
    });

    const retryParsed = tryParseJson<{ variants?: GeneratedVariant[] }>(retryRaw);
    if (retryParsed.ok && Array.isArray(retryParsed.value.variants) && retryParsed.value.variants.length > 0) {
      return { variants: retryParsed.value.variants.slice(0, 3) };
    }

    const combinedParsed = tryParseJson<{ variants?: GeneratedVariant[] }>(firstRaw + retryRaw);
    if (combinedParsed.ok && Array.isArray(combinedParsed.value.variants) && combinedParsed.value.variants.length > 0) {
      return { variants: combinedParsed.value.variants.slice(0, 3) };
    }

    bestRaw = retryRaw.length > firstRaw.length ? retryRaw : firstRaw;
  } catch {
    // Keep bestRaw from first attempt for rescue
  }

  const rescued = rescueVariantsFromTruncated(bestRaw);
  return {
    variants: rescued.slice(0, 3),
    rawFallback: bestRaw,
  };
}

export async function polishEnglishDraft(params: {
  apiKey: string;
  model: string;
  profile: Profile;
  glossary: GlossaryEntry[];
  draft: string;
}): Promise<PolishResult> {
  const systemInstruction = buildSystemPrompt(params.profile, params.glossary);
  const userPrompt = buildPolishPrompt(params.draft);

  const rawText = await callGeminiRaw({
    apiKey: params.apiKey,
    model: params.model,
    systemInstruction,
    userPrompt,
    maxOutputTokens: 65536,
  });

  const parsed = tryParseJson<PolishResult>(rawText);
  if (!parsed.ok) {
    throw new GeminiApiError(200, `Invalid JSON output: ${rawText}`);
  }

  const result = parsed.value;
  return {
    corrected: result.corrected || '',
    translatedScore:
      typeof result.translatedScore === 'number'
        ? Math.max(0, Math.min(100, Math.round(result.translatedScore)))
        : 0,
    flags: Array.isArray(result.flags) ? result.flags : [],
    changes: Array.isArray(result.changes) ? result.changes : [],
  };
}
