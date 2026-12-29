import { AL, UA, C } from './donnees.js';
import { COTES, GRATICULE } from './terre.js';
import { galaxie, SOLEIL } from './galaxie.js';
import { distance, duree, lisse, hasard, gauss, toile, couleur, calme } from './outils.js';

// Largeur du champ, en puissance de dix de mètres, pour chaque étape du voyage.
const CRANS = [7.35, 9.1, 11.62, 13.1, 13.92, 15.4, 17.24, 18.5, 21.15, 22.7, 25, 27.08];

const section = document.getElementById('voyage'), cv = document.getElementById('ciel');
const etapes = [...section.querySelectorAll('.etape')], regle = section.querySelector('.regle');
const largeur = document.getElementById('largeur'), traversee = document.getElementById('traversee');

/* ---------- Objets du ciel, positions en mètres depuis la Terre ---------- */
const soleil = { x: -0.82 * UA, y: 0.572 * UA };
const RG = 50000 * AL;
const centreG = { x: -SOLEIL.x * RG, y: -SOLEIL.y * RG };
const m31 = { x: centreG.x + 2.0e22, y: centreG.y - 1.25e22 };
const m33 = { x: centreG.x + 2.32e22, y: centreG.y + 0.35e22 };
const groupe = { x: (centreG.x + m31.x) / 2, y: (centreG.y + m31.y) / 2 };

const planetes = [[0.387, 1.2], [0.723, 4], [1, Math.atan2(-soleil.y, -soleil.x)], [1.524, 2.4], [5.203, 0.5], [9.54, 3.6], [19.19, 5.3], [30.07, 2]];
const voyager = { x: soleil.x + C * 86400 * Math.cos(-0.75), y: soleil.y + C * 86400 * Math.sin(-0.75) };
// Étoiles les plus proches : ascension droite (h), déclinaison (°), distance (années-lumière). Mises à plat : direction et distance réelles.
const proches = [['Alpha et Proxima du Centaure', 14.5, -62, 4.24], ['Étoile de Barnard', 17.96, 4.7, 5.96], ['Wolf 359', 10.94, 7, 7.86], ['Lalande 21185', 11.06, 36, 8.3], ['Sirius', 6.75, -16.7, 8.6], ['', 1.65, -18, 8.7], ['', 18.83, -23.8, 9.7], ['', 23.7, 44, 10.3], ['Epsilon Eridani', 3.55, -9.5, 10.5], ['', 23.1, -35.9, 10.7], ['', 11.8, 0.8, 11], ['Procyon', 7.65, 5.2, 11.4], ['', 21.1, 38.7, 11.4], ['Tau Ceti', 1.73, -15.9, 11.9]]
  .map(([nom, h, d, r]) => { const a = -h * Math.PI / 12, k = r * AL; return { nom, x: k * Math.cos(a), y: k * Math.sin(a) }; });

const G = galaxie(9000), G2 = galaxie(5000, 21), G3 = galaxie(900, 5);
const r = hasard(3);
const semis = Array.from({ length: 170 }, () => [r(), r(), r() < 0.08 ? 2.2 : r() < 0.3 ? 1.5 : 0.9]);

// Trame cosmique : points gardés près des frontières de cellules, vides au milieu.
function trame(nCell, nPts, periodique, seuil) {
  const c = Array.from({ length: nCell }, () => [r(), r()]), out = [];
  while (out.length < nPts) {
    const x = r(), y = r(); let a = 9, b = 9;
    if (!periodique && Math.hypot(x - 0.5, y - 0.5) > 0.5) continue;
    for (const [cx, cy] of c) {
      let dx = Math.abs(x - cx), dy = Math.abs(y - cy);
      if (periodique) { dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); }
      const d = Math.hypot(dx, dy);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    if (r() < Math.exp(-(b - a) / seuil) + 0.015) out.push([x, y, r() < 0.07 ? 2 : r() < 0.35 ? 1.3 : 0.8]);
  }
  return out;
}
const fils = trame(190, 9000, true, 0.0075), fond = trame(170, 8000, false, 0.012);

