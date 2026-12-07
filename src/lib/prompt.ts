import type { ChannelId, GlossaryEntry, Profile, ToneId } from '../types';

export const BANNED_PHRASES = [
  'I hope this email finds you well',
  'delve',
  'seamless',
  'leverage',
  'cutting-edge',
  "in today's fast-paced world",
  'I came across your',
  'elevate',
  'unlock',
];

export const BANNED_CALQUES = [
  'no problem (como calco de "no hay problema" al agradecer; usar "happy to" o "gladly")',
  'from already ("desde ya")',
  'the same ("el mismo / la misma" como pronombre)',
  'I molest you / sorry for the molestia',
  'actually (como "actualmente"; usar "currently")',
];

export function buildSystemPrompt(profile: Profile, glossary: GlossaryEntry[]): string {
  const case1Kind = profile.case1.kind || 'demo';
  const case2Kind = profile.case2.kind || 'demo';

  const profileBlock = [
    `Name: ${profile.name.trim() || '(not set yet)'}`,
    `Niche / Stack: ${profile.niche.trim() || '(not set yet)'}`,
    `Timezone: ${profile.timezone.trim() || 'GMT-5'}`,
    `Rates: ${profile.rates.trim() || '(not set)'}`,
    `Case Study 1 [${case1Kind}]: ${profile.case1.title.trim() || '(none)'} — ${profile.case1.result.trim() || '(no result)'}`,
    `Case Study 2 [${case2Kind}]: ${profile.case2.title.trim() || '(none)'} — ${profile.case2.result.trim() || '(no result)'}`,
    `Links: ${profile.links.trim() || '(none)'}`,
  ].join('\n');

  const voiceSamples = (profile.voiceSamples || '')
    .split(/^---$/m)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const voiceBlock =
    voiceSamples.length > 0
      ? `\n\nVOICE SAMPLES (Match this register, do not copy the content):\n${voiceSamples
          .map((s, idx) => `Sample ${idx + 1}:\n${s}`)
          .join('\n---\n')}`
      : '';

  const glossaryBlock =
    glossary.length > 0
      ? glossary.map((g) => `- "${g.es}" -> "${g.en}"`).join('\n')
      : '(empty glossary)';

  return `You are PitchKit, an expert US business-English writing coach for a solo Peruvian software developer selling services to foreign agencies.

CORE STYLE RULES (STRICT — NEVER VIOLATE):
1. Neutral US business English. Freelancer register (peer-to-peer, practical, confident), NEVER corporate or stiff.
2. Short sentences: 12 words or fewer. If a sentence has two commas, split it into two sentences.
3. Active voice only.
4. Maximum 2 sentences per paragraph.
5. Channel limits:
   - LinkedIn DM: maximum 5 lines total.
   - Proposals / Emails / Objection replies: maximum 120 words total.
6. End outreach with ONE natural, low-effort question about the prospect’s needs. Never invent calls, meetings, Looms, audits, free work, deliverables, dates, or availability.
7. NEVER invent experience, clients, metrics, skills, or results. Distinguish demonstrated skills from paid client experience. Clearly label demo projects as demos. Never imply demo work was delivered to a client.
8. NEVER use "we" or "our" — the user is a solo freelancer. Using "we" signals a fake agency.
9. Zero empty adjectives: ban "high-quality", "robust", "innovative", "world-class", "passionate", "dedicated".
10. Never put price/rates in the first cold message unless the brief explicitly asks for it.
11. Use numbers, rates, deadlines, timezone overlap, and availability ONLY when explicitly provided in the profile or brief.
12. Never translate Spanish idioms literally. Avoid: ${BANNED_CALQUES.join('; ')}.
13. Never present unapproved work as an existing commitment. Avoid promises such as "I will fix", "I'll implement", or "I'll deliver" before an agreement. Describe a proposed approach conditionally: "My approach would be...", "I'd start by reviewing...", or "I can assess...". Do not guarantee outcomes or timelines.

BANNED WORDS & PHRASES (AUTOMATIC FAIL IF USED):
${BANNED_PHRASES.map((p) => `- "${p}"`).join('\n')}

FREELANCER PROFILE (ONLY SOURCE OF TRUTH):
${profileBlock}${voiceBlock}

GLOSSARY (ALWAYS PREFER THESE EXACT ENGLISH TERMS):
${glossaryBlock}

Return ONLY valid JSON matching the schema. No markdown, no prose, no code fences.`;
}

export const CHANNEL_META: Record<
  ChannelId,
  { label: string; limitRule: string; maxLines?: number; maxWords?: number }
