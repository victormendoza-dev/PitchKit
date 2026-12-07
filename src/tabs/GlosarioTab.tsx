import { useState } from 'react';
import { GLOSSARY_SEED } from '../data/glossary';
import type { GlossaryEntry } from '../types';

interface GlosarioTabProps {
  glossary: GlossaryEntry[];
  onChange: (next: GlossaryEntry[]) => void;
}

export function GlosarioTab({ glossary, onChange }: GlosarioTabProps) {
  const [es, setEs] = useState('');
  const [en, setEn] = useState('');
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!es.trim() || !en.trim()) return;
    const next: GlossaryEntry = {
      id: `g-${Date.now()}`,
      es: es.trim(),
      en: en.trim(),
      note: note.trim() || undefined,
    };
    onChange([next, ...glossary]);
    setEs('');
    setEn('');
    setNote('');
  };

  const handleEdit = (id: string, field: 'es' | 'en' | 'note', value: string) => {
    onChange(glossary.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const handleDelete = (id: string) => {
    onChange(glossary.filter((item) => item.id !== id));
  };

  const handleReset = () => {
    onChange(GLOSSARY_SEED);
  };

  const filtered = glossary.filter((g) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      g.es.toLowerCase().includes(q) ||
      g.en.toLowerCase().includes(q) ||
      (g.note && g.note.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Glosario ES → EN</h2>
            <p className="text-sm text-stone-500">
              Se inyecta directo al system prompt para evitar traducciones literales (ej. &ldquo;presupuesto&rdquo; → &ldquo;quote&rdquo;, no &ldquo;budget&rdquo;).
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            Restaurar semilla ({GLOSSARY_SEED.length})
          </button>
        </div>

        <form onSubmit={handleAdd} className="grid gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            value={es}
            onChange={(e) => setEs(e.target.value)}
            placeholder="Español (ej. alcance)"
            className="sm:col-span-3 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
          />
          <input
            type="text"
            value={en}
            onChange={(e) => setEn(e.target.value)}
            placeholder="Inglés nativo (ej. scope)"
            className="sm:col-span-3 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nota opcional"
            className="sm:col-span-4 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!es.trim() || !en.trim()}
            className="sm:col-span-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-40 cursor-pointer"
          >
            Agregar
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-stone-500">
            {filtered.length} de {glossary.length} términos activos
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar término..."
            className="w-full sm:w-64 rounded-lg border border-stone-300 px-3 py-1.5 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>

        <div className="divide-y divide-stone-100">
          {filtered.map((item) => (
            <div key={item.id} className="grid items-center gap-2 py-2.5 sm:grid-cols-12">
              <input
                type="text"
                value={item.es}
                onChange={(e) => handleEdit(item.id, 'es', e.target.value)}
                aria-label="Término en español"
                className="sm:col-span-3 rounded-md border border-transparent px-2 py-1 text-sm font-medium text-stone-800 hover:border-stone-200 focus:border-stone-400 focus:outline-none"
              />
              <input
                type="text"
                value={item.en}
                onChange={(e) => handleEdit(item.id, 'en', e.target.value)}
                aria-label="Término en inglés"
                className="sm:col-span-3 rounded-md border border-transparent px-2 py-1 text-sm font-semibold text-emerald-700 hover:border-stone-200 focus:border-stone-400 focus:outline-none"
              />
              <input
                type="text"
                value={item.note || ''}
                placeholder="Sin nota"
                onChange={(e) => handleEdit(item.id, 'note', e.target.value)}
                aria-label="Nota"
                className="sm:col-span-5 rounded-md border border-transparent px-2 py-1 text-xs text-stone-500 hover:border-stone-200 focus:border-stone-400 focus:outline-none"
              />
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-md px-2 py-1 text-xs text-stone-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  title="Eliminar término"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="py-6 text-center text-sm text-stone-400">No hay términos que coincidan.</p>
          )}
        </div>
      </div>
    </div>
  );
}
