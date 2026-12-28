// Remet un fichier : feuille de partage sur téléphone, téléchargement ailleurs.
export async function remettre(blob, nom) {
  // Version d'essai hébergée par Claude : seul son propre enregistrement marche.
  if (import.meta.env.MODE === 'essai') {
    const d = await window.claude?.use('downloads');
    if (!d) throw new Error('enregistrement indisponible ici');
    await d.save({ filename: nom, data: blob });
    return true;
  }
  const fichier = new File([blob], nom, { type: blob.type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [fichier] })) {
    try {
      await navigator.share({ files: [fichier] });
      return true;
    } catch (e) {
      if (e.name === 'AbortError') return false;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nom;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  return true;
}
