import { useState } from 'react';
import { InfoPage } from './components/InfoPage';
import { PlanPage } from './components/PlanPage';
import { PlansPage } from './components/PlansPage';
import type { FitSummary } from './lib/fit';
import { ProductsPage } from './components/ProductsPage';
import { ProfilePage } from './components/ProfilePage';
import { Icon } from './components/ui';
import { UpdateDialog, WhatsNewPage } from './components/WhatsNew';
import { markReleaseNotesSeen, unseenReleaseNotes } from './lib/releaseNotes';
import { load, save } from './lib/storage';
import { APP_VERSION } from './lib/version';

type Page = 'plan' | 'plans' | 'products' | 'profile' | 'info' | 'news';
const NAV: { id: Page; label: string }[] = [
  { id: 'plan', label: 'Planen' },
  { id: 'plans', label: 'Pläne' },
  { id: 'products', label: 'Produkte' },
  { id: 'profile', label: 'Profil' },
  { id: 'info', label: 'Info' },
];

export default function App() {
  const [page, setPageState] = useState<Page>(() => load<Page>('page', 'plan'));
  const setPage = (p: Page) => {
    setPageState(p);
    save('page', p);
    window.scrollTo({ top: 0 });
  };
  // Zusammenfassung der zuletzt importierten FIT-Datei – liegt hier, damit ein Import auf „Pläne“ in „Planen“ sichtbar bleibt
  const [fitInfo, setFitInfo] = useState<FitSummary | null>(null);
  // Release Notes, die seit dem letzten Besuch neu sind (nur einmal beim Start ermittelt)
  const [unseen, setUnseen] = useState(unseenReleaseNotes);
  const closeUpdate = () => {
    markReleaseNotesSeen();
    setUnseen([]);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={28} height={28} />
          <span>FuelR</span>
        </div>
        <nav>
          {NAV.map((n) => (
            <button key={n.id} className={page === n.id ? 'on' : ''} aria-current={page === n.id ? 'page' : undefined} onClick={() => setPage(n.id)}>
              {n.label}
            </button>
          ))}
        </nav>
        <button className={`whats-new-btn ${page === 'news' ? 'on' : ''}`} aria-current={page === 'news' ? 'page' : undefined} onClick={() => setPage('news')}>
          {Icon.sparkle}
          <span>Das ist Neu</span>
        </button>
      </header>
      <main>
        {page === 'plan' && <PlanPage onGoto={setPage} fitInfo={fitInfo} setFitInfo={setFitInfo} />}
        {page === 'plans' && (
          <PlansPage
            onOpen={() => {
              setFitInfo(null);
              setPage('plan');
            }}
            onFitImported={(f) => {
              setFitInfo(f);
              setPage('plan');
            }}
          />
        )}
        {page === 'products' && <ProductsPage />}
        {page === 'profile' && <ProfilePage />}
        {page === 'info' && <InfoPage />}
        {page === 'news' && <WhatsNewPage />}
      </main>
      <footer className="app-footer">v{APP_VERSION}</footer>
      {unseen.length > 0 && (
        <UpdateDialog
          notes={unseen}
          onClose={closeUpdate}
          onShowAll={() => {
            closeUpdate();
            setPage('news');
          }}
        />
      )}
    </div>
  );
}
