// Lecture d'un PDF, d'un EPUB ou d'un texte, sur l'appareil. Les deux lecteurs
// sont lourds : ils ne se chargent qu'au premier fichier choisi.
import { decouper, taille } from './document.js';

export const ACCEPTES = '.pdf,.epub,.txt,.md,.json,application/json,application/pdf,application/epub+zip,text/plain';
const MO = 1024 * 1024;

export async function lireDocument(fichier, avancer = () => {}) {
  if (fichier.size > 200 * MO) throw new Error('ce fichier dépasse 200 Mo');
  const octets = new Uint8Array(await fichier.arrayBuffer());
  // Le contenu décide, pas l'extension : sur téléphone, elle manque parfois.
  const debut = new TextDecoder('latin1').decode(octets.subarray(0, 1024));
  // Jeu de cartes déjà préparé.
  if (debut.trimStart().startsWith('{')) return { sorte: 'cartes', texte: decoder(octets) };
  const nom = fichier.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim() || 'Document';
  let doc;
  if (debut.includes('%PDF-')) doc = await lirePdf(octets, avancer);
  else if (debut.startsWith('PK')) doc = await lireEpub(octets);
  else if (/\.(txt|md)$/i.test(fichier.name) || fichier.type.startsWith('text/')) doc = { sorte: 'texte', parties: [{ nom: 'Texte', texte: decoder(octets) }] };
  else throw new Error('seuls les fichiers PDF, EPUB et texte sont acceptés');
  const parties = decouper(doc.parties.filter((p) => p.texte.trim()));
  // Quelques lettres par page : le reste est une image.
  const pauvre = taille(parties) < Math.max(40, doc.parties.length * 15);
  if (pauvre && doc.sorte !== 'pdf') throw new Error('aucun texte trouvé dans ce fichier');
  // Peu de texte par page : le contenu est sans doute dans les images.
  return { titre: doc.titre || nom, auteur: doc.auteur || '', sorte: doc.sorte, parties: pauvre ? [] : parties, pages: doc.pages, fichier, visuel: doc.sorte === 'pdf' && taille(parties) < doc.pages * 400 };
}

function decoder(octets) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(octets);
  } catch {
    return new TextDecoder('windows-1252').decode(octets);
  }
}

async function avecPdf(data, faire) {
  const [pdfjs, { default: Ouvrier }] = await Promise.all([import('pdfjs-dist/legacy/build/pdf.min.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker')]);
  const port = new Ouvrier();
  const worker = new pdfjs.PDFWorker({ port });
  try {
    const pdf = await pdfjs.getDocument({ data, worker, verbosity: 0, useSystemFonts: true }).promise;
    return await faire(pdf, pdfjs);
  } catch (e) {
    if (e.name === 'PasswordException') throw new Error('ce PDF est protégé par un mot de passe', { cause: e });
    if (e.name === 'InvalidPDFException') throw new Error('ce PDF est abîmé ou incomplet', { cause: e });
    throw e;
  } finally {
    worker.destroy();
    port.terminate();
  }
}

const lirePdf = (data, avancer) => avecPdf(data, async (pdf) => {
    const { info } = await pdf.getMetadata().catch(() => ({ info: {} }));
    const parties = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const { items } = await page.getTextContent();
      parties.push({ nom: `p. ${n}`, texte: items.map((i) => (i.str ?? '') + (i.hasEOL ? '\n' : '')).join('') });
      page.cleanup();
      avancer(n / pdf.numPages);
    }
    return { sorte: 'pdf', auteur: String(info?.Author ?? '').trim(), parties, pages: pdf.numPages };
});

