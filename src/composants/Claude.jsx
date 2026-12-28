// Aller-retour avec Claude, sans clé dans l'app : copier la demande, la coller
// dans Claude, puis coller sa réponse ici. Rien n'est écrit si elle est fautive.
import { useId, useState } from 'react';

export default function Claude({ demande, lire, libelle, children }) {
  const id = useId();
  const [reponse, setReponse] = useState('');
  const [msg, setMsg] = useState('');
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(demande);
      setMsg('Demande copiée. Collez-la dans Claude.');
    } catch {
      setMsg('La copie est refusée par le navigateur : sélectionnez le texte ci-dessous.');
    }
  };
  const recevoir = async (texte) => {
    try {
      await lire(texte);
      setReponse('');
      setMsg('');
    } catch (e) {
      setMsg(`Rien n'a été ajouté : ${e.message}.`);
    }
  };
  return (
    <div className="claude">
      <ol className="pas-a-pas">
        <li><div>{children}<button type="button" onClick={copier}>Copier la demande</button><details><summary>Voir la demande<span className="chevron" aria-hidden="true" /></summary><p className="texte discret">{demande}</p></details></div></li>
        <li><div><label htmlFor={id}>Collez ici la réponse de Claude</label><textarea id={id} value={reponse} onChange={(e) => setReponse(e.target.value)} />
          <div className="actions"><button type="button" className="plein" disabled={!reponse.trim()} onClick={() => recevoir(reponse)}>{libelle}</button>
          <label className="bouton">Choisir un fichier<input className="masque" type="file" accept="application/json,.json,.txt" onChange={async (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) recevoir(await f.text()); }} /></label></div></div></li>
      </ol>
      <p role="status" className="condition">{msg}</p>
    </div>
  );
}
