export type TabId =
  | 'perfil'
  | 'generar'
  | 'pulir'
  | 'glosario'
  | 'plantillas'
  | 'escuchar'
  | 'ajustes';

export const GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
] as const;

export type GeminiModelId = (typeof GEMINI_MODELS)[number];

export const DEFAULT_GEMINI_MODEL: GeminiModelId = 'gemini-4-hydrogen';

export type CaseKind = 'demo' | 'real client';

export interface CaseStudy {
  title: string;
  result: string;
  kind?: CaseKind;
}

export interface Profile {
  name: string;
  niche: string;
  timezone: string;
  rates: string;
  case1: CaseStudy;
  case2: CaseStudy;
  links: string;
  voiceSamples?: string;
}

export interface GlossaryEntry {
  id: string;
  es: string;
  en: string;
  note?: string;
}

export type ChannelId = 'dm_linkedin' | 'upwork' | 'email' | 'objection';

export type ToneId = 'direct' | 'consultative' | 'casual' | 'urgent';

export interface GeneratedVariant {
  label: string;
  text: string;
  notes?: string;
  angle?: string;
}

export interface GenerateVariantsResult {
  variants: GeneratedVariant[];
  rawFallback?: string;
}

export interface PolishChange {
  original: string;
  corrected: string;
  why: string;
}

export interface PolishResult {
  corrected: string;
  translatedScore: number; // 0 = 100% nativo, 100 = muy traducido
  flags: string[];
  changes: PolishChange[];
}

export interface TemplateItem {
  id: string;
  category:
    | 'proposal'
    | 'dm'
    | 'follow-up-1'
    | 'follow-up-2'
    | 'follow-up-3'
    | 'objecion-precio'
    | 'nda'
    | 'handoff'
    | 'invoice';
  title: string;
  whenToUse: string;
  body: string;
}
