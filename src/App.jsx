import { useEffect } from 'react';
import { HashRouter, MemoryRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { FournisseurMemoire } from './Memoire.jsx';
import { Icone } from './composants/Icone.jsx';
import Aujourdhui from './pages/Aujourdhui.jsx';
import Revision from './pages/Revision.jsx';
import Theorie from './pages/Theorie.jsx';
import Lecon from './pages/Lecon.jsx';
import Formation from './pages/Formation.jsx';
import Epreuve, { EpreuveDocument } from './pages/Epreuve.jsx';
import Documents from './pages/Documents.jsx';
import Document from './pages/Document.jsx';
import Referentiel from './pages/Referentiel.jsx';
import Learnings, { Learning } from './pages/Learnings.jsx';
import Jeu from './pages/Jeu.jsx';
import Methode from './pages/Methode.jsx';
import Histoires from './pages/Histoires.jsx';
import Histoire from './pages/Histoire.jsx';
import Reglages from './pages/Reglages.jsx';

// La version d'essai est affichée dans un cadre : l'adresse n'y suit pas les pages.
const Routeur = import.meta.env.MODE === 'essai' ? MemoryRouter : HashRouter;
const ONGLETS = [
  ['/', 'soleil', "Aujourd'hui"],
  ['/theorie', 'livre', 'Théorie'],
  ['/referentiel', 'chiffres', 'Référentiel'],
  ['/learnings', 'idee', 'Learnings'],
  ['/formation', 'test', 'Questions'],
];

function HautDePage() {
  const { pathname } = useLocation();
  // Accolades nécessaires : scrollTo renvoie une promesse sur les navigateurs
  // récents, que React prendrait pour une fonction de nettoyage.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function MiseAJour() {
  const { needRefresh: [dispo], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    },
  });
  if (!dispo) return null;
  return (
    <div className="maj">
      Nouvelle version disponible.
      <button onClick={() => updateServiceWorker(true)}>Mettre à jour</button>
    </div>
  );
}

export default function App() {
  return (
    <Routeur>
      <MiseAJour />
      <FournisseurMemoire>
        <HautDePage />
        <Routes>
          <Route path="/" element={<Aujourdhui />} />
          <Route path="/revision" element={<Revision />} />
          <Route path="/theorie" element={<Theorie />} />
          <Route path="/theorie/:id" element={<Lecon />} />
          <Route path="/formation" element={<Formation />} />
          <Route path="/formation/:test" element={<Epreuve />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/documents/:id" element={<Document />} />
          <Route path="/documents/:id/test/:combien" element={<EpreuveDocument />} />
          <Route path="/referentiel" element={<Referentiel />} />
          <Route path="/learnings" element={<Learnings />} />
          <Route path="/learnings/:id" element={<Learning />} />
          <Route path="/jeux/:id" element={<Jeu />} />
          <Route path="/methodes/:id" element={<Methode />} />
          <Route path="/histoires" element={<Histoires />} />
          <Route path="/histoires/:id" element={<Histoire />} />
          <Route path="/reglages" element={<Reglages />} />
          <Route path="*" element={<Aujourdhui />} />
        </Routes>
        <nav className="onglets" aria-label="Sections">
          {ONGLETS.map(([to, icone, nom]) => (
            <NavLink key={to} to={to} end={to === '/'}>
              <Icone nom={icone} />
              {nom}
            </NavLink>
          ))}
        </nav>
      </FournisseurMemoire>
    </Routeur>
  );
}