const cotes = new Path2D(COTES), graticule = new Path2D(GRATICULE);

/* ---------- Éclair : un front de lumière parti de la Terre, à la vitesse et à l'échelle réelles ---------- */
let parti = 0, kVu = 0, suivi = 0;                       // heure du départ (ms), pixels par mètre du dernier dessin
const ecoule = () => (Date.now() - parti) / 1000;        // en secondes
const CIBLES = { Lune: 3.844e8 / C, Soleil: UA / C };
const blocs = Object.keys(CIBLES).map(nom => [nom, section.querySelector(`[data-nom="${nom}"] .eclair`)]);
function compteur(t) {
  t = Math.floor(t); const d = n => String(n).padStart(2, '0'), m = Math.floor(t / 60);
  return m ? `${m}\u00a0min\u00a0${d(t % 60)}\u00a0s` : `${t}\u00a0s`;
}
function lireEclair() {
  const t = ecoule();
  for (const [nom, b] of blocs) {
    const reste = CIBLES[nom] - t;
    b.lastChild.textContent = {
      Lune: reste > 0 ? 'En route vers la Lune' : 'Arrivé en 1,3\u00a0s. Reculez : il file vers le Soleil.',
      Soleil: reste > 0 ? `Il touchera le Soleil dans ${compteur(reste)}` : 'Il a dépassé le Soleil après 8\u00a0min\u00a020\u00a0s',
    }[nom];
  }
}
// Redessine aussi souvent que le front avance à l'écran : à chaque image près de la Lune, quatre fois par seconde près du Soleil.
function suivre() {
  const q = section.getBoundingClientRect(), visible = q.bottom > 0 && !document.hidden, v = kVu * C;
  if (visible) { lireEclair(); if (!boucle && v > 0.02 && ecoule() * v < cv.clientWidth + cv.clientHeight) dessiner(vue); }
  suivi = visible && v > 20 && ecoule() * v < cv.clientWidth + cv.clientHeight ? requestAnimationFrame(suivre) : setTimeout(suivre, 250);
}
for (const [, b] of blocs) b.firstChild.addEventListener('click', () => {
  cancelAnimationFrame(suivi); clearTimeout(suivi); parti = Date.now();
  for (const [, x] of blocs) x.firstChild.textContent = 'Relancer';
  suivre();
});

/* ---------- Dessin ---------- */
let teintes;
const lireTeintes = () => teintes = { encre: couleur('--encre'), note: couleur('--note'), nous: couleur('--nous'), fond: couleur('--fond') };

function centre(s) {
  let c = { x: 0, y: 0 };
  const vers = (p, a, b) => { const k = lisse(s, a, b); c = { x: c.x + (p.x - c.x) * k, y: c.y + (p.y - c.y) * k }; };
  vers(soleil, 11.12, 11.6);
  vers(centreG, 20.35, 20.95);
  vers(groupe, 22.2, 22.7);
  vers({ x: 0, y: 0 }, 23.4, 24.2);
  return c;
}

