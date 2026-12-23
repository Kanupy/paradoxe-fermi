import { EXOPLANETES, HABITABLES, ENTONNOIR, DESTINATIONS, V_VOYAGER, C, distanceVoyager, SOURCES } from './donnees.js';
import { nombre, duree, gauss, grand } from './outils.js';

const el = id => document.getElementById(id);
const g10 = Math.log10;

/* Voyager 1, en direct */
const voyager = () => { const d = distanceVoyager(); el('voy-km').textContent = nombre(Math.round(d / 1000)); el('voy-lum').textContent = nombre(d / C / 3600, 2) + '\u00a0h'; };
voyager(); setInterval(() => { if (!document.hidden) voyager(); }, 1000);

el('kpi-exo').textContent = nombre(EXOPLANETES.total); el('kpi-exo-date').textContent = `au ${EXOPLANETES.date}`;
el('kpi-hab').textContent = nombre(HABITABLES.total); el('kpi-hab-date').textContent = `dont ${HABITABLES.prudent} selon des critères prudents, catalogue de ${HABITABLES.date}`;

const tableau = (tetes, lignes) => `<details class="donnees"><summary>Voir les données</summary><table><thead><tr>${tetes.map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${lignes.map(l => `<tr>${l.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></details>`;
const poser = (id, html) => el(id).insertAdjacentHTML('beforeend', html);

/* De l'estimé à l'observé : échelle logarithmique, 1 à 10^12 */
const px = v => g10(v) / 12 * 100;
poser('g-entonnoir', `<div class="points">${ENTONNOIR.map(e => `
<div class="ligne ${e.etat === 'Observé' ? 'observe' : ''}" tabindex="0" data-bulle="${e.nom} : ${e.texte} (${e.etat.toLowerCase()})"><span class="nom">${e.nom}</span><span class="val">${e.texte}</span>
<span class="axe">${e.min ? (e.max ? `<b style="left:${px(e.min)}%;width:${px(e.max) - px(e.min)}%"></b>` : `<i style="left:${px(e.min)}%"></i>`) : ''}</span></div>`).join('')}
<div class="grad">${[0, 3, 6, 9, 12].map(p => `<span style="left:${p / 12 * 100}%">${['1', 'mille', 'million', 'milliard', ''][p / 3]}</span>`).join('')}</div></div>
<p class="legende"><span><i class="plein"></i>Observé</span><span><i class="creux"></i>Estimé</span></p>`
  + tableau(['Étape', 'Nombre', 'Statut'], ENTONNOIR.map(e => [e.nom, e.texte, e.etat])));

/* Temps de trajet : lumière et Voyager 1 */
const a = g10(1), b = g10(1e19), pt = s => (g10(s) - a) / (b - a) * 100;
const reperes = [[1, '1 s'], [3600, '1 h'], [3.156e7, '1 an'], [3.156e13, '1 million d’années']];
poser('g-trajets', `<p class="legende"><span><i class="plein"></i>À la vitesse de la lumière</span><span><i class="rouge"></i>À la vitesse de Voyager 1</span></p>
<div class="points">${DESTINATIONS.map(([n, d]) => { const l = d / C, v = d / V_VOYAGER; return `
<div class="ligne observe" tabindex="0" data-bulle="${n} : ${duree(l)} pour la lumière, ${duree(v)} pour Voyager 1"><span class="nom">${n}</span><span class="val">${duree(l)}</span>
<span class="axe"><i style="left:${pt(l)}%"></i><i class="rouge" style="left:${pt(v)}%"></i></span></div>`; }).join('')}
<div class="grad">${reperes.map(([s, t]) => `<span style="left:${pt(s)}%">${t}</span>`).join('')}</div></div>`
  + tableau(['Destination', 'Lumière', 'Voyager 1'], DESTINATIONS.map(([n, d]) => [n, duree(d / C), duree(d / V_VOYAGER)])));

/* Méthodes de détection */
const max = EXOPLANETES.methodes[0][1];
poser('g-methodes', `<div class="barres">${EXOPLANETES.methodes.map(([n, v]) => `
<div tabindex="0" data-bulle="${n} : ${nombre(v)} planètes, ${nombre(v / EXOPLANETES.total * 100, 1)} %"><span>${n}</span><span class="val">${nombre(v)}</span><b style="width:${v / max * 100}%"></b></div>`).join('')}</div>`
  + tableau(['Méthode', 'Planètes', 'Part'], EXOPLANETES.methodes.map(([n, v]) => [n, nombre(v), nombre(v / EXOPLANETES.total * 100, 1) + '\u00a0%'])));

/* Tirages au sort d'après Sandberg, Drexler et Ord (2018) */
const log = (lo, hi) => lo + Math.random() * (hi - lo);
export function tirer(n) {
  let univers = 0, galaxie = 0; const cases = new Array(25).fill(0);
  for (let i = 0; i < n; i++) {
    const taux = 50 * gauss(Math.random), fl = taux > 1 ? 0 : taux < -8 ? taux : g10(-Math.expm1(-(10 ** taux)));
    const N = log(0, 2) + log(-1, 0) + log(-1, 0) + fl + log(-3, 0) + log(-2, 0) + log(2, 10);
    if (N < -10) univers++; else if (N < 0) galaxie++;
    cases[Math.max(0, Math.min(24, Math.floor((N + 38) / 2)))]++;
  }
  return { univers: univers / n, galaxie: galaxie / n, autres: 1 - (univers + galaxie) / n, cases: cases.map(c => c / n) };
}
const pc = v => nombre(v * 100, 0) + '\u00a0%';
function tirage() {
  const t = tirer(100000), m = Math.max(...t.cases);
  el('part-univers').textContent = pc(t.univers); el('part-galaxie').textContent = pc(t.galaxie); el('part-autres').textContent = pc(t.autres);
  el('histo').innerHTML = t.cases.map((c, i) => {
    const lo = -38 + 2 * i, z = lo < -10 ? 'univers' : lo < 0 ? 'galaxie' : 'autres';
    const nom = i ? `entre 10^${lo} et 10^${lo + 2}` : 'moins de 10^−36';
    return `<div class="${z}" tabindex="-1" data-bulle="Civilisations par galaxie, ${nom.replaceAll('-', '−')} : ${nombre(c * 100, 1)} % des tirages"><b style="height:${c / m * 100}%"></b></div>`;
  }).join('');
}
el('relancer').addEventListener('click', tirage); tirage();

/* Bulle d'information, au survol, au toucher et au clavier */
const bulle = el('bulle');
const montrer = c => { bulle.textContent = c.dataset.bulle; bulle.hidden = false; const q = c.getBoundingClientRect(), l = bulle.offsetWidth; bulle.style.left = Math.max(8, Math.min(innerWidth - l - 8, q.left + q.width / 2 - l / 2)) + 'px'; bulle.style.top = Math.max(8, q.top - bulle.offsetHeight - 8) + 'px'; };
const zone = el('tableau');
for (const ev of ['pointerover', 'focusin']) zone.addEventListener(ev, e => { const c = e.target.closest?.('[data-bulle]'); if (c) montrer(c); else bulle.hidden = true; });
for (const ev of ['pointerleave', 'focusout']) zone.addEventListener(ev, () => bulle.hidden = true);
addEventListener('scroll', () => bulle.hidden = true, { passive: true });

el('liste-sources').innerHTML = Object.values(SOURCES).map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('');
