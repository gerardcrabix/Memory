import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMemoire } from '../Memoire.jsx';
import { Bande, Depliable } from '../composants/Bande.jsx';
import { confirmer } from '../composants/confirmer.js';
import { bonneReponse, titreCarte } from '../moteur/questions.js';
import { dateCourte, iso } from '../moteur/dates.js';
import * as base from '../donnees/base.js';

const T = { valider: { id: 'valider', nom: 'À valider', icone: 'cartes' }, gardees: { id: 'fait', nom: 'En révision', icone: 'perso' } };

const Detail = ({ c }) => (c.image ? <><img className="vignette" src={c.image} alt={c.mot} /><p className="discret">{[c.explication, c.page].filter(Boolean).join(' · ')}</p></> :
  <>
    {c.options ? <ul className="choix-liste">{c.options.map((o) => <li key={o.texte} className={o.juste ? 'bon' : ''}>{o.juste ? '✓ ' : '✕ '}{o.texte}</li>)}</ul> : <p className="bon">{bonneReponse(c)}</p>}
    {c.explication && <p>{c.explication}</p>}
    {c.citation && <p className="discret">« {c.citation} »{c.page && ` (${c.page})`}</p>}
  </>
);

export default function Document() {
  const { id } = useParams();
  const { paquets, cartes, etatDe, agir } = useMemoire();
  const aller = useNavigate();
  const p = paquets.find((x) => x.id === id);
  if (!p) return <main className="page"><p>Ce document n’est pas sur cet appareil.</p><Link className="retour" to="/documents">Documents</Link></main>;
  const L = cartes.filter((c) => c.paquet === id);
  const [aValider, gardees] = ['a_valider', 'gardee'].map((s) => L.filter((c) => c.statut === s));
  const garder = (X) => agir(() => base.ecrire({ cartes: X.map((c) => ({ ...c, statut: 'gardee' })) }), X.length > 1 ? `${X.length} cartes gardées` : 'Carte gardée');
  const ecarter = (c) => {
    const e = etatDe(c.id);
    return agir(() => base.ecrire({}, { cartes: [c.id], ...(e && { etats: [c.id] }) }), 'Carte écartée', () => agir(() => base.ecrire({ cartes: [c], ...(e && { etats: [e] }) })));
  };
  const supprimer = async () => {
    if (!(await confirmer(`Supprimer « ${p.titre} » et ses ${L.length} cartes, sur tous vos appareils ?`, 'Supprimer'))) return;
    if (await agir(() => base.ecrire({}, { paquets: [id], cartes: L.map((c) => c.id), etats: L.filter((c) => etatDe(c.id)).map((c) => c.id) }), 'Document supprimé')) aller('/documents');
  };
  return (
    <main className="page bandeaux">
      <div><Link className="retour" to="/documents">Documents</Link><h1>{p.titre}</h1>{p.auteur && <p className="discret">{p.auteur}</p>}</div>
      {gardees.length > 0 && <div className="actions"><Link className="bouton plein" to={`/documents/${id}/test/dix`}>{gardees.length > 10 ? 'Me tester : 10 questions' : 'Me tester'}</Link>{gardees.length > 10 && <Link className="bouton" to={`/documents/${id}/test/tout`}>Tout le jeu : {gardees.length}</Link>}</div>}
      <div className="bandes">
        {aValider.length > 0 && (
          <Bande theme={T.valider} n={aValider.length} ouverte>
            <p>{aValider.some((c) => c.image) ? 'Vérifiez que l’image va avec sa réponse, et que la réponse n’y est plus lisible.' : aValider.every((c) => c.verifiee) ? 'Chaque citation figure mot pour mot dans votre fichier. À vous de juger si la question est utile.' : 'Comparez chaque citation à votre document : l’application n’a pas pu la vérifier.'}</p>
            {aValider.length > 1 && <button className="plein" onClick={() => garder(aValider)}>Garder les {aValider.length} cartes</button>}
            <ul className={aValider.some((c) => c.image) ? 'validations en-grille' : 'validations'}>{aValider.map((c) => <li key={c.id}><strong>{titreCarte(c)}</strong><Detail c={c} /><div className="actions"><button className="plein" onClick={() => garder([c])}>Garder</button><button onClick={() => ecarter(c)}>Écarter</button></div></li>)}</ul>
          </Bande>
        )}
        {gardees.length > 0 && <Bande theme={T.gardees} L={gardees} ouverte rendre={(c) => { const e = etatDe(c.id); return <li key={c.id}><Depliable tete={<span><strong>{titreCarte(c)}</strong><span className="discret">{e ? `prochaine révision : ${dateCourte(iso(new Date(e.due)))}` : 'nouvelle'}</span></span>}><Detail c={c} /><button className="danger" onClick={() => ecarter(c)}>Retirer cette carte</button></Depliable></li>; }} />}
      </div>
      {!L.length && <p className="vide">Ce document n’a plus de carte.</p>}
      <button className="danger" onClick={supprimer}>Supprimer ce document</button>
    </main>
  );
}
