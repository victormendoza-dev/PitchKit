import { useState } from 'react';
import { ApiErrorBox } from '../components/ApiErrorBox';
import { CopyButton } from '../components/CopyButton';
import { polishEnglishDraft } from '../lib/gemini';
import type { GeminiModelId, GlossaryEntry, PolishResult, Profile } from '../types';

export interface PolishState {
  draft: string;
  result: PolishResult | null;
}

interface PulirTabProps {
  apiKey: string;
  model: GeminiModelId;
  onChangeModel: (model: GeminiModelId) => void;
  profile: Profile;
  glossary: GlossaryEntry[];
  state: PolishState;
  onChangeState: (next: PolishState) => void;
  onOpenSettings: () => void;
  onSendToListen: (text: string) => void;
}

function getScoreBadge(score: number): { label: string; classes: string } {
  if (score <= 25) {
    return { label: 'Suena nativo', classes: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  }
  if (score <= 60) {
    return { label: 'Algo traducido', classes: 'bg-amber-100 text-amber-800 border-amber-200' };
  }
  return { label: 'Muy traducido / IA', classes: 'bg-red-100 text-red-800 border-red-200' };
}

export function PulirTab({
  apiKey,
  model,
  onChangeModel,
  profile,
  glossary,
  state,
  onChangeState,
  onOpenSettings,
  onSendToListen,
}: PulirTabProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const runPolish = async (selectedModel: GeminiModelId) => {
    if (!state.draft.trim()) return;

    if (!apiKey.trim()) {
      setError(new Error('Falta tu Gemini API Key. Configúrala en Ajustes para pulir tu borrador.'));
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await polishEnglishDraft({
        apiKey,
        model: selectedModel,
        profile,
        glossary,
        draft: state.draft,
      });
      onChangeState({ ...state, result });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePolish = (e: React.FormEvent) => {
    e.preventDefault();
    void runPolish(model);
  };

  const handleUseFlashLiteAndRetry = () => {
    onChangeModel('gemini-3.5-flash-lite');
    void runPolish('gemini-3.5-flash-lite');
  };

  const res = state.result;
  const scoreBadge = res ? getScoreBadge(res.translatedScore) : null;

  return (
    <div className="space-y-6">
      <form
        onSubmit={handlePolish}
        className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs space-y-4"
      >
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Pulir borrador en inglés</h2>
          <p className="text-sm text-stone-500">
            Pega tu borrador. Recibes la versión corregida, el puntaje de &ldquo;suena traducido&rdquo; (0-100) y qué cambió exactamente para que aprendas.
          </p>
        </div>

        <textarea
          rows={6}
          value={state.draft}
          onChange={(e) => onChangeState({ ...state, draft: e.target.value })}
          placeholder="Ej: Hello, I hope this email finds you well. We are a team of developers with cutting-edge experience and no problem we can send you a budget..."
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
        />

        <ApiErrorBox
          error={error}
          missingKey={!apiKey.trim()}
          onOpenSettings={onOpenSettings}
          onUseFlashLiteAndRetry={handleUseFlashLiteAndRetry}
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-stone-400">
            Modelo: <code className="font-mono">{model}</code>
          </span>
          <button
            type="submit"
            disabled={loading || !state.draft.trim()}
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-40 cursor-pointer"
          >
            {loading ? 'Analizando...' : 'Pulir y evaluar'}
          </button>
        </div>
      </form>

      {res && (
        <div className="space-y-4">
          <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-base font-semibold text-stone-900">Versión corregida</h3>
                {scoreBadge && (
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${scoreBadge.classes}`}
                  >
                    Suena traducido: {res.translatedScore}/100 · {scoreBadge.label}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSendToListen(res.corrected)}
                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Escuchar
                </button>
                <CopyButton text={res.corrected} />
              </div>
            </div>

            <pre className="whitespace-pre-wrap rounded-lg bg-stone-50 p-3.5 font-sans text-sm leading-relaxed text-stone-800">
              {res.corrected}
            </pre>

            {res.flags.length > 0 && (
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Banderas detectadas en tu borrador
                </h4>
                <div className="flex flex-wrap gap-2">
                  {res.flags.map((flag, i) => (
                    <span
                      key={i}
                      className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs text-amber-900"
                    >
                      {flag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {res.changes.length > 0 && (
            <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs">
              <h3 className="mb-3 text-base font-semibold text-stone-900">
                Tabla de cambios ({res.changes.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                      <th className="py-2 pr-3 font-medium">Original</th>
                      <th className="py-2 pr-3 font-medium">Corregido</th>
                      <th className="py-2 font-medium">Por qué</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {res.changes.map((c, idx) => (
                      <tr key={idx} className="align-top">
                        <td className="py-2.5 pr-3 text-red-700 line-through decoration-red-300">
                          {c.original}
                        </td>
                        <td className="py-2.5 pr-3 font-medium text-emerald-700">
                          {c.corrected}
                        </td>
                        <td className="py-2.5 text-stone-600">{c.why}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
