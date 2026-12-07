import { useEffect, useState } from 'react';
import { DEFAULT_GEMINI_MODEL, GEMINI_MODELS, type GeminiModelId } from '../types';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (val: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        return JSON.parse(raw) as T;
      }
    } catch {
      // Ignore corrupted storage and fall back to initialValue
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [key, state]);

  return [state, setState];
}

function isValidModel(val: string): val is GeminiModelId {
  return (GEMINI_MODELS as readonly string[]).includes(val);
}

export function useModelStorage(): [GeminiModelId, (next: GeminiModelId) => void] {
  const [model, setModel] = useState<GeminiModelId>(() => {
    try {
      const raw = localStorage.getItem('pk_model');
      if (raw !== null) {
        let parsed = raw;
        try {
          const jsonVal = JSON.parse(raw);
          if (typeof jsonVal === 'string') parsed = jsonVal;
        } catch {
          // Raw string stored directly
        }
        if (isValidModel(parsed)) {
          return parsed;
        }
        // Old/deprecated model found in localStorage: migrate to default
        localStorage.setItem('pk_model', DEFAULT_GEMINI_MODEL);
        return DEFAULT_GEMINI_MODEL;
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_GEMINI_MODEL;
  });

  useEffect(() => {
    try {
      localStorage.setItem('pk_model', model);
    } catch {
      // Ignore quota errors
    }
  }, [model]);

  return [model, setModel];
}
