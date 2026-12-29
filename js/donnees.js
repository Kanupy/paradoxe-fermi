// Toutes les valeurs chiffrées du site sont ici, avec leur date et leur source.
// Pour actualiser le tableau de bord, modifiez ce fichier : le reste suit.

export const AL = 9.4607e15;          // une année-lumière, en mètres
export const UA = 1.495978707e11;     // distance moyenne Terre-Soleil, en mètres
export const C = 299792458;           // vitesse de la lumière, en m/s

export const SOURCES = {
  archive: ['NASA Exoplanet Archive, nombre de planètes confirmées et méthodes de détection', 'https://exoplanetarchive.ipac.caltech.edu/docs/counts_detail.html'],
  hwc: ['Habitable Worlds Catalog, Université de Porto Rico à Arecibo', 'https://phl.upr.edu/hwc'],
  kepler: ['NASA, 300 millions de planètes potentiellement habitables d’après Kepler', 'https://science.nasa.gov/universe/exoplanets/about-half-of-sun-like-stars-could-host-rocky-potentially-habitable-planets/'],
  galaxie: ['NASA, taille et nombre d’étoiles de la Voie lactée', 'https://science.nasa.gov/universe/stories/quick-reads/how-big-is-our-galaxy-the-milky-way/'],
  univers: ['Astronomy, taille et âge de l’Univers observable', 'https://www.astronomy.com/science/how-immense-is-the-universe/'],
  laniakea: ['Tully et al., 2014, « The Laniakea supercluster of galaxies »', 'https://www.nature.com/articles/nature13674'],
  voyager: ['Smithsonian, Voyager 1 à un jour-lumière de la Terre, 18 novembre 2026', 'https://www.smithsonianmag.com/blogs/air-space-museum/2026/11/18/nasas-voyager-1-has-reached-1-lightday-from-earth-it-is-the-first-humanmade-object-in-space-to-reach-that-distance/'],
  seti: ['Wright, Kanodia et Lubar, 2018, « How Much SETI Has Been Done? »', 'https://arxiv.org/abs/1809.07252v3'],
  sdo: ['Sandberg, Drexler et Ord, 2018, « Dissolving the Fermi Paradox »', 'https://arxiv.org/abs/1806.02404'],
  galaxies: ['MoM-z14, galaxie vue 280 millions d’années après le Big Bang', 'https://earthsky.org/space/galaxy-mom-z14-confirmed-as-most-distant-object-ever-seen/'],
  disque: ['ESA, le disque de la Voie lactée a commencé à se former il y a 13 milliards d’années', 'https://www.esa.int/Science_Exploration/Space_Science/Gaia/Gaia_finds_parts_of_the_Milky_Way_much_older_than_expected'],
  vie: ['Stromatolites du Groenland, 3,7 milliards d’années', 'https://www.doi.org/10.1038/NATURE19355'],
  ages: ['Charte chronostratigraphique internationale, 2024', 'https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf'],
  sapiens: ['Institut Max-Planck, Homo sapiens il y a 300 000 ans', 'https://www.mpg.de/11322481/'],
  fermi: ['Eric Jones, 1985, « Where is everybody? », récit du déjeuner de Los Alamos', 'https://www.osti.gov/biblio/5746675'],
  etoiles: ['Astronomy, nombre d’étoiles formées chaque année dans la Voie lactée', 'https://www.astronomy.com/?p=113704'],
  planetes: ['ESO, 2012, plus d’une planète par étoile en moyenne', 'https://eso.org/public/news/eso1204/'],
  occurrence: ['Bryson et al., 2021, fréquence des planètes rocheuses tempérées (0,37 à 0,60)', 'https://arxiv.org/abs/2010.14812'],
  trappist: ['NASA, TRAPPIST-1 et ses sept planètes rocheuses', 'https://science.nasa.gov/exoplanets/trappist1'],
  k218: ['NASA, l’atmosphère de K2-18 b vue par le télescope Webb', 'https://science.nasa.gov/universe/exoplanets/webb-discovers-methane-carbon-dioxide-in-atmosphere-of-k2-18-b/'],
  protocole: ['Académie internationale d’astronautique, protocole de détection révisé, juin 2026', 'https://www.eurekalert.org/news-releases/1131161'],
  fessenden: ['IEEE, première diffusion radio de voix et de musique, 1906', 'https://ethw.org/Milestones%3AFirst_Wireless_Radio_Broadcast_by_Reginald_A._Fessenden%2C_1906'],
  drake: ['Équation de Drake et estimations de 1961', 'https://en.wikipedia.org/wiki/Drake_equation'],
  aurora: ['Carroll-Nellenback et al., 2019, « The Fermi Paradox and the Aurora Effect »', 'https://arxiv.org/abs/1902.04450v2'],
  grabby: ['Hanson et al., 2021, « If Loud Aliens Explain Human Earliness »', 'https://arxiv.org/abs/2102.01522v3'],
  oceans: ['Alan Stern, 2017, civilisations sous la glace (SwRI)', 'https://www.swri.org/press-release/swri-researcher-theorizes-worlds-underground-oceans'],
  estivation: ['Sandberg, Armstrong et Ćirković, 2017, hypothèse de l’estivation', 'https://arxiv.org/abs/1705.03394'],
};

