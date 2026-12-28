// Demande de confirmation dans l'app : celle du navigateur est parfois bloquée.
// Rend vrai seulement si la personne touche le bouton d'action.
export function confirmer(message, action, danger = true) {
  return new Promise((fin) => {
    const d = document.createElement('dialog');
    d.className = 'confirmer';
    const p = document.createElement('p');
    p.id = 'confirmer-texte';
    p.textContent = message;
    d.setAttribute('aria-labelledby', p.id);
    const bouton = (texte, valeur, classe) => {
      const b = document.createElement('button');
      b.textContent = texte;
      b.className = classe;
      b.onclick = () => d.close(valeur);
      return b;
    };
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(bouton('Annuler', '', ''), bouton(action, 'oui', danger ? 'danger' : 'plein'));
    d.append(p, actions);
    d.onclose = () => {
      d.remove();
      fin(d.returnValue === 'oui');
    };
    document.body.append(d);
    d.showModal();
  });
}
