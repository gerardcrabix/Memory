// Dessins au trait des leçons. Sans dessin (image choisie par l'utilisateur) :
// le mot seul suffit.
export const Dessin = ({ d, taille = 48 }) => d && (
  <svg className="dessin" width={taille} height={taille} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={d} /></svg>
);
export const Images = ({ L }) => (
  <ol className="images">{L.map((c, i) => <li key={i}><b>{c.n}</b><Dessin d={c.d} taille={40} /><span>{c.nom}</span></li>)}</ol>
);
