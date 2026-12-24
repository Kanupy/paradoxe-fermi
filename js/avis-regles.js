// Questions posées au visiteur. Chaque réponse donne des points à une ou plusieurs hypothèses.
// [question, [[réponse, { hypothèse: points }], ...]]
export const QUESTIONS = [
  ['La vie apparaît-elle facilement ?', [
    ['Oui, presque partout où c’est possible', { oceans: 2, rare: 2, breves: 1, zoo: 1, debut: 1 }],
    ['De temps en temps', { loin: 2, premiers: 1, vagues: 1, estivation: 1, signal: 1 }],
    ['Presque jamais', { filtre: 4 }],
  ]],
  ['Une fois là, finit-elle par devenir intelligente ?', [
    ['Oui, c’est une question de temps', { premiers: 2, breves: 1, zoo: 1, vagues: 1, debut: 1 }],
    ['Parfois', { loin: 3, foret: 1, estivation: 1, signal: 1 }],
    ['C’est un hasard extraordinaire', { rare: 4, filtre: 1 }],
  ]],
  ['Combien de temps une civilisation technique tient-elle ?', [
    ['Quelques siècles', { breves: 4 }],
    ['Des milliers d’années', { loin: 2, debut: 1, signal: 1, premiers: 1 }],
    ['Des millions d’années', { vagues: 4, estivation: 1, zoo: 1, foret: 1, premiers: 1 }],
  ]],
  ['Si d’autres existent, que font-elles ?', [
    ['Elles émettent, comme nous', { debut: 1, loin: 1, premiers: 1, vagues: 1, breves: 1 }],
    ['Elles nous observent en silence', { zoo: 5 }],
    ['Elles se cachent', { foret: 5 }],
    ['Elles attendent leur heure', { estivation: 5 }],
    ['Elles ignorent qu’il y a un ciel', { oceans: 5 }],
  ]],
  ['Avons-nous bien cherché ?', [
    ['Oui, et le ciel est silencieux', { premiers: 3, vagues: 2, rare: 1, filtre: 1 }],
    ['Nous avons à peine commencé', { debut: 4 }],
    ['Nous cherchons sans doute la mauvaise chose', { signal: 4 }],
  ]],
];

// Rend les hypothèses de la plus proche à la plus lointaine, avec les réponses qui y ont mené.
export function classer(reponses) {
  const t = {};
  reponses.forEach((r, q) => { for (const [h, p] of Object.entries(QUESTIONS[q][1][r][1])) { t[h] ??= { id: h, points: 0, max: 0, raisons: [] }; t[h].points += p; t[h].max = Math.max(t[h].max, p); t[h].raisons.push([p, q]); } });
  return Object.values(t).sort((a, b) => b.points - a.points || b.max - a.max)
    .map(h => ({ ...h, raisons: h.raisons.sort((a, b) => b[0] - a[0]).map(([, q]) => q) }));
}
