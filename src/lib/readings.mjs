// Confirmed links are fixed. Never substitute another text during a build.
export function buildReadings(entries, catalog, today = new Date().toLocaleDateString('sv-SE', { timeZone:'Europe/Rome' })) {
  if (catalog.version !== 1) throw Error('Versione catalogo letture non supportata');
  const current = new Map(entries.filter(({id,data}) =>
    data.public !== false && id !== 'manuale-analisi-intelligence' &&
    /articolo|paper|contributo|post/i.test(data.type) && !/libro/i.test(data.type) &&
    (!data.visibleFrom || data.visibleFrom <= today)
  ).map(x => [x.id,x]));
  const result = new Map();
  for (const [id, entry] of current) {
    const plan = entry.data.readingPlan ?? catalog.items[id];
    if (!plan) continue; // Older entries without a plan remain compatible.
    const {areas,links,keywords} = plan;
    if (!Array.isArray(areas) || areas.length < 1 || areas.length > 3 ||
        new Set(areas).size !== areas.length || areas.some(k=>!Object.hasOwn(catalog.areas,k)) ||
        !Array.isArray(keywords) || !Array.isArray(links) || links.length < 2 || links.length > 3 ||
        new Set(links).size !== links.length || links.includes(id)) throw Error('Piano letture non valido per '+id);
    const targets = links.map(target => {
      const match = current.get(target);
      if (!match || entry.body?.includes('/pubblicazioni/'+target+'/')) {
        throw Error('Lettura indisponibile o già nel testo: '+id+' → '+target);
      }
      return {id:target,title:match.data.title};
    });
    result.set(id,targets);
  }
  return result;
}
