import { useRef, useState, type DragEvent } from 'react';
import { Icon } from './ui';

/** Sichtbarer Ablagebereich für FIT-Dateien – Drag & Drop oder Klick öffnet die Dateiauswahl */
export function FitDropZone({ onFile, busy }: { onFile: (file: File) => void; busy?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  // dragenter/dragleave feuern auch für Kindelemente – mitzählen, damit der Rahmen nicht flackert
  const depth = useRef(0);

  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes('Files');

  const onDragEnter = (e: DragEvent) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    depth.current += 1;
    setOver(true);
  };
  const onDragOver = (e: DragEvent) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };
  const onDragLeave = (e: DragEvent) => {
    if (!hasFiles(e)) return;
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) setOver(false);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    depth.current = 0;
    setOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f && !busy) onFile(f);
  };
  const open = () => !busy && inputRef.current?.click();

  return (
    <div
      className={`fit-drop${over ? ' over' : ''}${busy ? ' busy' : ''}`}
      role="button"
      tabIndex={0}
      aria-label="FIT-Datei hierher ziehen oder klicken, um eine Datei auszuwählen"
      aria-busy={busy || undefined}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      }}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <span className="fit-drop-icon">{Icon.file}</span>
      <div className="fit-drop-text">
        <b>{busy ? 'FIT-Datei wird gelesen …' : over ? 'Loslassen zum Importieren' : 'FIT-Datei hierher ziehen'}</b>
        <span className="muted small">Garmin, Wahoo & Co. – auch Multisport. Die Werte werden in die Planung übernommen.</span>
      </div>
      <span className="btn small ghost fit-drop-btn" aria-hidden="true">
        Datei auswählen
      </span>
      <input
        ref={inputRef}
        type="file"
        accept=".fit,application/octet-stream"
        hidden
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
