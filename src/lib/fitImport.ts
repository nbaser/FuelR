import { useState } from 'react';
import type { FitSummary } from './fit';
import { DEFAULT_PROFILE, defaultSession, migrateSession, usePersistent } from './storage';
import type { DraftLock, Profile, SessionInput } from './types';

/** true, wenn der Dateiname nach einer FIT-Datei aussieht */
export function isFitFile(file: File): boolean {
  return /\.fit$/i.test(file.name);
}

/**
 * Liest eine FIT-Datei ein, übernimmt die Werte in den Planungsentwurf und sperrt die übernommenen Felder (Start, Strecke, Zeit, Intensität, Wetter).
 * Wird von „Planen“ (Datei-Button) und „Pläne“ (Drag & Drop / Dateiauswahl) gemeinsam genutzt.
 */
export function useFitImport(onImported?: (f: FitSummary) => void) {
  const [profile] = usePersistent<Profile>('profile', DEFAULT_PROFILE);
  const [, setDraft] = usePersistent<SessionInput>('draft', defaultSession());
  const [, setLocked] = usePersistent<DraftLock>('draftLocked', false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function importFit(file: File): Promise<FitSummary | null> {
    setError('');
    if (!isFitFile(file)) {
      setError(`„${file.name}“ ist keine FIT-Datei. Bitte eine .fit-Datei von Garmin, Wahoo & Co. verwenden.`);
      return null;
    }
    setBusy(true);
    try {
      const { parseFit, applyFit } = await import('./fit');
      const f = await parseFit(file, profile);
      setDraft((x) => applyFit(migrateSession(x), f));
      setLocked('fit');
      onImported?.(f);
      return f;
    } catch (e) {
      setError((e as Error).message);
      return null;
    } finally {
      setBusy(false);
    }
  }

  return { importFit, error, clearError: () => setError(''), busy };
}
