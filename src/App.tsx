import { useLocalStorage, useModelStorage } from './lib/storage';
import { GLOSSARY_SEED } from './data/glossary';
import type { ChannelId, GlossaryEntry, Profile, TabId } from './types';
import { PerfilTab } from './tabs/PerfilTab';
import { GenerarTab, type GenerateState } from './tabs/GenerarTab';
import { PulirTab, type PolishState } from './tabs/PulirTab';
import { GlosarioTab } from './tabs/GlosarioTab';
import { PlantillasTab } from './tabs/PlantillasTab';
import { EscucharTab } from './tabs/EscucharTab';
import { AjustesTab } from './tabs/AjustesTab';

const DEFAULT_PROFILE: Profile = {
  name: '',
  niche: '',
  timezone: 'GMT-5',
  rates: '',
  case1: { title: '', result: '', kind: 'demo' },
  case2: { title: '', result: '', kind: 'demo' },
  links: '',
  voiceSamples: '',
};

const DEFAULT_GENERATE_STATE: GenerateState = {
  brief: '',
  channel: 'dm_linkedin',
  tone: 'direct',
  variants: [],
};

const DEFAULT_POLISH_STATE: PolishState = {
  draft: '',
  result: null,
};

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'perfil', label: 'Perfil' },
  { id: 'generar', label: 'Generar' },
  { id: 'pulir', label: 'Pulir' },
  { id: 'glosario', label: 'Glosario' },
  { id: 'plantillas', label: 'Plantillas' },
  { id: 'escuchar', label: 'Escuchar' },
  { id: 'ajustes', label: 'Ajustes' },
];

export function App() {
  const [activeTab, setActiveTab] = useLocalStorage<TabId>('pitchkit_tab', 'generar');
  const [apiKey, setApiKey] = useLocalStorage<string>('pitchkit_api_key', '');
  const [model, setModel] = useModelStorage();
  const [profile, setProfile] = useLocalStorage<Profile>('pitchkit_profile', DEFAULT_PROFILE);
  const [glossary, setGlossary] = useLocalStorage<GlossaryEntry[]>(
    'pitchkit_glossary',
    GLOSSARY_SEED
  );
  const [generateState, setGenerateState] = useLocalStorage<GenerateState>(
    'pitchkit_generate_state',
    DEFAULT_GENERATE_STATE
  );
  const [polishState, setPolishState] = useLocalStorage<PolishState>(
    'pitchkit_polish_state',
    DEFAULT_POLISH_STATE
  );
  const [listenText, setListenText] = useLocalStorage<string>('pitchkit_listen_text', '');

  const handleSendToListen = (text: string) => {
    setListenText(text);
    setActiveTab('escuchar');
  };

  const handleSendToGenerate = (body: string, channel: ChannelId) => {
    setGenerateState((prev) => ({
      ...prev,
      brief: body,
      channel,
    }));
    setActiveTab('generar');
  };

  const missingKey = !apiKey.trim();

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-4xl px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <h1 className="text-lg font-bold tracking-tight text-stone-900">PitchKit</h1>
              <span className="hidden text-xs text-stone-500 sm:inline">
                Inglés comercial nativo para devs
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  missingKey ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                title={missingKey ? 'Falta API Key' : 'Gemini API lista'}
              />
              <span className="text-xs text-stone-500">
                {missingKey ? 'Sin API Key' : 'Gemini listo'}
              </span>
            </div>
          </div>

          <nav
            aria-label="Pestañas principales"
            className="mt-3 flex gap-1 overflow-x-auto pb-1 no-scrollbar"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'ajustes' && missingKey && (
                    <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-amber-400 align-middle" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-5 space-y-5">
        {missingKey && activeTab !== 'ajustes' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900">
            <span>
              <strong>Falta tu Gemini API Key.</strong> Sin ella no podrás usar Generar ni Pulir (el resto funciona offline).
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('ajustes')}
              className="rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-800 cursor-pointer"
            >
              Pegar Key en Ajustes
            </button>
          </div>
        )}

        {activeTab === 'perfil' && <PerfilTab profile={profile} onChange={setProfile} />}

        {activeTab === 'generar' && (
          <GenerarTab
            apiKey={apiKey}
            model={model}
            onChangeModel={setModel}
            profile={profile}
            glossary={glossary}
            state={generateState}
            onChangeState={setGenerateState}
            onOpenSettings={() => setActiveTab('ajustes')}
            onSendToListen={handleSendToListen}
          />
        )}

        {activeTab === 'pulir' && (
          <PulirTab
            apiKey={apiKey}
            model={model}
            onChangeModel={setModel}
            profile={profile}
            glossary={glossary}
            state={polishState}
            onChangeState={setPolishState}
            onOpenSettings={() => setActiveTab('ajustes')}
            onSendToListen={handleSendToListen}
          />
        )}

        {activeTab === 'glosario' && (
          <GlosarioTab glossary={glossary} onChange={setGlossary} />
        )}

        {activeTab === 'plantillas' && (
          <PlantillasTab
            onSendToGenerate={handleSendToGenerate}
            onSendToListen={handleSendToListen}
          />
        )}

        {activeTab === 'escuchar' && (
          <EscucharTab text={listenText} onChangeText={setListenText} />
        )}

        {activeTab === 'ajustes' && (
          <AjustesTab
            apiKey={apiKey}
            onChangeApiKey={setApiKey}
            model={model}
            onChangeModel={setModel}
          />
        )}
      </main>
    </div>
  );
}

export default App;
