// Lecture d'un PDF, d'un EPUB ou d'un texte, sur l'appareil. Les deux lecteurs
// sont lourds : ils ne se chargent qu'au premier fichier choisi.
import { decouper, taille } from './document.js';

export const ACCEPTES = '.pdf,.epub,.txt,.md,application/pdf,application/epub+zip,text/plain';
const MO = 1024 * 1024;

export async function lireDocument(fichier, avancer = () => {}) {
  if (fichier.size > 200 * MO) throw new Error('ce fichier dépasse 200 Mo');
  const octets = new Uint8Array(await fichier.arrayBuffer());
  // Le contenu décide, pas l'extension : sur téléphone, elle manque parfois.
  const debut = new TextDecoder('latin1').decode(octets.subarray(0, 1024));
  const nom = fichier.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim() || 'Document';
  let doc;
  if (debut.includes('%PDF-')) doc = await lirePdf(octets, avancer);
  else if (debut.startsWith('PK')) doc = await lireEpub(octets);
  else if (/\.(txt|md)$/i.test(fichier.name) || fichier.type.startsWith('text/')) doc = { sorte: 'texte', parties: [{ nom: 'Texte', texte: decoder(octets) }] };
  else throw new Error('seuls les fichiers PDF, EPUB et texte sont acceptés');
  const parties = decouper(doc.parties.filter((p) => p.texte.trim()));
  // Quelques lettres par page : le reste est une image.
  if (taille(parties) < Math.max(40, doc.parties.length * 15)) {
    throw new Error(doc.sorte === 'pdf' ? 'ce PDF ne contient pas de texte, ses pages sont sans doute des images scannées. Il faut une version avec du texte sélectionnable' : 'aucun texte trouvé dans ce fichier');
  }
  return { titre: doc.titre || nom, auteur: doc.auteur || '', sorte: doc.sorte, parties };
}

function decoder(octets) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(octets);
  } catch {
    return new TextDecoder('windows-1252').decode(octets);
  }
}

async function lirePdf(data, avancer) {
  const [pdfjs, { default: Ouvrier }] = await Promise.all([import('pdfjs-dist/legacy/build/pdf.min.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker')]);
  const port = new Ouvrier();
  const worker = new pdfjs.PDFWorker({ port });
  try {
    const pdf = await pdfjs.getDocument({ data, worker, verbosity: 0, useSystemFonts: true }).promise;
    const { info } = await pdf.getMetadata().catch(() => ({ info: {} }));
    const parties = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const { items } = await page.getTextContent();
      parties.push({ nom: `p. ${n}`, texte: items.map((i) => (i.str ?? '') + (i.hasEOL ? '\n' : '')).join('') });
      page.cleanup();
      avancer(n / pdf.numPages);
    }
    return { sorte: 'pdf', auteur: String(info?.Author ?? '').trim(), parties };
  } catch (e) {
    if (e.name === 'PasswordException') throw new Error('ce PDF est protégé par un mot de passe', { cause: e });
    if (e.name === 'InvalidPDFException') throw new Error('ce PDF est abîmé ou incomplet', { cause: e });
    throw e;
  } finally {
    worker.destroy();
    port.terminate();
  }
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