function dessiner(s) {
  const { g, w, h } = toile(cv);
  const etroit = w < 800, D = etroit ? Math.min(w * 0.94, h * 0.47) : Math.min(w * 0.6, h * 0.92);
  const ox = etroit ? w / 2 : w * 0.64, oy = etroit ? h * 0.345 : h * 0.5;
  const W = 10 ** s, k = D / W, c = centre(s);
  const X = x => ox + (x - c.x) * k, Y = y => oy + (y - c.y) * k;
  const { encre, note, nous, fond: papier } = teintes;
  g.lineJoin = 'round';

  const point = (x, y, t) => { if (x > -4 && x < w + 4 && y > -4 && y < h + 4) g.fillRect(x - t / 2, y - t / 2, t, t); };
  const disque = (x, y, t) => { g.beginPath(); g.arc(x, y, t, 0, 7); g.fill(); };
  const cercle = (x, y, t) => { if (t < 1e5) { g.beginPath(); g.arc(x, y, t, 0, 7); g.stroke(); } };
  const nuage = (pts, cx, cy, R, ap = 1, rot = 0) => {
    const co = Math.cos(rot), si = Math.sin(rot);
    // Moins de points quand le nuage est petit à l'écran : même aspect, dessin bien plus rapide.
    const n = Math.min(pts.length, 3 * Math.ceil(Math.max(200, (R * k) ** 2 * 0.33)));
    for (let i = 0; i < n; i += 3) { const a = pts[i] * R, b = pts[i + 1] * R * ap; point(X(cx + a * co - b * si), Y(cy + a * si + b * co), pts[i + 2]); }
  };
  const alpha = (a, b, cc, d) => lisse(s, a, b) * (1 - lisse(s, cc, d));
  const legende = (x, y, txt, dx, dy, al, teinte = note) => {
    if (al < 0.02) return;
    g.globalAlpha = al; g.strokeStyle = g.fillStyle = teinte; g.lineWidth = 1.25;
    g.font = `600 ${etroit ? 13 : 15}px Archivo, sans-serif`; g.textBaseline = 'middle';
    const l = g.measureText(txt).width, ex = Math.max(dx < 0 ? l + 14 : 8, Math.min(w - (etroit ? 52 : 90) - (dx < 0 ? 0 : l), x + dx)), ey = Math.max(etroit ? 114 : 76, y + dy);
    g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
    g.textAlign = dx < 0 ? 'right' : 'left';
    const tx = ex + (dx < 0 ? -6 : 6);
    g.lineWidth = 4; g.strokeStyle = papier; g.strokeText(txt, tx, ey); g.fillText(txt, tx, ey);
    g.globalAlpha = 1;
  };

  // Étoiles de voisinage simulées : couches répétées qui se relaient pendant le recul.
  const voisin = alpha(17.35, 17.9, 20.1, 20.8);
  if (voisin > 0) {
    g.fillStyle = encre;
    for (let n = 0; n < 11; n++) {
      const S = 1.4e17 * 2.4 ** n, u = Math.log2(W / S) / 1.263, a = 1 - Math.abs(u);
      if (a <= 0) continue;
      g.globalAlpha = voisin * Math.min(1, a * 1.5);
      const px = S * k, x0 = X(0) % px, y0 = Y(0) % px;
      for (const [a1, b1, t] of semis) for (let x = x0 - px + ((a1 + n * 0.37) % 1) * px; x < w; x += px) for (let y = y0 - px + ((b1 + n * 0.61) % 1) * px; y < h; y += px) point(x, y, t);
    }
    g.globalAlpha = 1;
  }

  // Terre et Lune
  const rt = 6.371e6 * k;
  if (rt > 1.2) {
    g.save(); g.translate(X(0), Y(0)); g.scale(rt / 500, rt / 500);
    g.fillStyle = papier; g.beginPath(); g.arc(0, 0, 500, 0, 7); g.fill();
    g.strokeStyle = encre; g.lineWidth = 1.1 * 500 / Math.max(rt, 60);
    g.globalAlpha = 0.28; if (rt > 25) g.stroke(graticule);
    g.globalAlpha = 1; g.fillStyle = encre; g.fill(cotes, 'evenodd');
    g.beginPath(); g.arc(0, 0, 500, 0, 7); g.stroke(); g.restore();
    legende(X(0) + rt * 0.71, Y(0) - rt * 0.71, 'Terre', 34, -24, alpha(8.2, 8.7, 9.7, 10));
  }
  const aLune = alpha(7.9, 8.6, 10.4, 10.9);
  if (aLune > 0) {
    g.globalAlpha = aLune; g.strokeStyle = note; g.lineWidth = 1; cercle(X(0), Y(0), 3.844e8 * k);
    const lx = X(3.844e8 * 0.8), ly = Y(3.844e8 * 0.6);
    g.fillStyle = encre; disque(lx, ly, Math.max(1.6, 1.737e6 * k)); g.globalAlpha = 1;
    legende(lx, ly, 'Lune', -26, 26, alpha(8.5, 8.9, 9.8, 10.1));
  }

  // Éclair en route
  kVu = k;
  if (parti) {
    const t = ecoule(), R = t * C * k, loin = Math.hypot(w, h);
    if (R > 2 && R < loin) {
      g.fillStyle = g.strokeStyle = nous; g.lineWidth = 2.5;
      g.globalAlpha = 0.16 * (1 - lisse(R, D * 0.5, loin)); disque(X(0), Y(0), R); g.globalAlpha = 1; cercle(X(0), Y(0), R);
    }
    const choc = (t - CIBLES.Lune) / 1.2;                // la Lune s'allume quand le front la touche
    if (choc > 0 && choc < 1 && aLune > 0) { g.globalAlpha = aLune * (1 - choc); g.strokeStyle = nous; g.lineWidth = 3; cercle(X(3.844e8 * 0.8), Y(3.844e8 * 0.6), 4 + 22 * choc); g.globalAlpha = 1; }
  }

  // Soleil et planètes
  const aOrb = alpha(10.6, 11.4, 14.7, 15.2);
  if (aOrb > 0) {
    planetes.forEach(([a, t], i) => {
      const R = a * UA * k; if (R < 2.5) return;
      g.globalAlpha = aOrb * 0.55 * lisse(R, 2.5, 12); g.strokeStyle = encre; g.lineWidth = 1; cercle(X(soleil.x), Y(soleil.y), R);
      if (i !== 2) { g.globalAlpha = aOrb * lisse(R, 3, 14); g.fillStyle = encre; disque(X(soleil.x) + R * Math.cos(t), Y(soleil.y) + R * Math.sin(t), i > 3 ? 3 : 2); }
    });
    g.globalAlpha = 1;
    const nx = planetes[7], jx = planetes[4];
    legende(X(soleil.x) + nx[0] * UA * k * Math.cos(nx[1]), Y(soleil.y) + nx[0] * UA * k * Math.sin(nx[1]), 'Neptune', -18, 26, alpha(12.8, 13, 13.4, 13.6));
    legende(X(soleil.x) + jx[0] * UA * k * Math.cos(jx[1]), Y(soleil.y) + jx[0] * UA * k * Math.sin(jx[1]), 'Jupiter', 26, 22, alpha(12.5, 12.8, 13.2, 13.4));
  }
  const aSol = alpha(9.8, 10.4, 17.7, 18.2);
  if (aSol > 0) {
    g.globalAlpha = aSol; g.fillStyle = encre; disque(X(soleil.x), Y(soleil.y), Math.max(4.5, 6.96e8 * k)); g.globalAlpha = 1;
    legende(X(soleil.x), Y(soleil.y), 'Soleil', -34, -30, alpha(11.2, 11.5, 17.3, 17.7));
  }
  // Nous : la Terre, trop petite pour être dessinée à l'échelle, reste repérée par un point rouge jusqu'au bout du voyage.
  const aTer = lisse(s, 9.7, 10.1);
  if (aTer > 0) {
    g.globalAlpha = aTer; g.fillStyle = nous; disque(X(0), Y(0), 4.5); g.globalAlpha = 1;
    legende(X(0), Y(0), 'Terre', etroit ? 2 : 26, etroit ? -38 : -26, alpha(10.1, 10.5, 12.2, 12.5), nous);
  }
  const signe = (dx, dy, al) => legende(X(0), Y(0), 'Nous', dx, dy, al, nous);
  signe(-30, 34, alpha(12.6, 12.9, 16.3, 16.6));
  signe(etroit ? 24 : 40, 34, lisse(s, 16.7, 17));
  const aVoy = alpha(13.45, 13.75, 14.6, 15);
  if (aVoy > 0) {
    g.globalAlpha = aVoy; g.strokeStyle = nous; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(soleil.x), Y(soleil.y)); g.lineTo(X(voyager.x), Y(voyager.y)); g.stroke();
    g.fillStyle = nous; disque(X(voyager.x), Y(voyager.y), 3.5);
    legende(X(voyager.x), Y(voyager.y), 'Voyager 1', -24, -24, aVoy, nous);
  }

  // Étoiles proches réelles
  const aPro = alpha(16.2, 16.8, 18, 18.4);
  if (aPro > 0) {
    proches.forEach((e, i) => {
      g.globalAlpha = aPro; g.fillStyle = encre; disque(X(e.x), Y(e.y), e.nom === 'Sirius' ? 5 : i ? 2.6 : 4);
    });
    g.globalAlpha = 1;
    const al = alpha(16.8, 17.1, 17.5, 17.75);
    for (const [i, dx, dy] of etroit ? [[0, 14, 26], [1, 14, 14]] : [[0, 22, 34], [1, 20, 26], [4, 22, -22], [12, 18, -16], [13, 18, 20]]) {
      const e = proches[i]; if (e.nom) legende(X(e.x), Y(e.y), i || !etroit ? e.nom : 'Proxima du Centaure', dx, dy, al);
    }
  }

  // Voie lactée, puis Groupe local
  const aGal = alpha(20.1, 20.9, 23.2, 23.7);
  if (aGal > 0) {
    g.globalAlpha = aGal; g.fillStyle = encre; nuage(G, centreG.x, centreG.y, RG);
    if (s > 21.6) {
      nuage(G2, m31.x, m31.y, 76000 * AL, 0.32, 0.65); nuage(G3, m33.x, m33.y, 30000 * AL, 0.6, 1);
      nuage(G3, centreG.x - 0.5e21, centreG.y + 1.45e21, 7000 * AL, 0.7); nuage(G3, centreG.x + 0.1e21, centreG.y + 1.9e21, 3500 * AL);
    }
    g.globalAlpha = 1;
    legende(X(centreG.x), Y(centreG.y), 'Centre galactique', -60, -D * 0.3, alpha(20.95, 21.1, 21.4, 21.6));
    legende(X(centreG.x - RG * 0.5), Y(centreG.y + RG * 0.3), 'Voie lactée', etroit ? 10 : -20, 60, alpha(22.3, 22.6, 23, 23.3));
    legende(X(m31.x), Y(m31.y), 'Andromède', -40, -44, alpha(22.3, 22.6, 23, 23.3));
  }

  // Trame des galaxies
  const aFil = alpha(23.5, 24.2, 25.7, 26.2);
  if (aFil > 0) {
    g.globalAlpha = aFil; g.fillStyle = encre;
    const px = 1.2e25 * k, n = Math.min(fils.length, px * px / 45), x0 = X(0) % px, y0 = Y(0) % px;
    for (let i = 0; i < n; i++) { const [a, b, t] = fils[i]; for (let x = x0 - px + a * px; x < w; x += px) for (let y = y0 - px + b * px; y < h; y += px) point(x, y, t); }
    g.globalAlpha = 1;
    const al = alpha(24.4, 24.8, 25.3, 25.6), R = 260e6 * AL * k;
    if (al > 0) { g.globalAlpha = al; g.strokeStyle = note; g.lineWidth = 1.5; g.beginPath(); g.ellipse(X(0) + R * 0.25, Y(0) - R * 0.12, R, R * 0.72, -0.4, 0, 7); g.stroke(); legende(X(0) + R * 0.9, Y(0) - R * 0.95, 'Laniakea', 14, -26, al); }
  }
  const aFond = lisse(s, 25.6, 26.4);
  if (aFond > 0) {
    const R = 46.5e9 * AL * k; g.globalAlpha = aFond; g.fillStyle = encre;
    for (let i = Math.min(fond.length, Math.ceil(Math.max(400, (R) ** 2 * 0.25))) - 1; i >= 0; i--) { const [a, b, t] = fond[i]; point(X(0) + (a - 0.5) * 2 * R, Y(0) + (b - 0.5) * 2 * R, t); }
    g.strokeStyle = note; g.lineWidth = 1.5; cercle(X(0), Y(0), R); g.globalAlpha = 1;
  }

  // La bulle de nos émissions radio, autour du point rouge.
  const aBul = lisse(s, 17.7, 18.2);
  if (aBul > 0) {
    const R = 100 * AL * k; g.fillStyle = g.strokeStyle = nous;
    if (R > 5) { g.globalAlpha = aBul * 0.14; disque(X(0), Y(0), Math.min(R, 1e4)); g.globalAlpha = aBul; g.lineWidth = 1.5; cercle(X(0), Y(0), R); }
    g.globalAlpha = 1; disque(X(0), Y(0), 4.5);
    legende(X(0) + R * 0.7, Y(0) - R * 0.7, 'Nos émissions radio', 12, -30, alpha(18.1, 18.35, 18.9, 19.2), nous);
  }

  // Le dessin s'efface vers le texte (fait ici plutôt qu'en CSS, trop lent sur téléphone).
  const bord = h < 640 ? 0.44 : 0.5, v = etroit ? g.createLinearGradient(0, h * bord, 0, h * (bord + 0.1)) : g.createLinearGradient(w * 0.44, 0, w * 0.3, 0);
  v.addColorStop(0, '#0000'); v.addColorStop(1, '#000');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; if (etroit) g.fillRect(0, h * bord, w, h * (1 - bord)); else g.fillRect(0, 0, w * 0.44, h);
  g.globalCompositeOperation = 'source-over';

  largeur.textContent = distance(W); traversee.textContent = duree(W / C);
}

