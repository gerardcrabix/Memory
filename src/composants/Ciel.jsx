// En-tête : les 15 prochains jours à faire glisser ; le relief suit le nombre de
// cartes à revoir.
import { Link } from 'react-router-dom';
import { Icone } from './Icone.jsx';
import { useMemoire } from '../Memoire.jsx';
import { dateCourte, dateLongue, jourSemaine, versDate } from '../moteur/dates.js';

const cartes = (n) => `${n} carte${n > 1 ? 's' : ''}`;
function relief(vals, y) {
  const P = vals.map((v, i) => [i * 100 + 50, y(v)]);
  let s = `M0 ${P[0][1]}L${P[0][0]} ${P[0][1]}`;
  for (let i = 1; i < P.length; i++) {
    const m = (P[i - 1][0] + P[i][0]) / 2;
    s += `C${m} ${P[i - 1][1]} ${m} ${P[i][1]} ${P[i][0]} ${P[i][1]}`;
  }
  return `${s}L${P.length * 100} ${P.at(-1)[1]}V200H0Z`;
}

export default function Ciel() {
  const { prevues: J, auj, nuageEtat } = useMemoire();
  const total = J.reduce((t, j) => t + j.n, 0);
  const haut = Math.max(4, ...J.map((j) => j.n));
  return (
    <header className="ciel">
      <div className="ciel-texte">
        <p>
          <strong>{jourSemaine(auj)} {versDate(auj).getDate()} {dateLongue(auj).split(' ')[1]}</strong>
          <span>{nuageEtat.occupe ? 'synchronisation…' : total ? `${cartes(total)} à revoir sur 15 jours` : 'aucune révision prévue'}</span>
        </p>
        <Link to="/reglages" aria-label="Réglages"><Icone nom="reglages" /></Link>
      </div>
      {total > 0 && (
        <div className="previsions" role="region" aria-label="Cartes à revoir sur 15 jours" tabIndex={0}>
          <svg viewBox={`0 0 ${J.length * 100} 200`} preserveAspectRatio="none" aria-hidden="true">
            <path className="pres" d={relief(J.map((j) => j.n), (v) => 185 - (v / haut) * 95)} />
          </svg>
          <ol>
            {J.map((j) => (
              <li key={j.d} aria-label={`${dateCourte(j.d)} : ${cartes(j.n)}`}>
                <span>{j.d === auj ? 'auj.' : `${jourSemaine(j.d).slice(0, 3)} ${versDate(j.d).getDate()}`}</span>
                <b>{j.n || '·'}</b>
              </li>
            ))}
          </ol>
        </div>
      )}
    </header>
  );
}