export const EXOPLANETES = {
  total: 6488, date: '17 décembre 2026',
  methodes: [
    ['Transit', 4803], ['Vitesse radiale', 1207], ['Microlentille gravitationnelle', 296],
    ['Imagerie directe', 99], ['Autres méthodes', 83],
  ],
};
export const HABITABLES = { total: 70, prudent: 29, date: 'mars 2024' };

// De ce que l'on estime à ce que l'on a vérifié, dans la Voie lactée.
export const ENTONNOIR = [
  { nom: 'Étoiles', min: 1e11, max: 4e11, texte: '100 à 400 milliards', etat: 'Estimé' },
  { nom: 'Planètes rocheuses tempérées autour d’étoiles proches du Soleil', min: 3e8, texte: '300 millions', etat: 'Estimé' },
  { nom: 'Exoplanètes confirmées', min: 6488, texte: '6 488', etat: 'Observé' },
  { nom: 'Mondes potentiellement habitables catalogués', min: 70, texte: '70', etat: 'Observé' },
  { nom: 'Signaux d’une autre civilisation', min: 0, texte: '0', etat: 'Observé' },
];

// Distances en mètres.
export const DESTINATIONS = [
  ['Lune', 3.844e8], ['Soleil', UA], ['Neptune', 30.07 * UA], ['Proxima du Centaure', 4.24 * AL],
  ['Centre de la Voie lactée', 26000 * AL], ['Galaxie d’Andromède', 2.5e6 * AL],
];
// Partie « Et si on captait un signal ? » : distance en années-lumière.
export const ETOILES_SIGNAL = [
  { nom: 'Proxima', lieu: 'L’étoile la plus proche du Soleil', d: 4.24, depart: 'Vous vous souvenez sûrement de cette année-là.', titre: 'Une conversation reste possible', reponse: 'Un enfant né aujourd’hui saurait déjà lire quand elle arriverait.' },
  { nom: 'Tau Ceti', lieu: 'Une étoile voisine, semblable au Soleil', d: 11.9, depart: 'À l’échelle d’une vie, c’était hier.', titre: 'Trois questions dans une vie', reponse: 'Il faudrait bien choisir la première.' },
  { nom: 'TRAPPIST-1', lieu: 'Une petite étoile entourée de sept planètes rocheuses', d: 40.7, depart: 'Le Web n’existait pas encore.', titre: 'La réponse sera pour nos petits-enfants', reponse: 'Ceux qui posent la question ont peu de chances de l’entendre.' },
  { nom: 'K2-18', lieu: 'Une étoile où le télescope Webb a étudié l’atmosphère d’une planète', d: 124, depart: 'Personne n’avait encore diffusé de voix à la radio. Ce signal ne peut donc pas répondre aux nôtres.', titre: 'Une correspondance entre générations', reponse: 'Il faudrait se transmettre la question sur huit ou neuf générations.' },
  { nom: 'Centre galactique', court: 'Centre', lieu: 'Le cœur de la Voie lactée', d: 26000, depart: 'Nos ancêtres chassaient le mammouth.', titre: 'Personne ne se souviendrait de la question', reponse: 'C’est vingt-cinq fois le temps qui nous sépare de Jules César.' },
  { nom: 'Andromède', lieu: 'La grande galaxie voisine', d: 2.5e6, depart: 'Notre espèce n’existait pas encore.', titre: 'Plus une conversation, un testament', reponse: 'Notre espèce n’a que 300 000 ans : rien ne dit qui serait là pour lire.' },
];
export const V_VOYAGER = 60773 / 3.6; // m/s

// Voyager 1 : distance à la Terre estimée à partir du passage à un jour-lumière
// (18 novembre 2026, 10 h 16 UTC), de sa vitesse et du mouvement de la Terre.
const T0 = Date.UTC(2026, 10, 18, 10, 16);
const rad = d => d * Math.PI / 180;
const DIR = { lon: rad(256), lat: rad(35) };
function projTerre(t) {
  const n = (t - Date.UTC(2000, 0, 1, 12)) / 864e5;
  return Math.cos(rad(280.46 + 0.9856474 * n + 180) - DIR.lon) * Math.cos(DIR.lat) * UA;
}
const JOUR_LUMIERE = C * 86400;
const p0 = projTerre(T0);
const R0 = p0 + Math.sqrt(p0 * p0 - UA * UA + JOUR_LUMIERE * JOUR_LUMIERE);
export function distanceVoyager(t = Date.now()) {
  const r = R0 + V_VOYAGER * (t - T0) / 1000;
  return Math.sqrt(r * r + UA * UA - 2 * r * projTerre(t));
}