/* ---------- Défilement ---------- */
CRANS.forEach((c, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.style.top = (c - CRANS[0]) / (CRANS.at(-1) - CRANS[0]) * 100 + '%';
  b.innerHTML = '<span></span>'; b.firstChild.textContent = etapes[i].dataset.nom;
  b.addEventListener('click', () => aller(i)); regle.append(b);
});
const crans = [...regle.querySelectorAll('button')], curseur = document.getElementById('curseur');
const course = () => section.offsetHeight - cv.clientHeight;
const haut = () => section.getBoundingClientRect().top + scrollY;
const FIN = CRANS.length - 1, suite = document.getElementById('maquette');
const bReculer = document.getElementById('reculer'), bRevenir = document.getElementById('revenir'), bPasser = document.getElementById('passer');
const proche = s => CRANS.reduce((m, c, i) => Math.abs(c - s) < Math.abs(CRANS[m] - s) ? i : m, 0);

// L'image affichée (vue) rejoint l'échelle demandée (but), une seule fois par rafraîchissement de l'écran.
// La page, elle, ne défile pas image par image : elle est replacée d'un coup, sans effet visible.
let vue = CRANS[0], but = CRANS[0], inertie = 0, boucle = 0, avant = 0, actif = -1, prevu = false;
function montrer(s) {
  vue = s; dessiner(s);
  curseur.style.top = (s - CRANS[0]) / (CRANS[FIN] - CRANS[0]) * 100 + '%';
  const n = proche(s);
  if (n === actif) return;
  actif = n;
  etapes.forEach((e, j) => { e.classList.toggle('visible', j === n); e.inert = j !== n; });
  crans.forEach((b, j) => b.toggleAttribute('aria-current', j === n));
  curseur.setAttribute('aria-valuenow', n + 1); curseur.setAttribute('aria-valuetext', etapes[n].dataset.nom);
  curseur.classList.toggle('debut', n === 0); curseur.classList.toggle('fin', n === FIN);
  bRevenir.disabled = n === 0; bReculer.textContent = n === FIN ? 'Continuer' : 'Reculer'; bPasser.hidden = n === FIN;
}
function image(t) {
  const dt = Math.min(50, t - avant); avant = t;
  const s = vue + (but - vue) * (1 - Math.exp(-dt / inertie));
  if (Math.abs(but - s) < 0.002) { boucle = 0; montrer(but); return; }
  montrer(s); boucle = requestAnimationFrame(image);
}
function rejoindre(ms) {
  inertie = calme() ? 0.01 : ms;
  if (!boucle) { avant = performance.now(); boucle = requestAnimationFrame(image); }
}
function aller(i) {
  but = CRANS[i]; rejoindre(150);
  scrollTo({ top: haut() + course() * i / FIN, behavior: 'instant' });
}
const pas = d => aller(Math.max(0, Math.min(FIN, proche(but) + d)));
bReculer.addEventListener('click', () => { if (proche(but) === FIN) suite.scrollIntoView({ behavior: calme() ? 'auto' : 'smooth' }); else pas(1); });
bRevenir.addEventListener('click', () => pas(-1));