// Images des pages de à a : { id, page, image } découpées, et chaque page dessinée
// avec ses images encadrées et numérotées, pour que Claude lise leur légende.
export const imagesPdf = async (fichier, de, a, avancer = () => {}) => avecPdf(new Uint8Array(await fichier.arrayBuffer()), async (pdf, { OPS, Util }) => {
  const images = [];
  const planches = [];
  for (let n = de; n <= Math.min(a, pdf.numPages); n++) {
    const page = await pdf.getPage(n);
    const { width, height } = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: 2200 / Math.max(width, height) });
    const { fnArray, argsArray } = await page.getOperatorList();
    const zones = [];
    const pile = [];
    let m = viewport.transform;
    fnArray.forEach((op, i) => {
      const x = argsArray[i];
      if (op === OPS.save) pile.push(m);
      else if (op === OPS.restore) m = pile.pop() ?? m;
      else if (op === OPS.transform) m = Util.transform(m, x);
      else if (op === OPS.paintFormXObjectBegin) { pile.push(m); if (x?.[0]) m = Util.transform(m, x[0]); }
      else if (op === OPS.paintFormXObjectEnd) m = pile.pop() ?? m;
      else if (op === OPS.paintImageXObject || op === OPS.paintInlineImageXObject) {
        const X = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]];
        const Y = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]];
        const [g, h, d, b] = [Math.max(0, Math.min(...X)), Math.max(0, Math.min(...Y)), Math.min(viewport.width, Math.max(...X)), Math.min(viewport.height, Math.max(...Y))].map(Math.round);
        const aire = ((d - g) * (b - h)) / (viewport.width * viewport.height);
        // Ni puce ni fond de page.
        if (d - g > 90 && b - h > 90 && aire < 0.7 && !zones.some((z) => z.join() === [g, h, d, b].join())) zones.push([g, h, d, b]);
      }
    });
    if (zones.length) {
      const toile = document.createElement('canvas');
      [toile.width, toile.height] = [viewport.width, viewport.height].map(Math.round);
      await page.render({ canvas: toile, viewport }).promise;
      const c = toile.getContext('2d');
      const decoupes = zones.map(([g, h, d, b]) => {
        const e = Math.min(1, 480 / Math.max(d - g, b - h));
        const t = document.createElement('canvas');
        [t.width, t.height] = [(d - g) * e, (b - h) * e].map(Math.round);
        t.getContext('2d').drawImage(toile, g, h, d - g, b - h, 0, 0, t.width, t.height);
        return t;
      });
      const debut = images.length;
      c.font = '700 34px sans-serif';
      c.textBaseline = 'top';
      zones.forEach(([g, h, d, b], k) => {
        const id = debut + k + 1;
        images.push({ id, page: n, toile: decoupes[k] });
        c.lineWidth = 4;
        c.strokeStyle = '#e6007e';
        c.strokeRect(g, h, d - g, b - h);
        // L'étiquette dépasse à peine sur l'image : le nombre doit rester lisible.
        const l = c.measureText(String(id)).width + 14;
        c.fillStyle = '#e6007e';
        c.fillRect(g, Math.max(0, h - 40), l, 40);
        c.fillStyle = '#fff';
        c.fillText(String(id), g + 7, Math.max(0, h - 40) + 4);
      });
      planches.push({ ids: images.slice(debut).map((x) => x.id), image: await new Promise((ok) => { toile.toBlob(ok, 'image/jpeg', 0.88); }) });
    }
    page.cleanup();
    avancer((n - de + 1) / (a - de + 1));
  }
  return { images, planches };
});

// Cache des zones (en pour cent) sous quelques couleurs moyennes : l'écriture est
// perdue, pas seulement floue. Rend l'image finale en texte.
export function masquer(toile, zones) {
  const t = document.createElement('canvas');
  [t.width, t.height] = [toile.width, toile.height];
  const c = t.getContext('2d');
  c.drawImage(toile, 0, 0);
  const borne = (x, max) => Math.min(max, Math.max(0, x));
  for (const [g, h, d, b] of zones) {
    // Marge : un rectangle lu à l'œil est rarement au pixel près.
    const [mx, my] = [Math.max(1.5, (d - g) * 0.12), Math.max(1.5, (b - h) * 0.12)];
    const [x, y] = [borne(((g - mx) / 100) * t.width, t.width), borne(((h - my) / 100) * t.height, t.height)];
    const [l, k] = [borne(((d + mx) / 100) * t.width, t.width) - x, borne(((b + my) / 100) * t.height, t.height) - y];
    if (l < 1 || k < 1) continue;
    // Réductions par deux : une seule grande réduction ne ferait pas la moyenne.
    let s = document.createElement('canvas');
    [s.width, s.height] = [l, k].map((v) => Math.max(1, Math.round(v)));
    s.getContext('2d').drawImage(t, x, y, l, k, 0, 0, s.width, s.height);
    while (Math.max(s.width, s.height) > 3) {
      const p = document.createElement('canvas');
      [p.width, p.height] = [s.width, s.height].map((v) => Math.max(1, Math.round(v / 2)));
      p.getContext('2d').drawImage(s, 0, 0, p.width, p.height);
      s = p;
    }
    c.imageSmoothingQuality = 'high';
    c.drawImage(s, 0, 0, s.width, s.height, x, y, l, k);
  }
  return t.toDataURL('image/jpeg', 0.75);
}

