import { GeminiApiError, isModelUnavailableError } from '../lib/gemini';

interface ApiErrorBoxProps {
  error: unknown;
  missingKey: boolean;
  onOpenSettings: () => void;
  onUseFlashLiteAndRetry: () => void;
}

export function ApiErrorBox({
  error,
  missingKey,
  onOpenSettings,
  onUseFlashLiteAndRetry,
}: ApiErrorBoxProps) {
  if (!error) return null;

  const isGeminiErr = error instanceof GeminiApiError;
  const modelUnavailable = isModelUnavailableError(error);
  const plainMessage = error instanceof Error ? error.message : String(error);

  return (
    <div className="space-y-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
      {isGeminiErr ? (
        <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded bg-red-100/80 p-2.5 font-mono text-xs text-red-900">
          {`status: ${error.status}\nmessage: ${error.rawMessage}`}
        </pre>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs text-red-900">
            {plainMessage}
          </pre>
          {missingKey && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="font-semibold underline hover:text-red-950 cursor-pointer"
            >
              Ir a Ajustes
            </button>
          )}
        </div>
      )}

      {modelUnavailable && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-amber-900">
          <span>El modelo seleccionado ya no está disponible.</span>
          <button
            type="button"
            onClick={onUseFlashLiteAndRetry}
            className="rounded-md bg-amber-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-800 cursor-pointer"
          >
            usar gemini-3.5-flash-lite
          </button>
        </div>
      )}
    </div>
  );
}
