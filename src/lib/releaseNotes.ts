import { APP_VERSION } from './version';

export interface ReleaseNote {
  version: string;
  /** Anzeigename, falls abweichend von „Version x.y.z“ */
  label?: string;
  /** ISO-Datum (JJJJ-MM-TT) */
  date: string;
  /** Kurze Punkte für das Update-Fenster und die Seite „Das ist Neu“ */
  items: string[];
}

/** Neueste Version zuerst. Bei jedem Release oben einen Eintrag ergänzen. */
export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: '1.5.2',
    date: '2026-12-16',
    items: [
      'Fehler behoben: Nach einem FIT-Import oder dem Öffnen eines Plans waren zu viele Felder gesperrt. Titel, Art, Ziel, Belastung, Kohlenhydrate am Vortag, Koffein, „Nächste Einheit innerhalb von 24 h“ und die Verpflegung lassen sich jetzt weiter anpassen.',
    ],
  },
  {
    version: '1.5.1',
    date: '2026-12-11',
    items: [
      'Der KH-Donut zeigt mit einem weißen Marker, wie viele Kohlenhydrate pro Stunde deine geplante Verpflegung liefert.',
      'Der Marker für den Bedarf ist jetzt grün. So siehst du auf einen Blick, ob deine Verpflegung reicht.',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-12-10',
    items: [
      'Nach einem FIT-Import bleibt die Verpflegung bearbeitbar: Drinks, Gels, Riegel und Flaschen lassen sich direkt anpassen.',
      'Nach einem Update zeigt ein kurzer Hinweis, was neu ist.',
      'Neuer Button „Das ist Neu“ oben rechts mit allen Release Notes.',
    ],
  },
  {
    version: '1.4.3',
    date: '2026-12-06',
    items: [
      'FIT-Dateien lassen sich auf der Seite „Pläne“ per Drag & Drop oder Dateiauswahl importieren.',
      'Nach dem Import wechselt die App direkt zu „Planen“ und zeigt eine Zusammenfassung.',
      'Andere Dateien als .fit werden mit einem verständlichen Hinweis abgelehnt.',
    ],
  },
  {
    version: '1.4.2',
    date: '2026-11-25',
    items: ['Die installierte App sucht stündlich und beim Öffnen nach Updates. Neue Versionen kommen dadurch deutlich schneller an.'],
  },
  {
    version: '1.4.1',
    date: '2026-11-25',
    items: [
      'Die App-Version steht dezent unten auf der Seite.',
      'Nach einem FIT-Import oder dem Öffnen eines Plans sind die Eingabefelder gesperrt. „Neu beginnen“ gibt sie wieder frei.',
      'Bei Indoor-Einheiten ist der Wetterbereich ausgegraut.',
      'Fehler behoben: Beim Leeren der Dauer sprang der KH-Donut auf 0 g/h.',
    ],
  },
  {
    version: '0.1.0',
    label: 'Frühere Änderungen',
    date: '2026-11-16',
    items: [
      'Neuer Menüpunkt „Info“ mit Sicherheitshinweisen und Erklärung der Berechnung.',
      'Umfang wahlweise über „Zeit“ oder „Distanz & Tempo“ eingeben.',
      'Profil, Produkte und Pläne bleiben bei Updates erhalten und werden automatisch gesichert.',
      'Zahlenfelder lassen sich zum Neueingeben komplett leeren.',
    ],
  },
];

const SEEN_KEY = 'fuelr.seenVersion';

/** Vergleicht zwei Versionsnummern der Form 1.2.3 */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/**
 * Release Notes, die der Nutzer seit seinem letzten Besuch noch nicht gesehen hat.
 * Neue Nutzer (noch keine Daten im Browser) bekommen kein Update-Fenster.
 */
export function unseenReleaseNotes(): ReleaseNote[] {
  try {
    const seen = localStorage.getItem(SEEN_KEY);
    if (seen === APP_VERSION) return [];
    if (!seen) {
      const existingUser = ['profile', 'products', 'plans', 'draft'].some((k) => localStorage.getItem('fuelr.' + k));
      if (!existingUser) {
        markReleaseNotesSeen();
        return [];
      }
      // Bestandsnutzer aus der Zeit vor dem Update-Fenster: nur die aktuelle Version zeigen
      return RELEASE_NOTES.filter((n) => n.version === APP_VERSION);
    }
    return RELEASE_NOTES.filter((n) => compareVersions(n.version, seen) > 0 && compareVersions(n.version, APP_VERSION) <= 0);
  } catch {
    return [];
  }
}

export function markReleaseNotesSeen() {
  try {
    localStorage.setItem(SEEN_KEY, APP_VERSION);
  } catch {
    /* Speicher blockiert */
  }
}

export const releaseTitle = (n: ReleaseNote) => n.label ?? `Version ${n.version}`;

export function fmtReleaseDate(iso: string): string {
  return new Date(iso + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
}
