# Où sont-ils ?

Site interactif sur l'immensité de l'Univers et le paradoxe de Fermi.

- **Le voyage** : recul continu de la Terre à l'Univers observable, au défilement.
- **La maquette** : le Soleil réduit à un grain de sable, une orange ou une montgolfière.
- **Le simulateur** : l'équation de Drake appliquée à une galaxie simulée.
- **Les hypothèses** : douze explications du silence, avec leurs forces et leurs faiblesses.
- **Le tableau de bord** : indicateurs sourcés et tirages d'après Sandberg, Drexler et Ord (2018).

## Voir le site en local

Le site n'a ni dépendance ni étape de construction. Il faut seulement un petit serveur :

```
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Mise en ligne

Le site est en ligne sur https://kanupy.github.io/paradoxe-fermi/. GitHub Pages le met à jour à chaque modification de la branche `main`.

## Actualiser les chiffres

Toutes les valeurs du tableau de bord, leurs dates et leurs sources sont dans `js/donnees.js`.

## Crédits

Police Archivo (licence OFL, voir `fonts/`). Côtes terrestres : Natural Earth, domaine public.
