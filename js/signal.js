import { ETOILES_SIGNAL } from './donnees.js';
import { toile, couleur, calme, grand, nombre } from './outils.js';

// Un échange de messages avec une étoile : chaque trajet dure autant d'années que la distance en années-lumière.
const VIE = 80;
const el = id => document.getElementById(id);
const cv = el('echange'), pilules = el('etoiles'), envoyer = el('envoyer');
const annee = () => { const d = new Date(); return d.getFullYear() + (d - new Date(d.getFullYear(), 0, 1)) / 3.15576e10; };

let etoile = ETOILES_SIGNAL[2], avance = 0, anime = 0;       // avance : 0 = signal reçu, 1 = notre message arrivé, 2 = réponse reçue

const ans = a => grand(a) + '\u00a0' + (a >= 999500 ? 'd’années' : 'ans');
// Une date tant que l'année a un sens, une durée au-delà.
const quand = t => etoile.d < 1000 ? String(Math.floor(annee() + t)) : (t < 0 ? '−' : '+') + ans(Math.abs(t));

pilules.innerHTML = ETOILES_SIGNAL.map((e, i) => `<button type="button" data-i="${i}">${e.nom}</button>`).join('');

function dessiner() {
  const { g, w, h } = toile(cv), petit = w < 600, d = etoile.d, m = 10, L = w - 2 * m;
  const X = t => m + L * (t + d) / (3 * d), haut = 66, bas = h - 104, vieY = h - 22;
  const nous = couleur('--signal'), police = (p, t) => g.font = `${p} ${t}px Archivo, sans-serif`;
  const texte = (t, x, y) => { g.lineWidth = 5; g.strokeStyle = '#1c26a8'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillText(t, x, y); };
  g.textBaseline = 'middle';

  // Les deux mondes
  g.fillStyle = '#ffffff80'; g.fillRect(m, haut, L, 1); g.fillRect(m, bas, L, 1);
  police(500, petit ? 13 : 15); g.fillStyle = '#d9dcff';
  g.textAlign = 'right'; g.fillText(petit && etoile.court || etoile.nom, w - m, haut + 18);
  g.textAlign = 'left'; g.fillText('La Terre', m, bas - 18);

  // Trajets : le leur en blanc, le nôtre en orange
  const trajet = (t0, y0, t1, y1, k, c) => {
    g.strokeStyle = '#ffffff59'; g.lineWidth = 1.5; g.setLineDash([3, 6]); g.beginPath(); g.moveTo(X(t0), y0); g.lineTo(X(t1), y1); g.stroke(); g.setLineDash([]);
    if (k <= 0) return;
    const x = X(t0 + (t1 - t0) * k), y = y0 + (y1 - y0) * k;
    g.strokeStyle = g.fillStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(X(t0), y0); g.lineTo(x, y); g.stroke();
    if (k < 1) {
      g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
      police(700, petit ? 15 : 17); g.textAlign = 'right'; g.fillStyle = '#fff'; texte(quand(t0 + (t1 - t0) * k), x - 14, y);
    }
  };
  trajet(-d, haut, 0, bas, 1, '#fff');
  trajet(0, bas, d, haut, Math.min(1, avance), nous);
  trajet(d, haut, 2 * d, bas, avance - 1, '#fff');

  // Étapes
  const point = (t, y, c) => { g.fillStyle = '#1c26a8'; g.beginPath(); g.arc(X(t), y, 9, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(X(t), y, 6, 0, 7); g.fill(); };
  const etape = (t, y, nom, date, sens, cote, mini = 0) => {
    const f1 = () => police(500, petit ? 13 : 15), f2 = () => police(700, petit ? 15 : 19);
    f1(); let l = g.measureText(nom).width; f2(); l = Math.max(l, g.measureText(date).width);
    const x = Math.max(mini, Math.min(w - m - l, cote ? X(t) - l / 2 : X(t))); g.textAlign = 'left';
    f1(); g.fillStyle = '#d9dcff'; g.fillText(nom, x, sens < 0 ? y - 44 : y + 22);
    f2(); g.fillStyle = '#fff'; g.fillText(date, x, sens < 0 ? y - 23 : y + 43);
    return x + l;
  };
  const fin = etape(-d, haut, 'Leur signal part', quand(-d), -1, false); point(-d, haut, '#fff');
  etape(0, bas, 'Nous le captons', 'Aujourd’hui', 1, true); point(0, bas, nous);
  if (avance >= 1) { etape(d, haut, 'Notre réponse arrive', quand(d), -1, true, fin + 12); point(d, haut, nous); }
  if (avance >= 2) { etape(2 * d, bas, 'La leur nous parvient', quand(2 * d), 1, true); point(2 * d, bas, '#fff'); }

  // Une vie humaine, à la même échelle
  const lv = VIE / (3 * d) * L; police(500, petit ? 13 : 15); g.fillStyle = '#d9dcff'; g.textAlign = 'right';
  g.fillText('Une vie, 80 ans', X(0) - 10, vieY);
  g.fillStyle = nous; g.fillRect(X(0), vieY - 6, Math.max(1.5, Math.min(lv, w - X(0))), 12);
  if (lv < 3) { g.fillStyle = '#d9dcff'; g.textAlign = 'left'; g.fillText('trop courte pour se voir ici', X(0) + 10, vieY); }
}

function lire() {
  const recu = avance >= 2, d = etoile.d;
  el('s-titre').textContent = recu ? etoile.titre : avance > 0 ? 'Notre message est en route' : d < 1000 ? `Ce signal est parti en ${quand(-d)}` : `Ce signal est parti il y a ${ans(d)}`;
  el('s-texte').textContent = recu ? `Entre notre question et leur réponse, il s’écoule ${ans(2 * d)}. ${etoile.reponse}` : avance > 0 ? 'Rien ne va plus vite que la lumière, pas même un simple bonjour.' : etoile.depart;
  envoyer.textContent = recu ? 'Revoir l’échange' : 'Envoyer notre réponse';
}

pilules.addEventListener('click', e => {
  const i = e.target.dataset?.i; if (i === undefined) return;
  cancelAnimationFrame(anime); etoile = ETOILES_SIGNAL[i]; avance = 0; choisir();
});
envoyer.addEventListener('click', () => {
  cancelAnimationFrame(anime);
  if (calme()) { avance = 2; lire(); dessiner(); return; }
  let t0 = null; avance = 0.001; lire();
  const pas = t => { t0 ??= t; avance = Math.min(2, Math.max(0.001, (t - t0) / 1900)); dessiner(); if (avance < 2) anime = requestAnimationFrame(pas); else lire(); };
  anime = requestAnimationFrame(pas);
});
function choisir() {
  for (const b of pilules.children) b.setAttribute('aria-pressed', ETOILES_SIGNAL[b.dataset.i] === etoile);
  el('s-distance').textContent = `${etoile.lieu}, à ${nombre(etoile.d >= 1e6 ? etoile.d / 1e6 : etoile.d, 2)}${etoile.d >= 1e6 ? '\u00a0millions d’' : '\u00a0'}années-lumière.`;
  lire(); dessiner();
}
new ResizeObserver(dessiner).observe(cv);
document.fonts?.ready.then(dessiner);
choisir();
