import { hasard, gauss } from './outils.js';

// Galaxie spirale barrée simulée. Rayon 1 = 50 000 années-lumière.
// Rend un tableau plat [x, y, taille, x, y, taille, ...].
export function galaxie(n, graine = 7) {
  const r = hasard(graine), out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x, y;
    const u = r();
    if (u < 0.2) { x = gauss(r) * 0.13; y = gauss(r) * 0.055; const c = Math.cos(0.5), s = Math.sin(0.5); [x, y] = [x * c - y * s, x * s + y * c]; }
    else {
      let d; do d = 0.12 - Math.log(1 - r()) * 0.3; while (d > 1);
      const bras = Math.floor(r() * 4), fort = bras % 2 ? 0.2 : 0.12;
      const t = u < 0.36 ? r() * 6.283 : 0.5 + bras * Math.PI / 2 + Math.log(d / 0.12) / Math.tan(0.235) + gauss(r) * fort / Math.sqrt(d + 0.15);
      x = d * Math.cos(t); y = d * Math.sin(t);
    }
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = r() < 0.06 ? 1.9 : r() < 0.3 ? 1.3 : 0.8;
  }
  return out;
}
export const SOLEIL = { x: 0.31, y: 0.417 };   // à 26 000 années-lumière du centre
