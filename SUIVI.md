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
- En ligne (vérifié le 31 déc.) : les URL mauktenieb.github.io/korhobot et /botrhogo mènent au jeu ; la borne de SkopoRhogo lance Kabine contre des Koins.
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
- En ligne (29 déc.) : catalogue entier d'un regard — dix-sept monstres et le dé, sans défilement sur cinq formats (320 × 568 à 1366 × 768), un toucher lance la partie ; remplace le rouleau du 1er déc. (Mauk Tenieb : sélection « bordélique en termes d'efficacité »).
- En ligne (29 déc.) : laser, missile, saut, esquive et vapeur redessinés, une seule source pour le pupitre, le bandeau et les touches ; pictogrammes du pupitre doublés, signe d'alerte réduit d'un quart ; touches tactiles à la mesure de l'écran.
- En ligne : dé rose translucide commun à tout l'écosystème (de.js d'Insert Koin), lancer en rebonds.
- À vérifier : le dé dessiné sur la borne et dans Puck (dé flottant dessiné sur canevas).

### 29 déc., 23 h 25 — pictogrammes, plante, Kamera
- En ligne : demande de Mauk Tenieb : « enlever la plante et la Kamera de l'écran de jeu Kabine », « conserver la minibarre du bas », pictogrammes « envahissants ».
- En ligne : règle « une information, un seul endroit ». Au doigt, laser et missiles se lisent sur leurs touches (jauge fine) et le bandeau central apparaît seulement en alerte ; à la souris, le bandeau garde les missiles. Le cou découvert se lit au cadre de la vitre.
- En ligne : touches tactiles de même surface, cadre et fond retirés, signe réduit d'un tiers. Pupitre : signes réduits, un seul message effacé en trois secondes, feuille du calendrier retirée.
- En ligne : laser redessiné (trait et éclat) ; l'ancien signe à boîtier ressemblait à une caméra. Remplace le doublement des pictogrammes du pupitre fait le matin.
- En ligne (insertkoin, borne-responsive.css) : toit de la borne (plante, Kamera) invisible dès qu'un programme s'ouvre.

### 30 déc., 9 h 04 — capture de Mauk Tenieb sur son téléphone
- En ligne : le regard levé au doigt restait au plafond, pupitre hors de l'écran ; il revient seul à sa hauteur de repos une seconde après le geste, et sa montée se limite à 0,4 rad.
- En ligne : fond sombre à 68 % sous chaque signe tactile ; les signes du 29 déc. se perdaient sur les poings clairs. Leçon : tester un signe sur le fond le plus clair du jeu, de jour, après un glissement du regard.

### 30 déc., 9 h 13 — pictogrammes « plus vifs » (Mauk Tenieb ; le jeu « est bien »)
- En ligne : une couleur franche par fonction (déplacement et poing jaunes, laser orange, missiles rouges, vapeur bleue, saut vert), trait épaissi, tailles inchangées ; signes du pupitre ravivés.

### 30 déc., 9 h 19 — mini-barre et son à la sortie (Mauk Tenieb)
- Vérifié au téléphone (390 × 844), jeu seul et dans la borne : mini-barre visible et chaque touche accessible au chargement, au menu, au combat et au bilan ; en immersion dans la borne, elle s'efface comme dans SkopoRhogo, la croix la ramène.
- En ligne : le son se coupe quand le jeu quitte l'écran (téléphone éteint, autre onglet, autre programme de la borne, Kapture) et reprend au retour. Avant, il continuait dans ces trois cas. Wiki, Kamera et Baku Boom déchargent le jeu.

### 31 déc., 15 h 37 — relecture et audit (Mauk Tenieb : « Relis ton travail. Audite le jeu. »)
- En ligne : définition adaptative réparée. Depuis l'ajout de la chaîne d'effets, seule l'image finale rapetissait ; le calcul 3D restait en pleine taille (canevas 251 × 446, calcul 540 × 957). Il suit désormais (252 × 447, soit 4,6 fois moins de points au plus lent).
- En ligne : mort et mutation vérifiées à chaque pas (un coup final dans la patte ou une retombée de saut laissait le monstre debout à zéro) ; frapper la carcasse ne relance plus l'agonie ; les missiles d'une partie perdue ne passent plus dans la suivante ; un doigt interrompu par le système ne bloque plus le regard.
- En ligne : combat et chronomètre en pause quand le jeu quitte l'écran (téléphone éteint, autre onglet, Kapture).
- En ligne : coup de queue, le signe indique le saut. Robot joueur : reculer échoue 1,8 fois par partie, sauter réussit (lutteur, 3 victoires sur 6 contre 6 sur 6).
- En ligne : compte des coups vers la lame rétabli (retiré par erreur le 29 déc.), sous la touche du poing au doigt, au bandeau à la souris ; thermomètre jaune, rouge en surchauffe.
- Mesure (robot joueur, réaction 0,35 s, trois parties par monstre, sans amélioration) : 30 victoires sur 51. Trop durs pour lui : squelette 0/3 (55 % de vie restante), orang-outan 0/3 (35 %). Trop doux : régénérant, amphibie, pustuleux 3/3 avec plus de 75 de structure.
- À faire : fluidité à mesurer sur un vrai téléphone.

