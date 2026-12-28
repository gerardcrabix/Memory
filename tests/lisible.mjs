// Contrôle de lisibilité : mesure chaque ligne de texte affichée dans la page.
// Rend la liste des textes coupés, superposés ou écrasés en colonne étroite.
export const ouvrirTout = (p) => p.evaluate(async () => {
  const pause = () => new Promise((ok) => setTimeout(ok, 60));
  document.querySelectorAll('main .bande-tete[aria-expanded="false"], main .tache-tete[aria-expanded="false"]').forEach((b) => b.click());
  await pause();
  for (let b; (b = document.querySelector('main .bande-tout'));) { b.click(); await pause(); }
  document.querySelectorAll('main .tache-tete[aria-expanded="false"]').forEach((b) => b.click());
  await pause();
  document.querySelectorAll('main details').forEach((d) => { d.open = true; });
  await new Promise((ok) => setTimeout(ok, 700));
  document.querySelectorAll('main details').forEach((d) => { d.open = true; });
  await pause();
});

export const illisibles = (p, zone) => p.evaluate((zone) => {
  const defauts = [];
  const lignes = [];
  const marche = document.createTreeWalker(zone ? document.querySelector(zone) : document.querySelector('main').parentElement, NodeFilter.SHOW_TEXT);
  let textes = 0;
  for (let n; (n = marche.nextNode());) {
    const texte = n.data.trim();
    const e = n.parentElement;
    if (!texte || e.closest('.masque, svg, option, script, style, nav, .toast, .maj, .previsions, textarea') || !e.checkVisibility()) continue;
    const portee = document.createRange();
    portee.selectNodeContents(n);
    let R = [...portee.getClientRects()].filter((r) => r.width > 0.5);
    if (!R.length) continue;
    textes++;
    const dire = (quoi) => defauts.push(`${quoi} : « ${texte.slice(0, 50)} » (${e.closest('[class]')?.className})`);
    const bouton = e.closest('button, .bouton')?.getBoundingClientRect();
    if (bouton && R.some((r) => r.right > bouton.right || r.left < bouton.left)) dire('sort de son bouton');
    // Une coupe voulue porte des points de suspension ; toute autre est un défaut.
    let voulu = false;
    for (let a = e; a && a !== document.body; a = a.parentElement) {
      const c = getComputedStyle(a);
      if (c.textOverflow === 'ellipsis' || c.webkitLineClamp !== 'none') voulu = true;
      if (c.overflowX === 'visible' && c.overflowY === 'visible') continue;
      const b = a.getBoundingClientRect();
      if (!voulu && R.some((r) => r.right > b.right + 2 || r.left < b.left - 2 || (!/auto|scroll/.test(c.overflowY) && r.bottom > b.bottom + 4))) { dire('coupé'); break; }
      R = R.map((r) => new DOMRect(Math.max(r.left, b.left), Math.max(r.top, b.top), Math.min(r.right, b.right) - Math.max(r.left, b.left), Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top))).filter((r) => r.width > 1 && r.height > 6);
    }
    if (R.some((r) => r.right > innerWidth + 1 || r.left < -1)) dire("hors de l'écran");
    if (texte.length > 40 && R.length > 4 && texte.length / R.length < 9) dire('colonne trop étroite');
    for (const r of R) lignes.push([r, n, dire]);
  }
  lignes.sort((a, b) => a[0].top - b[0].top);
  lignes.forEach(([r, n, dire], i) => {
    for (let k = i + 1; k < lignes.length && lignes[k][0].top < r.bottom; k++) {
      const [s, autre] = lignes[k];
      if (autre === n) continue;
      const l = Math.min(r.right, s.right) - Math.max(r.left, s.left);
      const h = Math.min(r.bottom, s.bottom) - s.top;
      if (l > 3 && h > Math.min(r.height, s.height) * 0.4) { dire(`superposé à « ${autre.data.trim().slice(0, 30)} »`); break; }
    }
  });
  return { textes, defauts: [...new Set(defauts)] };
}, zone);
