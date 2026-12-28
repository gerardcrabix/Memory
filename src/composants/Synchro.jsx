import { useEffect, useState } from 'react';
import { useMemoire } from '../Memoire.jsx';
import { Bande } from './Bande.jsx';
import { confirmer } from './confirmer.js';
import * as nuage from '../donnees/nuage.js';

const THEME = { id: 'synchro', nom: 'Compte et synchronisation', icone: 'nuage' };

export default function Synchro() {
  const { nuageEtat, synchroniser, nuageLe, nbAttente } = useMemoire();
  const { connecte, occupe, erreur } = nuageEtat;
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [nouveau, setNouveau] = useState('');
  const [compte, setCompte] = useState('');
  const [msg, setMsg] = useState('');
  const [attente, setAttente] = useState(false);
  const expire = /session expirée/.test(erreur);
  useEffect(() => {
    if (connecte) nuage.compte().then(setCompte, () => {});
  }, [connecte, occupe]);

  if (import.meta.env.MODE === 'essai') return <Bande theme={THEME} ouverte resume="version d’essai"><p>Version d’essai, sans compte. Vos données restent dans ce navigateur, sur cet appareil. Pour les garder, exportez-les plus bas : le fichier pourra être restauré dans la version finale.</p></Bande>;
  if (!nuage.configure) return <Bande theme={THEME} ouverte resume="base à relier"><p>La base en ligne n’est pas encore reliée. Tout fonctionne sur cet appareil, et vos données suivront votre compte à la première connexion.</p></Bande>;

  async function faire(fn) {
    setAttente(true);
    setMsg('');
    try {
      await fn();
    } catch (e) {
      setMsg(`Échec : ${e.message}.`);
    }
    setAttente(false);
  }
  const connexion = (e) => {
    e.preventDefault();
    faire(async () => {
      if (connecte) {
        await nuage.reconnecter(email.trim(), mdp);
        setMdp('');
        await synchroniser();
      } else {
        await nuage.connecter(email.trim(), mdp);
        // Chaque compte a sa propre base sur l'appareil : on repart sur la bonne.
        location.reload();
      }
    });
  };
  const partir = async () => {
    if (nbAttente && !(await confirmer(`${nbAttente} changements ne sont pas encore en ligne. Ils resteront sur cet appareil jusqu'à votre prochaine connexion. Se déconnecter ?`, 'Me déconnecter'))) return;
    faire(async () => { await nuage.deconnecter(); location.reload(); });
  };
  const formulaire = (
    <form className="formulaire" onSubmit={connexion}>
      <label htmlFor="n-email">E-mail<input id="n-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label htmlFor="n-mdp">Mot de passe<input id="n-mdp" type="password" autoComplete="current-password" required value={mdp} onChange={(e) => setMdp(e.target.value)} /></label>
      <button className="plein" disabled={attente}>{attente ? 'Connexion…' : 'Se connecter'}</button>
    </form>
  );
  if (!connecte)
    return (
      <Bande theme={THEME} ouverte resume="pas connecté">
        <p>Connectez-vous pour retrouver vos cartes, vos histoires et vos résultats sur tous vos appareils. Personne d’autre ne les voit dans l’app.</p>
        {formulaire}
        <p role="status" className="condition">{msg}</p>
      </Bande>
    );
  const s = nbAttente > 1 ? 's' : '';
  const etat = occupe ? 'Synchronisation en cours…' : erreur ? `Synchronisation impossible : ${erreur}.` : nuageLe && `À jour, le ${new Date(nuageLe).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}.`;
  return (
    <Bande theme={THEME} ouverte resume={erreur ? 'impossible' : nbAttente ? `${nbAttente} en attente` : 'à jour'}>
      <p>Connecté{compte && ` : ${compte}`}. Vos changements partent tout seuls, et attendent ici hors ligne.</p>
      <p role="status" className={erreur ? 'condition' : 'discret'}>{etat}{nbAttente > 0 && !occupe && ` ${nbAttente} changement${s} en attente.`}</p>
      {expire && formulaire}
      <div className="actions">
        {!expire && <button className="plein" disabled={occupe || attente} onClick={synchroniser}>Synchroniser</button>}
        <button disabled={attente} onClick={partir}>Se déconnecter</button>
      </div>
      {!expire && <details><summary>Changer de mot de passe<span className="chevron" aria-hidden="true" /></summary>
        <form className="formulaire" onSubmit={(e) => { e.preventDefault(); faire(async () => { await nuage.changerMotDePasse(nouveau); setNouveau(''); setMsg('Mot de passe changé.'); }); }}>
          <label htmlFor="n-nouveau">Nouveau mot de passe, 10 caractères au moins<input id="n-nouveau" type="password" autoComplete="new-password" minLength={10} required value={nouveau} onChange={(e) => setNouveau(e.target.value)} /></label>
          <button disabled={attente}>Changer</button>
        </form></details>}
      <p role="status">{msg}</p>
    </Bande>
  );
}
