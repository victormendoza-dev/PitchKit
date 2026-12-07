import { useState } from 'react';
import { ApiErrorBox } from '../components/ApiErrorBox';
import { CopyButton } from '../components/CopyButton';
import { generatePitchVariants } from '../lib/gemini';
import { CHANNEL_META, TONE_META } from '../lib/prompt';
import type {
  ChannelId,
  GeminiModelId,
  GeneratedVariant,
  GlossaryEntry,
  Profile,
  ToneId,
} from '../types';

export interface GenerateState {
  brief: string;
  channel: ChannelId;
  tone: ToneId;
  variants: GeneratedVariant[];
  rawFallback?: string;
}

interface GenerarTabProps {
  apiKey: string;
  model: GeminiModelId;
  onChangeModel: (model: GeminiModelId) => void;
  profile: Profile;
  glossary: GlossaryEntry[];
  state: GenerateState;
  onChangeState: (next: GenerateState) => void;
  onOpenSettings: () => void;
  onSendToListen: (text: string) => void;
}

function countLines(text: string): number {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean).length;
}

function countWords(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

export function GenerarTab({
  apiKey,
  model,
  onChangeModel,
  profile,
  glossary,
  state,
  onChangeState,
  onOpenSettings,
  onSendToListen,
}: GenerarTabProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [showRaw, setShowRaw] = useState(false);

  const runGenerate = async (selectedModel: GeminiModelId) => {
    if (!state.brief.trim()) return;

    if (!apiKey.trim()) {
      setError(new Error('Falta tu Gemini API Key. Configúrala en Ajustes para generar variantes.'));
      return;
    }

    setLoading(true);
    setError(null);
    setShowRaw(false);
    try {
      const result = await generatePitchVariants({
        apiKey,
        model: selectedModel,
        profile,
        glossary,
        brief: state.brief,
        channel: state.channel,
        tone: state.tone,
      });
      onChangeState({
        ...state,
        variants: result.variants,
        rawFallback: result.rawFallback,
      });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    void runGenerate(model);
  };

  const handleUseFlashLiteAndRetry = () => {
    onChangeModel('gemini-3.5-flash-lite');
    void runGenerate('gemini-3.5-flash-lite');
  };

  const activeChannel = CHANNEL_META[state.channel];

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleGenerate}
        className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs space-y-4"
      >
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Generar 3 variantes</h2>
          <p className="text-sm text-stone-500">
            Pega el brief del trabajo o mensaje del cliente. PitchKit usa tu perfil y glosario para escribir 3 opciones nativas.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-700">Canal</label>
            <select
              value={state.channel}
              onChange={(e) => onChangeState({ ...state, channel: e.target.value as ChannelId })}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            >
              {(Object.keys(CHANNEL_META) as ChannelId[]).map((id) => (
                <option key={id} value={id}>
                  {CHANNEL_META[id].label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-stone-500">{activeChannel.limitRule}</p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-stone-700">Tono</label>
            <select
              value={state.tone}
              onChange={(e) => onChangeState({ ...state, tone: e.target.value as ToneId })}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            >
              {(Object.keys(TONE_META) as ToneId[]).map((id) => (
                <option key={id} value={id}>
                  {TONE_META[id].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-stone-700">
            Brief del trabajo / Contexto del mensaje
          </label>
          <textarea
            rows={5}
            value={state.brief}
            onChange={(e) => onChangeState({ ...state, brief: e.target.value })}
            placeholder="Pega aquí el job post de Upwork, el perfil/post de LinkedIn, el correo del cliente o su objeción..."
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>

        <ApiErrorBox
          error={error}
          missingKey={!apiKey.trim()}
          onOpenSettings={onOpenSettings}
          onUseFlashLiteAndRetry={handleUseFlashLiteAndRetry}
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-stone-400">
            Modelo: <code className="font-mono">{model}</code> · Solo usa tu perfil
          </span>
          <button
            type="submit"
            disabled={loading || !state.brief.trim()}
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-40 cursor-pointer"
          >
            {loading ? 'Generando...' : 'Generar 3 variantes'}
          </button>
        </div>
      </form>

      {state.variants.length > 0 && (
        <div className="grid gap-4">
          {state.variants.map((v, idx) => {
            const lines = countLines(v.text);
            const words = countWords(v.text);
            const overLimit =
              (activeChannel.maxLines && lines > activeChannel.maxLines) ||
              (activeChannel.maxWords && words > activeChannel.maxWords);

            return (
              <div
                key={idx}
                className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-stone-900">{v.label}</h3>
                    {(v.notes || v.angle) && (
                      <p className="text-xs text-stone-500">{v.notes || v.angle}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        overLimit
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {lines} líneas · {words} palabras
                    </span>
                    <button
                      type="button"
                      onClick={() => onSendToListen(v.text)}
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
                    >
                      Escuchar
                    </button>
                    <CopyButton text={v.text} />
                  </div>
                </div>

                <pre className="whitespace-pre-wrap rounded-lg bg-stone-50 p-3.5 font-sans text-sm leading-relaxed text-stone-800">
                  {v.text}
                </pre>
              </div>
            );
          })}
        </div>
      )}

      {state.rawFallback && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-amber-900">
              {state.variants.length > 0
                ? 'La respuesta llegó parcialmente truncada; se rescataron las variantes completas.'
                : 'No se pudieron extraer variantes completas del JSON devuelto.'}
            </span>
            <button
              type="button"
              onClick={() => setShowRaw((v) => !v)}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              {showRaw ? 'Ocultar crudo' : 'Ver crudo'}
            </button>
          </div>
          {showRaw && (
            <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-white p-3 font-mono text-xs text-stone-800 border border-amber-200">
              {state.rawFallback}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
