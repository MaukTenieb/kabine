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