const BLOCS = new Set('p div h1 h2 h3 h4 h5 h6 li tr blockquote section article aside figcaption dt dd pre br hr table ul ol'.split(' '));
function texteDe(noeud) {
  if (noeud.nodeType === 3 || noeud.nodeType === 4) return noeud.data.replace(/\s+/g, ' ');
  if (noeud.nodeType !== 1 || /^(script|style|svg|math)$/i.test(noeud.localName)) return '';
  const t = [...noeud.childNodes].map(texteDe).join('');
  return BLOCS.has(noeud.localName) ? `\n${t}\n` : noeud.localName === 'td' || noeud.localName === 'th' ? `${t} ` : t;
}
const balises = (d, nom) => [...d.getElementsByTagNameNS('*', nom)];

async function lireEpub(octets) {
  const { unzipSync } = await import('fflate');
  let total = 0;
  let F;
  try {
    // Le texte seulement : images et polices restent compressées.
    F = unzipSync(octets, {
      filter: (f) => {
        const garder = !/\.(jpe?g|png|gif|webp|svg|css|js|ttf|otf|woff2?|mp3|mp4|m4a)$/i.test(f.name);
        if (garder && (total += f.originalSize) > 200 * MO) throw new Error('trop gros');
        return garder;
      },
    });
  } catch (e) {
    throw new Error(e.message === 'trop gros' ? 'cet EPUB est trop gros une fois ouvert' : 'cet EPUB est abîmé ou incomplet', { cause: e });
  }
  const xml = (chemin) => F[chemin] && new DOMParser().parseFromString(decoder(F[chemin]), 'application/xml');
  const conteneur = xml('META-INF/container.xml');
  if (!conteneur) throw new Error('ce fichier n’est pas un EPUB');
  const opf = balises(conteneur, 'rootfile')[0]?.getAttribute('full-path');
  const livre = opf && xml(opf);
  if (!livre) throw new Error('cet EPUB est abîmé ou incomplet');
  const chemin = (href) => decodeURIComponent(new URL(href, `http://x/${opf.split('/').map(encodeURIComponent).join('/')}`).pathname.slice(1));
  const fichiers = new Map(balises(livre, 'item').map((i) => [i.getAttribute('id'), chemin(i.getAttribute('href') ?? '')]));
  const sections = balises(livre, 'itemref').map((r) => fichiers.get(r.getAttribute('idref'))).filter((c) => F[c]);
  // Verrou d'éditeur (DRM) : le texte est chiffré. Les polices brouillées ne gênent pas.
  const chiffres = new Set(balises(xml('META-INF/encryption.xml') ?? livre, 'CipherReference').map((c) => decodeURIComponent(c.getAttribute('URI') ?? '')));
  if (sections.some((c) => chiffres.has(c))) throw new Error('cet EPUB est protégé par un verrou d’éditeur (DRM), son texte est illisible');
  const parties = sections.map((c, i) => {
    let d = xml(c);
    if (balises(d, 'parsererror').length) d = new DOMParser().parseFromString(decoder(F[c]), 'text/html');
    const corps = balises(d, 'body')[0];
    const titre = ['h1', 'h2', 'h3'].map((h) => corps && balises(corps, h)[0]).find((h) => h?.textContent.trim());
    const nom = titre ? texteDe(titre).replace(/\s+/g, ' ').trim() : '';
    return { nom: nom ? `${i + 1}. ${nom.length > 70 ? `${nom.slice(0, 69)}…` : nom}` : `Section ${i + 1}`, texte: corps ? texteDe(corps).replace(/ *\n\s*/g, '\n').trim() : '' };
  });
  const meta = (n) => balises(livre, n).find((x) => x.namespaceURI?.includes('purl.org/dc'))?.textContent.trim() ?? '';
  return { sorte: 'epub', titre: meta('title'), auteur: meta('creator'), parties };
}
