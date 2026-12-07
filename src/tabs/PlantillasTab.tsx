import { Fragment, useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { templates, type Template } from '../data/templates';
import type { ChannelId } from '../types';

interface PlantillasTabProps {
  onSendToGenerate: (body: string, channel: ChannelId) => void;
  onSendToListen: (text: string) => void;
}

const CHANNEL_ORDER: Template['channel'][] = ['dm', 'email', 'upwork', 'doc'];

const CHANNEL_LABELS: Record<Template['channel'], string> = {
  dm: 'DM',
  email: 'Email',
  upwork: 'Upwork',
  doc: 'Doc',
};

function mapTemplateChannelToGenerate(channel: Template['channel']): ChannelId {
  switch (channel) {
    case 'dm':
      return 'dm_linkedin';
    case 'upwork':
      return 'upwork';
    case 'email':
    case 'doc':
      return 'email';
  }
}

function renderWithHighlightedPlaceholders(text: string) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, i) => {
    if (part.startsWith('[') && part.endsWith(']')) {
      return (
        <mark
          key={i}
          className="rounded bg-amber-200/80 px-1 py-0.5 font-medium text-amber-950"
        >
          {part}
        </mark>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function PlantillasTab({ onSendToGenerate, onSendToListen }: PlantillasTabProps) {
  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? '');

  const selected = templates.find((t) => t.id === selectedId) ?? templates[0];

  const grouped = CHANNEL_ORDER.map((ch) => ({
    channel: ch,
    items: templates.filter((t) => t.channel === ch),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="grid gap-6 md:grid-cols-12">
      <div className="md:col-span-5 space-y-4">
        {grouped.map((group) => (
          <div
            key={group.channel}
            className="rounded-xl border border-stone-200 bg-white p-3 shadow-xs space-y-2"
          >
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {CHANNEL_LABELS[group.channel]}
              </h3>
              <span className="text-xs text-stone-400">{group.items.length}</span>
            </div>

            <div className="space-y-1">
              {group.items.map((tpl) => {
                const active = selected?.id === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedId(tpl.id)}
                    className={`w-full rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-stone-900 text-white'
                        : 'hover:bg-stone-100 text-stone-800'
                    }`}
                  >
                    <div className="text-sm font-medium">{tpl.name}</div>
                    <div
                      className={`mt-0.5 text-xs ${
                        active ? 'text-stone-300' : 'text-stone-500'
                      }`}
                    >
                      {tpl.when}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="md:col-span-7">
        {selected && (
          <div className="sticky top-28 rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-stone-600">
                  {CHANNEL_LABELS[selected.channel]}
                </span>
                <h2 className="mt-1.5 text-lg font-semibold text-stone-900">{selected.name}</h2>
                <p className="text-xs text-stone-500">{selected.when}</p>
              </div>
            </div>

            <div className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm leading-relaxed text-stone-800 whitespace-pre-wrap">
              {renderWithHighlightedPlaceholders(selected.body)}
            </div>

            <p className="text-xs text-stone-500">
              Los bloques resaltados entre corchetes son los datos que debes completar antes de enviar.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => onSendToListen(selected.body)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                Escuchar
              </button>
              <CopyButton text={selected.body} label="Copiar" />
              <button
                type="button"
                onClick={() =>
                  onSendToGenerate(
                    selected.body,
                    mapTemplateChannelToGenerate(selected.channel)
                  )
                }
                className="rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-stone-800 cursor-pointer"
              >
                Enviar a Generar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
