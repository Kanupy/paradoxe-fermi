import { scenario } from './simulateur.js';
import { calme } from './outils.js';

// [nom, idée en une phrase, ce qui la soutient, ce qui la fragilise, scénario du simulateur]
const FAMILLES = [
  ['Elles n’existent pas, ou presque', [
    ['La Terre rare', 'La vie microbienne est peut-être banale, mais une planète stable assez longtemps pour des animaux complexes serait exceptionnelle.', 'Il a fallu réunir un gros satellite, une tectonique des plaques, une étoile calme et environ quatre milliards d’années.', 'Nous ne connaissons qu’un seul exemple de vie : impossible de dire quelles conditions sont vraiment indispensables.', 'rare'],
    ['Le Grand Filtre', 'Entre la matière inerte et une civilisation qui voyage parmi les étoiles, une étape au moins serait presque infranchissable.', 'Le silence du ciel, justement. La question est de savoir si le filtre est derrière nous ou devant nous.', 'Le filtre reste une déduction : aucune étape précise n’a été identifiée comme telle.', 'filtre'],
    ['Les premiers arrivés', 'L’Univers est encore jeune à l’échelle de son avenir. Nous serions simplement parmi les premiers.', 'Les petites étoiles brilleront encore des milliers de milliards d’années : l’essentiel des chances de vie est à venir.', 'La Voie lactée comptait déjà des planètes rocheuses des milliards d’années avant la Terre.'],
  ]],
  ['Elles existent, mais hors de portée', [
    ['Trop loin, tout simplement', 'Les distances rendent le voyage ruineux et la conversation interminable, même entre voisins.', 'Voyager 1 a mis 49 ans à parcourir un seul jour-lumière.', 'La lenteur ne suffit pas : à 1 % de la vitesse de la lumière, traverser la galaxie prend dix millions d’années, peu face à son âge.', 'lointain'],
    ['Elles ne durent pas', 'Les civilisations techniques s’éteindraient vite, par la guerre, l’épuisement ou l’accident. Elles se manquent dans le temps.', 'Nous avons inventé la radio et l’arme nucléaire à moins d’un siècle d’intervalle.', 'Il faudrait que toutes disparaissent, sans exception, avant d’essaimer.', 'ephemere'],
    ['Des vagues d’expansion', 'La galaxie serait colonisée par poussées, au gré du mouvement des étoiles, et nous vivrions dans un creux.', 'Des simulations de 2019 montrent qu’une galaxie habitée peut laisser des mondes comme le nôtre sans visite.', 'Cela explique l’absence de visiteurs, moins bien l’absence de signaux.'],
    ['Des océans sous la glace', 'La plupart des êtres vivants habiteraient des océans enfouis, sans jamais voir le ciel ni songer à émettre.', 'Europe et Encelade abritent de tels océans, dans notre propre Système solaire.', 'Aucune trace de vie n’y a encore été trouvée.'],
  ]],
  ['Elles se taisent', [
    ['Le zoo', 'Elles nous connaissent et nous observent, mais ont choisi de ne pas intervenir.', 'C’est ce que nous faisons avec certaines réserves naturelles et certains peuples isolés.', 'Il suffirait d’une seule civilisation dissidente pour rompre le silence. L’idée est presque impossible à tester.'],
    ['La forêt sombre', 'Se signaler serait dangereux. Les civilisations prudentes se cachent, les autres ont disparu.', 'Personne ne peut connaître les intentions d’un inconnu à des années-lumière.', 'La vie modifie l’atmosphère terrestre depuis des milliards d’années : pour un bon télescope, nous ne sommes déjà plus cachés.'],
    ['L’estivation', 'Elles dormiraient en attendant que l’Univers refroidisse, car calculer coûterait alors bien moins d’énergie.', 'L’argument s’appuie sur la physique du calcul, publié en 2017.', 'Il suppose des êtres patients sur des durées inimaginables, et son calcul thermodynamique est contesté.'],
  ]],
  ['Nous cherchons mal', [
    ['Nous venons de commencer', 'Nous n’avons presque rien écouté. Conclure au silence serait comme déclarer l’océan vide après en avoir examiné une piscine.', 'C’est l’ordre de grandeur calculé en 2018 pour l’ensemble des recherches radio.', 'Une civilisation vraiment envahissante aurait laissé des traces visibles sans effort.', 'drake'],
    ['Nous ne reconnaîtrions pas le signal', 'Elles communiqueraient par des moyens que nous n’imaginons pas, ou que nous prenons pour des phénomènes naturels.', 'Nos propres techniques ont changé du tout au tout en un siècle.', 'Les lois de la physique sont les mêmes partout : toute activité intense rejette de la chaleur, donc de l’infrarouge.'],
  ]],
];

// Identifiants, dans l'ordre d'affichage. Ils relient les hypothèses au questionnaire.
const IDS = ['rare', 'filtre', 'premiers', 'loin', 'breves', 'vagues', 'oceans', 'zoo', 'foret', 'estivation', 'debut', 'signal'];
export const HYPOTHESES = Object.fromEntries(FAMILLES.flatMap(([, l]) => l).map(([nom, idee, pour, contre, scenario], i) => [IDS[i], { nom, idee, pour, contre, scenario }]));

const hote = document.getElementById('liste-hypotheses');
let rang = 0;
hote.innerHTML = FAMILLES.map(([f, l]) => `<section class="famille"><h3>${f}</h3><div>${l.map(([n, idee, pour, contre, s]) => `
<details id="h-${IDS[rang++]}"><summary>${n}</summary><p>${idee}</p>
<dl><div><dt>Ce qui la soutient</dt><dd>${pour}</dd></div><div><dt>Ce qui la fragilise</dt><dd>${contre}</dd></div></dl>
${s ? `<button type="button" data-scenario="${s}">Essayer ce scénario dans le simulateur</button>` : ''}</details>`).join('')}</div></section>`).join('');
for (const f of hote.querySelectorAll('.famille')) f.querySelector('details').open = true;
hote.addEventListener('click', e => {
  const s = e.target.dataset?.scenario; if (!s) return;
  scenario(s); document.getElementById('galaxie-titre').scrollIntoView({ behavior: calme() ? 'auto' : 'smooth' });
});

export function ouvrir(id) {
  const d = document.getElementById('h-' + id); d.open = true;
  d.scrollIntoView({ behavior: calme() ? 'auto' : 'smooth', block: 'start' }); d.querySelector('summary').focus({ preventScroll: true });
}
