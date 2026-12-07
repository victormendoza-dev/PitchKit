import type { CaseKind, Profile } from '../types';

interface PerfilTabProps {
  profile: Profile;
  onChange: (next: Profile) => void;
}

export function PerfilTab({ profile, onChange }: PerfilTabProps) {
  const update = (field: keyof Profile, value: string) => {
    onChange({ ...profile, [field]: value });
  };

  const updateCase = (
    which: 'case1' | 'case2',
    field: 'title' | 'result' | 'kind',
    value: string
  ) => {
    onChange({
      ...profile,
      [which]: { ...profile[which], [field]: value },
    });
  };

  const voiceSampleCount = (profile.voiceSamples || '')
    .split(/^---$/m)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3).length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Tu perfil de freelancer</h2>
            <p className="text-sm text-stone-500">
              Se inyecta en todos los prompts. Gemini solo usará estos datos — nunca inventará experiencia.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
            Auto-guardado
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-700">Nombre</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Ej. Fer Mendoza"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-stone-700">Zona horaria</label>
            <input
              type="text"
              value={profile.timezone}
              onChange={(e) => update('timezone', e.target.value)}
              placeholder="Ej. GMT-5 (Lima, overlap con US EST/CST)"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-stone-700">Nicho / Stack principal</label>
            <input
              type="text"
              value={profile.niche}
              onChange={(e) => update('niche', e.target.value)}
              placeholder="Ej. Senior React & Next.js dev para agencias Shopify / SaaS"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-stone-700">
              Tarifas (solo se usan si el cliente pide precio)
            </label>
            <input
              type="text"
              value={profile.rates}
              onChange={(e) => update('rates', e.target.value)}
              placeholder="Ej. $55/hr o $2,200/semana sprint dedicado"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs">
        <h3 className="mb-1 text-base font-semibold text-stone-900">Dos casos concretos</h3>
        <p className="mb-4 text-sm text-stone-500">
          Números reales venden más que adjetivos. Ej: &ldquo;72h turnaround&rdquo;, &ldquo;-40% LCP&rdquo;.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-lg border border-stone-200 bg-stone-50 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Caso 1
                </span>
                <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                  {profile.case1.kind || 'demo'}
                </span>
              </div>
              <select
                aria-label="Tipo de caso 1"
                value={profile.case1.kind || 'demo'}
                onChange={(e) => updateCase('case1', 'kind', e.target.value as CaseKind)}
                className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs focus:border-stone-900 focus:outline-none"
              >
                <option value="real client">real client</option>
                <option value="demo">demo</option>
              </select>
            </div>
            <input
              type="text"
              value={profile.case1.title}
              onChange={(e) => updateCase('case1', 'title', e.target.value)}
              placeholder="Proyecto / Tipo de cliente"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
            <textarea
              rows={2}
              value={profile.case1.result}
              onChange={(e) => updateCase('case1', 'result', e.target.value)}
              placeholder="Resultado medible (ej. Migré checkout a Next.js en 10 días; +18% conversión)"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div className="space-y-2 rounded-lg border border-stone-200 bg-stone-50 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Caso 2
                </span>
                <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                  {profile.case2.kind || 'demo'}
                </span>
              </div>
              <select
                aria-label="Tipo de caso 2"
                value={profile.case2.kind || 'demo'}
                onChange={(e) => updateCase('case2', 'kind', e.target.value as CaseKind)}
                className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs focus:border-stone-900 focus:outline-none"
              >
                <option value="real client">real client</option>
                <option value="demo">demo</option>
              </select>
            </div>
            <input
              type="text"
              value={profile.case2.title}
              onChange={(e) => updateCase('case2', 'title', e.target.value)}
              placeholder="Proyecto / Tipo de cliente"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
            <textarea
              rows={2}
              value={profile.case2.result}
              onChange={(e) => updateCase('case2', 'result', e.target.value)}
              placeholder="Resultado medible (ej. Dashboard B2B en 72h para agencia de Austin)"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs">
        <label className="mb-1 block text-sm font-semibold text-stone-900">Links (Portfolio, GitHub, LinkedIn)</label>
        <p className="mb-2 text-xs text-stone-500">Uno por línea o separados por coma.</p>
        <textarea
          rows={3}
          value={profile.links}
          onChange={(e) => update('links', e.target.value)}
          placeholder="https://github.com/tu-user&#10;https://tuportfolio.dev"
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
        />
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs">
        <div className="mb-1 flex items-center justify-between gap-2">
          <label htmlFor="pk-voice-samples" className="block text-sm font-semibold text-stone-900">
            Muestras de voz
          </label>
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-600">
            {voiceSampleCount}/3 activas
          </span>
        </div>
        <p className="mb-2 text-xs text-stone-500">
          Máximo 3 mensajes tuyos que suenen naturales, separados por <code className="rounded bg-stone-100 px-1">---</code> en su propia línea. El modelo imita tu registro sin copiar el contenido.
        </p>
        <textarea
          id="pk-voice-samples"
          rows={6}
          value={profile.voiceSamples || ''}
          onChange={(e) => update('voiceSamples', e.target.value)}
          placeholder={"Hi Sam — saw your post about the landing backlog. I ship them in Astro in 72h, GMT-5. Want the rate card?\n---\nFair. $450 covers the build and 2 revisions. I can drop to $300 if we cut the animation pass. Which way?"}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
        />
      </div>
    </div>
  );
}
