// Demande à Claude : directe quand c'est possible, sinon par copier-coller.
// Rien n'est écrit si la réponse est fautive.
import { useEffect, useId, useRef, useState } from 'react';
import { useDemander } from './demander.js';

export default function Claude({ demande, lire, libelle, direct, compter, bloque = false, sansTexte = false, children }) {
  const id = useId();
  const demander = useDemander();
  const [reponse, setReponse] = useState('');
  const [msg, setMsg] = useState('');
  const [encours, setEncours] = useState('');
  const arret = useRef(null);
  useEffect(() => () => arret.current?.abort(), []);
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(demande);
      setMsg('Demande copiée. Collez-la dans Claude.');
    } catch {
      setMsg('La copie est refusée par le navigateur : sélectionnez le texte de la demande.');
    }
  };
  const recevoir = async (texte, options) => {
    try {
      await lire(texte, options);
      setReponse('');
      setMsg('');
    } catch (e) {
      setMsg(`Rien n'a été ajouté : ${e.message}.`);
    }
  };
  const lancer = async () => {
    const c = new AbortController();
    arret.current = c;
    setMsg('');
    setEncours('Claude lit et réfléchit. Cela peut prendre une à deux minutes.');
    try {
      const r = await demander(demande, { signal: c.signal, onText: ({ text }) => setEncours(compter(text)) });
      if (r && !c.signal.aborted) await recevoir(r.text, { direct: true });
    } catch (e) {
      setMsg(`Rien n'a été ajouté : ${e.message}.`);
    } finally {
      setEncours('');
    }
  };
  const manuel = (
    <ol className="pas-a-pas">
      <li><div>{children}<button type="button" disabled={bloque} onClick={copier}>Copier la demande</button><details><summary>Voir la demande<span className="chevron" aria-hidden="true" /></summary><p className="texte discret">{demande.length > 6000 ? `${demande.slice(0, 6000)}…` : demande}</p></details></div></li>
      <li><div><label htmlFor={id}>Collez ici la réponse de Claude</label><textarea id={id} value={reponse} onChange={(e) => setReponse(e.target.value)} />
        <div className="actions"><button type="button" className="plein" disabled={!reponse.trim()} onClick={() => recevoir(reponse)}>{libelle}</button></div></div></li>
    </ol>
  );
  return (
    <div className="claude">
      {demander ? (
        <>
          {encours ? <div className="attente"><p role="status">{encours}</p><button type="button" onClick={() => arret.current.abort()}>Arrêter</button></div>
            : <button type="button" className="plein" disabled={bloque || sansTexte} onClick={lancer}>{direct}</button>}
          <p className="discret">La demande part vers Claude, avec votre compte, et compte dans vos limites d’utilisation.</p>
          <details><summary>Passer plutôt par le copier-coller<span className="chevron" aria-hidden="true" /></summary>{manuel}</details>
        </>
      ) : manuel}
      <p role="status" className="condition">{msg}</p>
    </div>
  );
}
