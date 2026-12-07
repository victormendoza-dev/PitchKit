import { useState } from 'react';
import { BANNED_PHRASES } from '../lib/prompt';
import { GEMINI_MODELS, type GeminiModelId } from '../types';

interface AjustesTabProps {
  apiKey: string;
  onChangeApiKey: (key: string) => void;
  model: GeminiModelId;
  onChangeModel: (model: GeminiModelId) => void;
}

export function AjustesTab({
  apiKey,
  onChangeApiKey,
  model,
  onChangeModel,
}: AjustesTabProps) {
  const [showKey, setShowKey] = useState(false);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Ajustes de Gemini API</h2>
          <p className="mt-1 text-sm text-stone-500">
            Tu clave y modelo se guardan únicamente en el{' '}
            <code className="rounded bg-stone-100 px-1 py-0.5 text-xs">localStorage</code> de este navegador y se envían directo a Google. Sin backend ni intermediarios.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-stone-700">Gemini API Key</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => onChangeApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="flex-1 rounded-lg border border-stone-300 px-3 py-2 font-mono text-sm focus:border-stone-900 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              {showKey ? 'Ocultar' : 'Mostrar'}
            </button>
            {apiKey && (
              <button
                type="button"
                onClick={() => onChangeApiKey('')}
                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
              >
                Borrar
              </button>
            )}
          </div>

          <p className="text-xs text-stone-500">
            ¿No tienes una? Obtén una key gratuita en{' '}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-amber-700 underline hover:text-amber-800"
            >
              Google AI Studio
            </a>
            .
          </p>
        </div>

        <div className="space-y-1.5 border-t border-stone-100 pt-4">
          <label htmlFor="pk-model-select" className="block text-xs font-medium text-stone-700">
            Modelo de Gemini
          </label>
          <select
            id="pk-model-select"
            value={model}
            onChange={(e) => onChangeModel(e.target.value as GeminiModelId)}
            className="w-full sm:w-80 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-mono focus:border-stone-900 focus:outline-none"
          >
            {GEMINI_MODELS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <p className="text-xs text-stone-500">
            Persistido en <code className="rounded bg-stone-100 px-1 text-xs">pk_model</code>. Por defecto:{' '}
            <code className="rounded bg-stone-100 px-1 text-xs">gemini-4-hydrogen</code>.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-stone-900">Reglas activas en el System Prompt</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-stone-600">
            <li>Inglés de negocios neutro US, registro de freelancer (nunca &ldquo;we&rdquo;).</li>
            <li>Frases de máximo 12 palabras; voz activa; máximo 2 oraciones por párrafo.</li>
            <li>DMs: máximo 5 líneas. Propuestas/correos: máximo 120 palabras.</li>
            <li>Cierra siempre con UNA pregunta de bajo esfuerzo.</li>
            <li>Sin adjetivos vacíos ni calcos del español (&ldquo;no problem&rdquo;, &ldquo;from already&rdquo;, &ldquo;the same&rdquo;).</li>
          </ul>
        </div>

        <div className="border-t border-stone-100 pt-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Frases prohibidas
            </h4>
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
              {BANNED_PHRASES.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {BANNED_PHRASES.map((phrase) => (
              <span
                key={phrase}
                className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 font-mono text-xs text-red-800 select-none"
              >
                {phrase}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
