# Kabine — suivi

Ce document recense les demandes de Mauk Tenieb pour Kabine, leur état vérifié, les indicateurs mesurés et les leçons de travail. Chaque session qui travaille sur le jeu le lit avant d'agir et le met à jour à chaque livraison. Il sert aussi de point de partage entre sessions : chacune y inscrit son chantier en cours.

États : **en ligne** (vu en jeu par une capture), **à vérifier** (code en place, effet encore absent des captures), **à faire**.

## Chantiers en cours

| Session | Chantier | Depuis |
|---|---|---|
| session du 1er déc., après-midi | rendu du monde, mesure de la difficulté, pupitre portrait, vérifications en situation | 1er déc. 2026, 15 h |

## Demandes

### Cadre du jeu
- En ligne : titre Kabine, noms KorhoBot et BotRhogo, « © Korhogo™ & KorhoBot™ », anglais par défaut, bouton bilingue, mini-barre d'Insert Koin identique.
- À vérifier : les URL mauktenieb.github.io/korhobot et /botrhogo mènent au jeu ; la borne de SkopoRhogo lance Kabine contre des Koins.
- En ligne : zéro écriture dans la cabine et les menus ; un seul jeu de signes au trait pour la console, la vitre, le menu, les améliorations et les touches.

### Cabine et console
- En ligne : console avionique, vitre large, plaque Kerema et manomètre K dans le champ sur tout format, jauge de brut.
- En ligne : jauge de vie du monstre au pupitre (tête cornue, seuil de mutation à 35 %).
- À faire : en portrait, rétablir l'horizon artificiel, l'heure, le calendrier et la météo, retirés quand le pupitre est passé sur une rangée.
- En ligne : indications animées sur la vitre (chevrons d'esquive et de recul, ondes de dégagement, rougeur de surchauffe).
- À vérifier : verrouillage du cadre sur le cou découvert.

### Combat
- En ligne : apparition du monstre à 250 m, premier contact en 6 à 8 s.
- En ligne : plaies persistantes à l'impact réel (poing, missiles, laser).
- En ligne : armes nouvelles dès la 5e victoire (lame, pilon).
- À faire : courbe de difficulté mesurée par un bot joueur. La courbe actuelle (PV ×1,12 par nuit, dégâts ×1,07, vitesse +8 %, plafond ×1,8) vient d'un raisonnement, à confirmer par la mesure.
- À vérifier : laser bioluminescent aux couleurs tirées parmi les Masks, faisceau présent, brûlures au sol et sur le monstre ; moins de fumée au tir des missiles.

### Menu
- En ligne : rouleau vertical des monstres, une carte de face, inertie, cran sonore, molette et flèches.
- En ligne : dé rose translucide commun à tout l'écosystème (de.js d'Insert Koin), lancer en rebonds.
- À vérifier : le dé dessiné sur la borne et dans Puck (dé flottant dessiné sur canevas).

### Monde
- En ligne : réseau de rues (chaussées sombres, trottoirs surélevés, terre-pleins plantés, marquages tous les 3,5 m), textures à l'échelle réelle.
- En ligne : horizon fondu dans la brume ; la bande de terre sombre de la photo du ciel disparaît (audit externe, défaut de gravité 5).
- À faire : façades variées à la place des immeubles en blocs répétés.
- À faire : repères d'échelle autour du monstre de 55 m (voitures, lampadaires, arbres, foule).
- À faire : peau du monstre lisible de près.

## Indicateurs mesurés

| Indicateur | Valeur | Méthode |
|---|---|---|
| Lisibilité des signes | 4,5 → 5,5 → 7 /10 | trois juges externes à l'aveugle, 27 signes rendus à 18 et 36 px |
| Premier contact | 6 à 8 s | bot, moteur accéléré, nuit 1 |
| Victoire du bot à la nuit 1 | 27 s, robot protégé | bot qui tourne le robot et vise le cou ; dégâts subis neutralisés |
| Réalisme du monde | 3,5 /10 | audit externe sur 6 captures (2 combats, 240, 120 et 70 m), avant correctifs |
| Lisibilité de l'échelle | 4 /10 | même audit |
| Fluidité sur appareil réel | inconnue | rendu de test logiciel à 2 images/s |

## Leçons de travail

1. Un juge externe à l'aveugle valide chaque livrable visuel avant qu'il parte vers Mauk Tenieb. Le premier juge arrive au premier tour.
2. Un parti pris graphique change seulement sur une mesure ; chaque aller-retour coûte du temps et des jetons.
3. Une capture envoyée vient du serveur vérifié juste avant, et sa légende décrit l'image réelle.
4. Une fonction annoncée « en ligne » a été vue en jeu ; sinon elle reste « à vérifier ».
5. Chaque changement se teste en paysage et en portrait, mini-barre d'Insert Koin chargée.
6. Les priorités suivent le poids sur la qualité du jeu : le rendu du monde passe avant les retouches d'interface.
7. Une suppression demande l'accord de Mauk Tenieb ; une fonction qu'il a demandée et qui disparaît figure ici en « à faire ».
8. Les armes principales gardent chacune leur touche.
