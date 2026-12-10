import { useEffect, useRef } from 'react';
import { fmtReleaseDate, RELEASE_NOTES, releaseTitle, type ReleaseNote } from '../lib/releaseNotes';
import { APP_VERSION } from '../lib/version';
import { Card, Icon } from './ui';

/** Seite „Das ist Neu“: alle Release Notes, neueste zuerst */
export function WhatsNewPage() {
  const notes = [...RELEASE_NOTES].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="page whats-new-page">
      <div className="page-intro">
        <h1>Das ist neu</h1>
        <p>Was sich in FuelR geändert hat – die neueste Version steht oben. Du nutzt gerade Version {APP_VERSION}.</p>
      </div>
      {notes.map((n) => (
        <Card
          key={n.version}
          className={n.version === APP_VERSION ? 'release-current' : ''}
          title={releaseTitle(n)}
          icon={Icon.sparkle}
          actions={
            <>
              {n.version === APP_VERSION && <span className="chip">Aktuell</span>}
              <time className="muted small" dateTime={n.date}>
                {fmtReleaseDate(n.date)}
              </time>
            </>
          }
        >
          <ul className="info-list">
            {n.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

/** Kleines Fenster nach einem Update mit den Neuerungen; mit OK zu bestätigen */
export function UpdateDialog({ notes, onClose, onShowAll }: { notes: ReleaseNote[]; onClose: () => void; onShowAll: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog ref={ref} className="update-dialog" aria-labelledby="update-dialog-title" onClose={onClose} onCancel={onClose}>
      <h2 id="update-dialog-title">
        <span className="card-icon">{Icon.sparkle}</span>
        FuelR wurde aktualisiert
      </h2>
      <p className="muted small">{notes.length > 1 ? 'Das ist neu seit deinem letzten Besuch:' : `Version ${APP_VERSION} – das ist neu:`}</p>
      {notes.map((n) => (
        <div key={n.version} className="update-dialog-block">
          {notes.length > 1 && <div className="update-dialog-version">{releaseTitle(n)}</div>}
          <ul className="info-list">
            {n.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </div>
      ))}
      <div className="update-dialog-actions">
        <button className="btn ghost small" onClick={onShowAll}>
          Alle Neuerungen
        </button>
        <button className="btn" onClick={onClose} autoFocus>
          OK
        </button>
      </div>
    </dialog>
  );
}
