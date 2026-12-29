import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { Bande, Rangee } from '../composants/Bande.jsx';
import Claude from '../composants/Claude.jsx';
import ImagesPdf from '../composants/ImagesPdf.jsx';
import { demandeCartes, lireCartes } from '../moteur/lots.js';
import { chercheur, enTexte, jusquOu, LIMITE, taille } from '../moteur/document.js';
import { ACCEPTES, lireDocument } from '../moteur/lecture.js';
import * as base from '../donnees/base.js';
import { chargeLe, heureDe } from '../moteur/dates.js';

const T = { paquets: { id: 'documents', nom: 'Mes documents', icone: 'livre' }, ajout: { id: 'ajout', nom: 'Ajouter un document', icone: 'sauvegarde', aide: 'PDF, EPUB, texte ou jeu de cartes' } };
const compter = (t) => `Claude écrit les questions : ${t.split('"question"').length - 1} pour l’instant.`;
const nb = (n) => n.toLocaleString('fr-FR');

export default function Documents() {
  const { paquets, cartes, agir } = useMemoire();
  const aller = useNavigate();
  const [nombre, setNombre] = useState(20);
  const [doc, setDoc] = useState(null);
  const [de, setDe] = useState(0);
  const [a, setA] = useState(0);
  const [mode, setMode] = useState('texte');
  const [msg, setMsg] = useState('');
  const choix = useMemo(() => doc?.parties.slice(de, a + 1) ?? [], [doc, de, a]);
  const n = taille(choix);
  const demande = useMemo(() => demandeCartes(nombre, doc && { titre: doc.titre, texte: enTexte(choix) }), [nombre, doc, choix]);

  const ouvrir = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    setDoc(null);
    setMsg('Lecture du fichier…');
    try {
      const d = await lireDocument(f, (x) => setMsg(`Lecture du fichier : ${Math.round(x * 100)} %`));
      if (d.sorte === 'cartes') {
        await recevoir(d.texte, { seul: true });
        setMsg('');
        return;
      }
      setDe(0);
      setA(d.parties.length ? jusquOu(d.parties, 0) : 0);
      setMode(d.visuel ? 'images' : 'texte');
      setDoc(d);
      setMsg('');
    } catch (err) {
      console.error(err);
      setMsg(`Fichier non lu : ${err.message}.`);
    }
  };
  const depuis = (i) => {
    setDe(i);
    if (a < i || taille(doc.parties.slice(i, a + 1)) > LIMITE) setA(jusquOu(doc.parties, i));
  };
  const recevoir = async (texte, { direct, seul } = {}) => {
    const lot = lireCartes(texte, { trouver: !seul && doc && chercheur(choix), indulgent: direct });
    await ranger(lot, seul ? null : doc);
  };
  const ranger = async (lot, source) => {
    const L = lot.cartes;
    let id;
    const mot = `${L.length} carte${L.length > 1 ? 's' : ''} à valider${lot.ecartees ? `, ${lot.ecartees} écartée${lot.ecartees > 1 ? 's' : ''} (citation introuvable ou question incomplète)` : ''}${lot.oubliees ? `, ${lot.oubliees} image${lot.oubliees > 1 ? 's' : ''} sans réponse sûre` : ''}`;
    if (await agir(async () => { id = await base.ajouterCartes(lot, source); }, mot)) aller(`/documents/${id}`);
  };
  const sous = (p) => {
    const L = cartes.filter((c) => c.paquet === p.id);
    const v = L.filter((c) => c.statut === 'a_valider').length;
    return [v ? `${v} à valider` : '', `${L.length - v} en révision`].filter(Boolean).join(', ');
  };
  const options = doc?.parties.map((p, i) => <option key={i} value={i}>{p.nom}</option>);
  return (
    <main className="page bandeaux">
      <h1>Documents</h1>
      <p>Vos textes deviennent des questions. Chaque carte cite le passage d’où elle vient, et vous la validez avant de la réviser.</p>
      <div className="bandes">
        {paquets.length > 0 && <Bande theme={T.paquets} L={[...paquets].sort((x, y) => heureDe(y.id) - heureDe(x.id))} ouverte rendre={(p) => <Rangee key={p.id} vers={`/documents/${p.id}`} titre={p.titre} sous={[chargeLe(heureDe(p.id)), p.auteur].filter(Boolean).join(' · ')} bout={sous(p)} />} />}
        <Bande theme={T.ajout} ouverte={!paquets.length}>
          <label className={doc ? 'bouton' : 'bouton plein'} htmlFor="document">{doc ? 'Changer de fichier' : 'Choisir un fichier'}<input id="document" className="masque" type="file" accept={ACCEPTES} onChange={ouvrir} /></label>
          {!doc && <p className="discret">PDF, EPUB, texte, ou jeu de cartes déjà prêt (.json).</p>}
          <p role="status" className="condition">{msg}</p>
          {doc && (
            <>
              <p className="fichier"><strong>{doc.titre}</strong><span className="discret">{doc.auteur && `${doc.auteur}, `}{doc.sorte === 'pdf' ? `${doc.pages} page${doc.pages > 1 ? 's' : ''}` : doc.parties.length > 1 ? `${doc.parties.length} sections` : `${nb(n)} caractères`}</span></p>
              {doc.sorte === 'pdf' && <div className="choix-onglets" role="group" aria-label="Apprendre">{[['images', 'Les images', 'schémas, photos, dessins'], ['texte', 'Le texte', doc.parties.length ? 'questions sur ce qui est écrit' : 'aucun texte dans ce PDF']].map(([k, nom, aide]) => <button type="button" key={k} aria-pressed={mode === k} disabled={k === 'texte' && !doc.parties.length} onClick={() => setMode(k)}><span>{nom}<small>{aide}</small></span></button>)}</div>}
              {mode === 'texte' && doc.parties.length > 1 && (
                <>
                  <div className="etendue">
                    <label className="champ">De<select value={de} onChange={(e) => depuis(Number(e.target.value))}>{options}</select></label>
                    <label className="champ">À<select value={a} onChange={(e) => setA(Number(e.target.value))}>{options.slice(de)}</select></label>
                  </div>
                  <p className={n > LIMITE ? 'condition' : 'discret'}>{nb(n)} caractères sur {nb(LIMITE)} possibles à la fois.{n > LIMITE ? ' Choisissez un passage plus court.' : taille(doc.parties) > LIMITE ? ' Pour un livre entier, avancez chapitre par chapitre.' : ''}</p>
                </>
              )}
            </>
          )}
          {doc && mode === 'images' ? <ImagesPdf key={doc.fichier.name + doc.fichier.size} doc={doc} recevoir={(L, total) => ranger({ cartes: L, oubliees: total - L.length }, doc)} /> : <>
          <label className="champ">Nombre de questions<select value={nombre} onChange={(e) => setNombre(Number(e.target.value))}>{[10, 20, 40].map((x) => <option key={x}>{x}</option>)}</select></label>
          <Claude demande={demande} lire={recevoir} libelle="Ajouter les cartes" direct={`Créer ${nombre} questions`} compter={compter} bloque={n > LIMITE} sansTexte={!doc}>
            <p>{doc ? 'La demande contient le texte choisi : collez-la dans Claude.' : 'Sans fichier ici, joignez votre document dans Claude et collez la demande.'}</p>
          </Claude>
          </>}
        </Bande>
      </div>
    </main>
  );
}
