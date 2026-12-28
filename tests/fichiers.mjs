// Petits fichiers fabriqués pour les tests : PDF, EPUB, avec leurs défauts.
import { strToU8, zipSync } from 'fflate';

// Une page est une liste de lignes ; « [image] » y pose un carré rouge et bleu.
export function pdf(pages) {
  const objets = ['<</Type/Catalog/Pages 2 0 R>>', `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${4 + i * 2} 0 R`).join(' ')}]>>`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'];
  for (const [i, lignes] of pages.entries()) {
    const flux = `BT /F1 12 Tf 14 TL 50 700 Td ${lignes.map((l) => (l === '[image]' ? '' : `(${l}) Tj T*`)).join(' ')} ET${lignes.includes('[image]') ? ' q 200 0 0 200 50 300 cm /I Do Q' : ''}`;
    objets.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R>>/XObject<</I ${4 + pages.length * 2} 0 R>>>>/Contents ${5 + i * 2} 0 R>>`, `<</Length ${flux.length}>>stream\n${flux}\nendstream`);
  }
  objets.push('<</Type/XObject/Subtype/Image/Width 2/Height 1/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/ASCIIHexDecode/Length 13>>stream\nFF00000000FF>\nendstream');
  let s = '%PDF-1.4\n';
  const places = objets.map((o, i) => {
    const place = s.length;
    s += `${i + 1} 0 obj${o}endobj\n`;
    return place;
  });
  s += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n${places.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size ${objets.length + 1}/Root 1 0 R>>\nstartxref\n${s.length}\n%%EOF`;
  return Buffer.from(s, 'latin1');
}

export function epub(sections, { verrou = false } = {}) {
  const F = {
    mimetype: 'application/epub+zip',
    'META-INF/container.xml': '<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/livre.opf"/></rootfiles></container>',
    'OEBPS/livre.opf': `<package xmlns="http://www.idpf.org/2007/opf" xmlns:dc="http://purl.org/dc/elements/1.1/"><metadata><dc:title>Livre fictif</dc:title><dc:creator>Personne</dc:creator></metadata><manifest>${sections.map((_, i) => `<item id="s${i}" href="texte/ch%20${i}.xhtml"/>`).join('')}</manifest><spine>${sections.map((_, i) => `<itemref idref="s${i}"/>`).join('')}</spine></package>`,
  };
  sections.forEach(([titre, texte], i) => { F[`OEBPS/texte/ch ${i}.xhtml`] = `<html xmlns="http://www.w3.org/1999/xhtml"><head><title>x</title></head><body><h1>${titre}</h1><p>${texte}</p></body></html>`; });
  if (verrou) F['META-INF/encryption.xml'] = '<encryption xmlns:e="http://www.w3.org/2001/04/xmlenc#"><e:CipherReference URI="OEBPS/texte/ch%200.xhtml"/></encryption>';
  return Buffer.from(zipSync(Object.fromEntries(Object.entries(F).map(([k, v]) => [k, strToU8(v)]))));
}
