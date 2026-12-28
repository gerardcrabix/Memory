// Une question, commune aux révisions et aux tests : choix, réponse tapée, ou
// données à mémoriser puis à restituer une fois cachées.
import { useMemo, useState } from 'react';
import { bonneReponse, estJuste, melanger } from '../moteur/questions.js';

// « suite » reçoit vrai ou faux, et rend les boutons affichés après la correction.
// Sans correction (examen), « repondre » est appelé dès la validation.
export default function Question({ q, sujet, suite, repondre, bouton = 'Vérifier' }) {
  const [cache, setCache] = useState(!q.memoriser);
  const [choix, setChoix] = useState([]);
  const [texte, setTexte] = useState('');
  const [juste, setJuste] = useState(null);
  const ordre = useMemo(() => melanger(q.options?.map((_, i) => i) ?? []), [q]);
  const plusieurs = q.options?.filter((o) => o.juste).length > 1;
  const pret = q.options ? choix.length > 0 : texte.trim() !== '';
  const fini = juste !== null;

  if (!cache)
    return (
      <div className="carte memoriser">
        <p className="discret">{sujet && `${sujet}. `}Mémorisez ceci. Une question suivra, le texte sera caché.</p>
        <p className="donnees">{q.memoriser}</p>
        <button className="plein" onClick={() => setCache(true)}>C’est mémorisé, cacher</button>
      </div>
    );
  const valider = (e) => {
    e.preventDefault();
    if (!pret || fini) return;
    const ok = estJuste(q, q.options ? choix : texte);
    if (repondre) repondre(ok);
    else setJuste(ok);
  };
  const toucher = (i) => setChoix((c) => (!plusieurs ? [i] : c.includes(i) ? c.filter((x) => x !== i) : [...c, i]));
  const classe = (i) => (fini ? (q.options[i].juste ? 'juste' : choix.includes(i) ? 'faux' : '') : '');
  return (
    <form className="question" onSubmit={valider}>
      <div>{sujet && <p className="sujet">{sujet}</p>}<h2>{q.question}</h2></div>
      {q.image && <img className="grande" src={q.image} alt="" />}
      {q.options ? (
        <>
          {plusieurs && <p className="discret">Plusieurs réponses à trouver.</p>}
          <div className={q.options.some((o) => o.image) ? 'options en-images' : 'options'}>
            {ordre.map((i, n) => (
              <button type="button" key={i} className={`option ${classe(i)}`} aria-pressed={choix.includes(i)} disabled={fini} onClick={() => toucher(i)}>
                <b>{'ABCDEF'[n]}</b>{q.options[i].image && <img src={q.options[i].image} alt={q.options[i].texte} />}<span>{(!q.options[i].image || fini) && q.options[i].texte}{classe(i) && <small>{classe(i) === 'juste' ? 'bonne réponse' : 'votre choix, faux'}</small>}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <label className="reponse">Votre réponse<input value={texte} inputMode={q.nombre ? 'numeric' : undefined} readOnly={fini} autoComplete="off" autoCapitalize="off" enterKeyHint="done" onChange={(e) => setTexte(e.target.value)} /></label>
      )}
      {!fini && <button className="plein" disabled={!pret}>{bouton}</button>}
      {fini && (
        <div className="correction" role="status">
          <p className={juste ? 'bon' : 'mauvais'}>{juste ? 'Juste' : `La réponse : ${bonneReponse(q)}`}</p>
          {q.explication && <p>{q.explication}</p>}
          {q.citation && <p className="discret">« {q.citation} »{q.page && ` (${q.page})`}</p>}
          {suite(juste, !q.options && !juste ? () => setJuste(true) : null)}
        </div>
      )}
    </form>
  );
}
