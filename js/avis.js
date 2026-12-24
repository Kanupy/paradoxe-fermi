import { QUESTIONS, classer } from './avis-regles.js';
import { HYPOTHESES, ouvrir } from './hypotheses.js';
import { scenario } from './simulateur.js';
import { calme } from './outils.js';

const el = id => document.getElementById(id), hote = el('questions'), n = QUESTIONS.length;
const CLE = 'avis-fermi';
hote.innerHTML = QUESTIONS.map(([q, r], i) => `<fieldset><legend>${q}</legend><div>${r.map(([t], j) => `<label><input type="radio" name="q${i}" id="q${i}-${j}" value="${j}"><span>${t}</span></label>`).join('')}</div></fieldset>`).join('');

const lire = () => QUESTIONS.map((_, i) => { const c = hote.querySelector(`input[name=q${i}]:checked`); return c ? +c.value : null; });
let premier = null;

function afficher() {
  const r = lire(), reste = r.filter(v => v === null).length;
  try { localStorage.setItem(CLE, JSON.stringify(r)); } catch {}
  el('avis-attente').hidden = !reste; el('avis-resultat').hidden = !!reste;
  if (reste) { el('avis-attente').textContent = reste === n ? 'Répondez aux cinq questions, sans chercher la bonne réponse : personne ne l’a.' : `Encore ${reste} question${reste > 1 ? 's' : ''}.`; return; }
  const [a, b, c] = classer(r), h = HYPOTHESES[a.id]; premier = a.id;
  el('avis-nom').textContent = h.nom; el('avis-idee').textContent = h.idee;
  el('avis-raisons').replaceChildren(...a.raisons.slice(0, 3).map(q => { const li = document.createElement('li'); li.textContent = `${QUESTIONS[q][0].replace(' ?', '\u00a0?')} ${QUESTIONS[q][1][r[q]][0]}.`; return li; }));
  el('avis-doute').textContent = h.contre;
  el('avis-suivantes').replaceChildren('Vos réponses vous rapprochent aussi de ', lien(b), ' et de ', lien(c), '.');
  el('avis-essayer').hidden = !h.scenario;
}
function lien({ id }) { const b = document.createElement('button'); b.type = 'button'; b.className = 'lien'; b.textContent = `« ${HYPOTHESES[id].nom} »`; b.addEventListener('click', () => ouvrir(id)); return b; }

hote.addEventListener('change', () => {
  const avant = el('avis-resultat').hidden; afficher();
  if (avant && !el('avis-resultat').hidden && innerWidth < 800) el('avis-panneau').scrollIntoView({ behavior: calme() ? 'auto' : 'smooth' });
});
el('avis-relire').addEventListener('click', () => ouvrir(premier));
el('avis-essayer').addEventListener('click', () => { scenario(HYPOTHESES[premier].scenario); el('scenarios').parentNode.querySelector('h3').scrollIntoView({ behavior: calme() ? 'auto' : 'smooth' }); });
el('avis-refaire').addEventListener('click', () => { for (const i of hote.querySelectorAll('input')) i.checked = false; afficher(); hote.scrollIntoView({ behavior: calme() ? 'auto' : 'smooth' }); });

try { JSON.parse(localStorage.getItem(CLE))?.forEach((v, i) => { const c = v !== null && el(`q${i}-${v}`); if (c) c.checked = true; }); } catch {}
afficher();