// Point orange : un toucher sur une flèche avance ou recule d'une étape ; un glissé relâché se cale sur la plus proche.
let prise = null, depart = 0, glisse = false, cadre;
curseur.addEventListener('pointerdown', e => {
  if (e.button) return;
  e.preventDefault(); if (e.pointerType === 'mouse') curseur.focus({ preventScroll: true }); curseur.setPointerCapture(e.pointerId);
  const q = curseur.getBoundingClientRect(); cadre = regle.getBoundingClientRect();
  depart = e.clientY; prise = e.clientY - (q.top + q.height / 2); glisse = false; curseur.classList.add('pris');
});
curseur.addEventListener('pointermove', e => {
  if (prise === null || (!glisse && Math.abs(e.clientY - depart) < 6)) return;
  glisse = true;
  const f = Math.max(0, Math.min(1, (e.clientY - prise - cadre.top) / cadre.height));
  but = CRANS[0] + f * (CRANS[FIN] - CRANS[0]); rejoindre(35);
});
function lacher(e) {
  if (prise === null) return;
  const p = prise, g = glisse; prise = null; glisse = false; curseur.classList.remove('pris');
  if (g) aller(proche(but)); else if (e.type === 'pointerup' && Math.abs(p) > 7) pas(p > 0 ? 1 : -1);
}
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) curseur.addEventListener(ev, lacher);
// Safari sur iPhone : sans cela, la page peut défiler ou se sélectionner sous le doigt.
for (const ev of ['touchstart', 'touchmove']) curseur.addEventListener(ev, e => e.preventDefault(), { passive: false });
curseur.addEventListener('keydown', e => {
  const d = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1, Home: -FIN, End: FIN }[e.key];
  if (d) { e.preventDefault(); pas(d); }
});

// Défilement normal de la page
function maj(force) {
  prevu = false;
  if (glisse || (section.getBoundingClientRect().bottom < 0 && !force)) return;
  const p = Math.min(1, Math.max(0, (scrollY - haut()) / course())) * FIN;
  const i = Math.min(FIN - 1, Math.floor(p)), s = CRANS[i] + (CRANS[i + 1] - CRANS[i]) * lisse(p - i, 0.14, 0.86);
  but = s;
  if (!boucle && (force || s !== vue)) montrer(s);
}
const demander = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => maj()); } };
export function redessiner() { lireTeintes(); maj(true); }
addEventListener('scroll', demander, { passive: true });
new ResizeObserver(() => maj(true)).observe(cv);
lireTeintes(); document.fonts?.ready.then(() => maj(true));