### 31 déc., 21 h 09 — équilibre et touches (Mauk Tenieb : « Fais au mieux. »)
- En ligne : vie, force et fenêtre du cou réglées par famille pour cinq monstres. Robot joueur, huit parties chacun : squelette 7, régénérant 7, orang-outan 4, amphibie 4, pustuleux 4 (avant : 0/3, 3/3, 0/3, 3/3, 3/3).
- En ligne : téléphone debout, les armes sur deux rangées de trois ; le pupitre reste dégagé de 320 à 430 px de large, garde comprise (avant, jusqu'à 41 px de chevauchement). Surface des touches inchangée.

### Monde
- En ligne : voitures et autobus sur les boulevards du combat, garées ou abandonnées en travers ; arbres sur les terre-pleins.
- En ligne : peau du monstre projetée à l'échelle réelle, relief tiré de la texture, ventre et pattes sombres, boue jusqu'à 8 m.
- En ligne : réseau de rues (chaussées sombres, trottoirs surélevés, terre-pleins plantés, marquages tous les 3,5 m), textures à l'échelle réelle.
- En ligne : horizon fondu dans la brume ; la bande de terre sombre de la photo du ciel disparaît (audit externe, défaut de gravité 5).
- En ligne : îlots remplis d'immeubles bas de 5 à 9 étages, tours d'origine à leur place ; test à l'aveugle 3 (`preuves/PROTOCOLE.md`) : réalisme 15 votes contre 0, échelle 15 contre 0.
- En ligne : carte d'ombre plus fine, ombres de contact sous les voitures et les autobus.
- À faire : ombre de contact du monstre visible ; aux tests, ses pieds se perdent dans la brume ou derrière le pupitre (regard par défaut plus bas, ombre plus large).
- Écarté : soleil en contre-jour (test 1 : réalisme 0 contre 18).
- À faire (gravité 4) : façades photographiques sur les blocs gris du premier plan, équipements sur les toits.
- Écarté par Mauk Tenieb : un monstre et un quartier propres à chaque combat.
- À faire (gravité 3) : grands plis et zones humides sur la peau du monstre ; tête lisible à 240 m.
- En ligne (1er déc.) : regard par défaut et pupitre abaissés ensemble (portrait 0,6 rad, paysage 0,34 rad) ; le pupitre garde sa place à l'écran, la fenêtre montre le monstre jusqu'aux pieds. Leçon : le pupitre est fixé dans la cabine, il masque toujours la même tranche d'angle ; incliner la vue seule ne révèle rien.
- En ligne (1er déc.) : anticrénelage MSAA ×4 dans la chaîne d'effets (l'option du moteur n'y agissait pas) ; contour du porte-clé lissé ; plancher de définition remonté de 0,5 à 0,7, le mode léger (halo et ombres fines coupés) passe avant toute baisse sous 1.
- À vérifier : objet vert qui traverse le toit d'un bloc à droite.
- En ligne (1er déc.) : symbole Kerema orthodoxe — le porte-clé du motel d'Insert Koin (quatre signes, tirage partagé « ik.cle » : hasard sans remise par cycles de quatre, jamais deux fois le même de suite) pend à la traverse et se balance avec le robot ; en portrait, sa chaînette s'allonge.
- En ligne (1er déc.) : le manomètre qui flottait dans la vitre se fixe sur un bras au coin du pupitre, cadran redessiné ; la plaque flottante disparaît.
- En ligne (1er déc.) : cadrans du pupitre aux traits épaissis (compas, horizon, horloge, jauges). Test 4 à l'aveugle : 54 votes contre 0 ; l'écart sur les cadrans reste faible selon les juges.
- En ligne (1er déc.) : pupitre net — dessiné en 2D à la définition native de l'écran et posé sur la dalle 3D (homographie CSS) ; il ignore la baisse automatique de définition de la scène et supprime l'envoi de texture de 55 ms.
- À faire : manomètre net de la même façon.
- En ligne (1er déc.) : porte-clé en vrai pendule (gravité, inertie, frottement) soumis aux accélérations réelles de la cabine — pas, virages, saut (il flotte en vol, retombe à la réception), chute et roulis ; chaque choc le lance dans le sens du coup, proportionnellement ; butées vitre et plafond. Mesures : choc de 3 → 38°, amorti en 3 à 4 battements ; chute → pend à 69° avec la cabine.
- En ligne (1er déc.) : pupitre en portrait sur deux rangées, sept zones sans exception (horizon, horloge, calendrier et météo rétablis), dalle élargie à toute la largeur, au-dessus des boutons ; bandeau des armes calé par calcul sur le bord haut de la dalle ; sismographe, calendrier et signes anciens plus contrastés.

### 1er déc., 17 h 31 — retours de Mauk Tenieb après partie
- En ligne : monde de jour rendu à l'état du 07c1101 (rues, voitures, autobus, immeubles bas, peau sombre du monstre retirés) ; ordre de Mauk Tenieb : « les vues d'avant, pour le jour, étaient simples et belles ». Les tests à l'aveugle du matin (réalisme 15-0) mesuraient un détail sur image fixe ; le joueur juge la lisibilité en partie. Leçon : juger en partie jouée, au format du téléphone, pas sur capture isolée.
- En ligne : la tête du robot s'incline, cabine comprise, pour garder le milieu du corps du monstre au milieu de la fenêtre. Parties jouées en portrait (390×844), corps-à-corps de 65 à 80 m : part visible du monstre — Drake, Salamandre, Wyverne, Givre 100 %, Griffon 99 %, Régénérant 89 % (tête qui dépasse en haut). Avant : Drake et Salamandre entièrement cachés derrière le pupitre dès 60 m.

- En ligne (1er déc., 17 h 56) : en partie, la victoire enchaîne seule sur la nuit suivante — bilan, bouton qui se remplit en 6 s (9 s s'il reste une amélioration à choisir), choix d'amélioration qui lance aussitôt ; tout appui sur le bilan relance le délai ; le menu interrompt. Vérifié en partie : Régénérant abattu, Colosse 6 s après le bilan.

## Indicateurs

Les notes /10 sont des avis d'un juge IA, sans valeur de mesure : même modèle que la session, informé des corrections aux audits 2 et 3, un seul passage, aucune référence étalonnée. Les seules mesures valables viennent du protocole ci-dessous.

Protocole : paires avant/après en ordre aléatoire, sans indication des changements, soumises à 3 juges neufs (préférence à l'aveugle) ; mesures calculées sur les pixels ; captures et version du code conservées dans `preuves/`.

| Indicateur | Valeur | Méthode |
|---|---|---|
| Lisibilité des signes (reconnaissance) | taux de signes reconnus à l'aveugle : 12/27 → 15/27 → 20/27 | trois juges IA, reconnaissance avant lecture de la clé ; seule cette part est vérifiable |
| Premier contact | 6 à 8 s | bot, moteur accéléré, nuit 1 |
| Victoire du bot à la nuit 1 | 27 s, robot protégé | bot qui tourne le robot et vise le cou ; dégâts subis neutralisés |
| Réalisme du monde (avis) | 3,5 → 4,5 → 5 /10 | avis d'un juge IA, informé des corrections : valeur indicative seulement |
| Lisibilité de l'échelle (avis) | 4 → 4,5 → 6 /10 | même réserve |
| Cabine : cadrans lisibles, objets fixés, beauté | 18/18, 18/18, 18/18 votes pour la nouvelle cabine | test 4 à l'aveugle, `preuves/PROTOCOLE.md` |
| Fluidité sur appareil réel | inconnue | rendu de test logiciel à 2 images/s |

## Leçons de travail

1. Une note de juge IA est un avis ; une preuve exige une comparaison à l'aveugle, plusieurs juges neufs sans indication des changements, et des mesures sur les pixels.
2. Un juge externe à l'aveugle valide chaque livrable visuel avant qu'il parte vers Mauk Tenieb. Le premier juge arrive au premier tour.
3. Un parti pris graphique change seulement sur une mesure ; chaque aller-retour coûte du temps et des jetons.
4. Une capture envoyée vient du serveur vérifié juste avant, et sa légende décrit l'image réelle.
5. Une fonction annoncée « en ligne » a été vue en jeu ; sinon elle reste « à vérifier ».
6. Chaque changement se teste en paysage et en portrait, mini-barre d'Insert Koin chargée.
7. Les priorités suivent le poids sur la qualité du jeu : le rendu du monde passe avant les retouches d'interface.
8. Une suppression demande l'accord de Mauk Tenieb ; une fonction qu'il a demandée et qui disparaît figure ici en « à faire ».
9. Les armes principales gardent chacune leur touche.
