# Preuves : comparaisons à l'aveugle

Chaque test compare des captures « avant » (dossier `7f16e41`) et « après » (dossier `apres`) des mêmes instants : 2 combats, monstre à 240, 120 et 70 m. Chaque paire place l'après à gauche ou à droite selon la clé (`cle-ab*.json`). Trois juges IA neufs ouvrent seulement les six paires, sans indication des changements, et répondent par A, B ou égal à trois questions : ville réelle (Q1), taille du monstre (Q2), ancrage au sol (Q3). Les décomptes ci-dessous appliquent la clé après réception des trois verdicts.

## Test 1 — îlots remplis, cours claires, esplanades, soleil en contre-jour (clé `cle-ab.json`)

| Question | Après | Avant | Égal |
|---|---|---|---|
| Q1 ville réelle | 0 | 18 | 0 |
| Q2 taille du monstre | 18 | 0 | 0 |
| Q3 ancrage | 6 | 0 | 12 |

Décision : rejet. Cause relevée par les trois juges : façades à contre-jour plates, immeubles bas en « boîtes grises ».

## Test 2 — soleil de face (clé `cle-ab2.json`)

| Question | Après | Avant | Égal |
|---|---|---|---|
| Q1 ville réelle | 0 | 18 | 0 |
| Q2 taille du monstre | 17 | 0 | 1 |
| Q3 ancrage | 2 | 0 | 16 |

Décision : rejet. Cause : le tirage des immeubles décale toute la ville et retire la tour détaillée du premier plan ; immeubles bas assombris par la bande de crasse ; cours et esplanades claires.

## Test 3 — tours d'origine conservées, immeubles bas dans les seules cases vides, crasse sur 8 m, cours et esplanades retirées (clé `cle-ab3.json`)

| Question | Après | Avant | Égal |
|---|---|---|---|
| Q1 ville réelle | 15 | 0 | 3 |
| Q2 taille du monstre | 15 | 0 | 3 |
| Q3 ancrage | 3 | 0 | 15 |

Décision : publication. Limite : aucun juge voit l'ombre de contact sous le monstre ; ses pieds se perdent dans la brume ou derrière le pupitre. Les trois votes d'ancrage viennent des voitures et des arbres.

## Test 4 — cabine (1er déc. 2026)

Avant : version en ligne. Après : porte-clé Kerema du motel suspendu à la traverse, manomètre fixé sur un bras au coin du pupitre, cadrans du pupitre aux traits épaissis. Six paires (deux nuits × trois distances), côtés tirés au sort, clé dans cle-cabine.json, trois juges neufs sans information sur les changements.

Questions : Q1 cadrans les plus lisibles ; Q2 objets fixés à la cabine, rien en suspens ; Q3 cabine la plus belle et la plus crédible.

| juge | Q1 après | Q2 après | Q3 après |
|---|---|---|---|
| 1 | 6/6 | 6/6 | 6/6 |
| 2 | 6/6 | 6/6 | 6/6 |
| 3 | 6/6 | 6/6 | 6/6 |

Total : 54/54 pour après. Réserve des juges : sur Q1, l'écart vient de l'épaisseur et de la luminosité du compas et de l'horizon artificiel ; il reste faible. Vue portrait vérifiée ensuite (portrait.png) : chaînette allongée, porte-clé dans le champ.
