import { useEffect, useMemo, useState } from 'react';
import { CopyButton } from '../components/CopyButton';

interface EscucharTabProps {
  text: string;
  onChangeText: (text: string) => void;
}

export function EscucharTab({ text, onChangeText }: EscucharTabProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('');
  const [rate, setRate] = useState<number>(1.0);
  const [status, setStatus] = useState<'idle' | 'speaking' | 'paused'>('idle');

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!supported) return;

    const loadVoices = () => {
      const all = window.speechSynthesis.getVoices();
      const english = all.filter((v) => v.lang.toLowerCase().startsWith('en'));
      const list = english.length > 0 ? english : all;
      setVoices(list);
      if (list.length > 0 && !selectedVoiceUri) {
        const preferred =
          list.find((v) => v.lang === 'en-US' && v.default) ||
          list.find((v) => v.lang === 'en-US') ||
          list[0];
        if (preferred) setSelectedVoiceUri(preferred.voiceURI);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, [supported, selectedVoiceUri]);

  const wordCount = useMemo(
    () => text.trim().split(/\s+/).filter(Boolean).length,
    [text]
  );

  const handlePlay = () => {
    if (!supported || !text.trim()) return;

    if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('speaking');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find((v) => v.voiceURI === selectedVoiceUri);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || 'en-US';
    utterance.rate = rate;

    utterance.onend = () => setStatus('idle');
    utterance.onerror = () => setStatus('idle');

    setStatus('speaking');
    window.speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    if (!supported || status !== 'speaking') return;
    window.speechSynthesis.pause();
    setStatus('paused');
  };

  const handleStop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setStatus('idle');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Escuchar (TTS del navegador)</h2>
            <p className="text-sm text-stone-500">
              Si no lo puedes leer en voz alta sin trabarte, no lo envíes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600">
              {wordCount} palabras
            </span>
            <CopyButton text={text} />
          </div>
        </div>

        {!supported && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            Tu navegador no soporta <code className="font-mono">window.speechSynthesis</code>.
          </div>
        )}

        <textarea
          rows={7}
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Pega aquí tu pitch en inglés o envíalo directo desde Generar, Pulir o Plantillas..."
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm leading-relaxed focus:border-stone-900 focus:outline-none"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-700">Voz</label>
            <select
              value={selectedVoiceUri}
              onChange={(e) => setSelectedVoiceUri(e.target.value)}
              disabled={!supported || voices.length === 0}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            >
              {voices.length === 0 && <option value="">Cargando voces del sistema...</option>}
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-stone-700">Velocidad</label>
              <span className="text-xs font-semibold text-stone-900">{rate.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.75"
              max="1.3"
              step="0.05"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-full accent-stone-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handlePlay}
            disabled={!supported || !text.trim() || status === 'speaking'}
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-40 cursor-pointer"
          >
            {status === 'paused' ? 'Reanudar' : 'Reproducir'}
          </button>

          <button
            type="button"
            onClick={handlePause}
            disabled={!supported || status !== 'speaking'}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
          >
            Pausar
          </button>

          <button
            type="button"
            onClick={handleStop}
            disabled={!supported || status === 'idle'}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
          >
            Detener
          </button>

          {status !== 'idle' && (
            <span className="ml-2 text-xs font-medium text-emerald-700">
              {status === 'speaking' ? 'Reproduciendo...' : 'En pausa'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
