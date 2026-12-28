// Demande directe à Claude, quand la page qui affiche l'app le permet (version
// d'essai). Ailleurs, rend null et l'app garde le copier-coller.
import { useEffect, useState } from 'react';

const MESSAGES = {
  not_granted: 'vous n’avez pas autorisé l’app à interroger Claude. Rechargez la page pour changer d’avis',
  sampling_disabled: 'Claude n’est pas disponible pour ce compte',
  rate_limited: 'la limite d’utilisation de votre compte Claude est atteinte pour l’instant. Réessayez plus tard',
  session_expired: 'reconnectez-vous à Claude, puis réessayez',
  prompt_too_large: 'le passage est trop long, choisissez-en un plus court',
  refused: 'Claude a refusé cette demande',
};
let acces;
export function useDemander() {
  const [demander, setDemander] = useState(null);
  useEffect(() => {
    let ici = true;
    acces ??= Promise.resolve(window.claude?.use?.('sample')).catch(() => null);
    acces.then((f) => ici && f && setDemander(() => Object.assign(async (texte, options) => {
      try {
        return await f(texte, { cache: false, ...options });
      } catch (e) {
        if (e?.code === 'cancelled') return null;
        throw new Error(MESSAGES[e?.code] ?? 'Claude n’a pas pu répondre. Réessayez', { cause: e });
      }
    }, { limites: () => f.limits().catch(() => ({})) })));
    return () => { ici = false; };
  }, []);
  return demander;
}