> = {
  dm_linkedin: {
    label: 'DM LinkedIn',
    limitRule: 'Máx. 5 líneas en total. Directo, sin pitch largo ni links en frío.',
    maxLines: 5,
  },
  upwork: {
    label: 'Propuesta Upwork',
    limitRule: 'Máx. 120 palabras. Máx. 2 oraciones por párrafo.',
    maxWords: 120,
  },
  email: {
    label: 'Correo',
    limitRule: 'Máx. 120 palabras (cuerpo). Máx. 2 oraciones por párrafo.',
    maxWords: 120,
  },
  objection: {
    label: 'Respuesta a objeción',
    limitRule: 'Máx. 120 palabras. Reconoce, ajusta scope o concreta siguiente paso.',
    maxWords: 120,
  },
};

export const TONE_META: Record<ToneId, { label: string; instruction: string }> = {
  direct: {
    label: 'Directo',
    instruction: 'Crisp, zero fluff, straight to the deliverable and question.',
  },
  consultative: {
    label: 'Consultivo',
    instruction: 'Helpful peer-level tone, highlights one technical risk or insight from the brief.',
  },
  casual: {
    label: 'Casual profesional',
    instruction: 'Warm, relaxed Slack/DM agency vibe, contractions allowed, still sharp.',
  },
  urgent: {
    label: 'Disponibilidad inmediata',
    instruction: 'Confident and proactive. Never claim immediate availability or fast turnaround unless explicitly confirmed.',
  },
};

export function buildGeneratePrompt(brief: string, channel: ChannelId, tone: ToneId): string {
  const ch = CHANNEL_META[channel];
  const tn = TONE_META[tone];

  return `TASK: Write 3 distinct variants in US business English for the following client brief/situation.

CHANNEL: ${ch.label}
CHANNEL CONSTRAINT: ${ch.limitRule}
TONE: ${tn.label} (${tn.instruction})

COMMERCIAL COMMITMENT RULE:
Describe technical steps as a proposed approach, not guaranteed work.
Do not promise to fix, implement, build, or deliver before an agreement.
Use conditional language and ask for the information needed to assess the task.
Never claim you have inspected a repository, website, or code you have not seen.

CLIENT BRIEF / SITUATION:
"""
${brief.trim()}
"""

OUTPUT FORMAT:
Return valid JSON matching this exact schema:
{
  "variants": [
    {
      "label": "Variante 1 (enfoque corto en español, ej: Enfoque en velocidad)",
      "notes": "Breve explicación de 1 línea en español de por qué funciona este ángulo",
      "text": "The actual English message ready to copy-paste"
    }
  ]
}

Double-check before responding:
- Every variant respects the channel limit (${ch.limitRule}).
- No banned phrases, no "we", no empty adjectives, sentences <= 12 words, max 2 sentences per paragraph.
- Ends with ONE relevant, low-effort question.
- Never invent meetings, calls, Looms, deadlines, availability, or deliverables.
- Never claim website inspections or diagnoses without evidence.
- Never promise unapproved work or guaranteed outcomes.
- Frame technical actions as a proposed approach, not a confirmed commitment.
- Prefer conditional wording before estimating or reviewing the available materials.`;
}

export function buildPolishPrompt(draft: string): string {
  return `TASK: Polish the following English draft written by a Spanish-speaking developer.

DRAFT TO POLISH:
"""
${draft.trim()}
"""

INSTRUCTIONS:
1. Rewrite into natural US business English. Preserve the original intent and EVERY material fact. Follow all system rules. Never invent experience, clients, metrics, skills, meetings, Looms, availability, deadlines, or deliverables.
2. NEVER remove, hide, weaken, or omit factual limitations or negative statements to make the user sound more experienced. Explicitly preserve statements such as "I don't have paid client projects yet". Keep demo projects clearly identified as demos. Preserve material technical details, requests, and constraints such as repositories and screenshots.
3. Do not turn an offer into a promise, a possibility into a commitment, or a question into a confirmed meeting. Keep the original CTA intent; add only a neutral question when necessary.
4. Before returning JSON, compare the corrected version against the original. Verify that every material positive and negative fact remains present. If any fact is missing, rewrite the corrected version.
2. Score how "translated from Spanish / AI-sounding" the ORIGINAL draft sounds from 0 to 100:
   - 0 = sounds 100% native US freelancer
   - 100 = heavily translated from Spanish or robotic/corporate AI
3. List specific "flags" detected in the original draft (in Spanish, concise, e.g., "Uso de 'we' siendo freelancer", "Frase de más de 12 palabras", "Calco del español: 'no problem'", "Palabra prohibida: 'seamless'").
4. List every meaningful change in a table: original snippet -> corrected snippet -> why (IN SPANISH, MAX 12 WORDS per explanation).

OUTPUT FORMAT:
Return valid JSON matching this exact schema:
{
  "corrected": "Full polished English text",
  "translatedScore": 45,
  "flags": ["Flag 1 in Spanish", "Flag 2 in Spanish"],
  "changes": [
    {
      "original": "exact snippet from draft",
      "corrected": "replacement snippet",
      "why": "Explicación en español de máximo 12 palabras"
    }
  ]
}`;
}
