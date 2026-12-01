import * as THREE from "three";
import { EffectComposer } from "./jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "./jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "./jsm/postprocessing/OutputPass.js";
import { EXRLoader } from "./jsm/loaders/EXRLoader.js";
import { GTAOPass } from "./jsm/postprocessing/GTAOPass.js";
import { ShaderPass } from "./jsm/postprocessing/ShaderPass.js";
/* 1er déc. 2026 : un seul jeu de signes au trait pour tout le jeu (console, vitre, menu, améliorations, touches), validé par deux juges externes à l'aveugle ; un même sens garde la même image partout */
const PICG = {}, PICG_ROT = {};
const gSvg = (k, c = "currentColor", taille = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"${taille} aria-hidden="true"><path d="${PIC_C[k]}"/></svg>`;
const P2D = {};
/* 1er déc. 2026 : console (pupitre, bandeau) au trait, deux ou trois traits par symbole, grille 24 ; les silhouettes pleines restent pour les touches et le menu */
const PIC_C = {"surchauffe": "M10 14V5a2 2 0 0 1 4 0v9M12 21a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7zM12 9v6", "laser": "M3 9h4v6H3zM7 12h14M18 8l3-2M18 16l3 2", "missile": "M3 12h3M6 9h9l5 3-5 3H6zM9 9L7 5M9 15l-2 4", "baril": "M7 3h10c2 3 2 15 0 18H7c-2-3-2-15 0-18zM6 9h12M6 15h12", "monstre": "M5 3l3 6M19 3l-3 6M6 9h12v6l-4 5h-4l-4-5zM10 13h.01M14 13h.01", "lame": "M5 19L17 7M17 7l3-3M14 4l6 6M4 20l2-2", "poing": "M5 11a2 2 0 0 1 4 0a2 2 0 0 1 4 0a2 2 0 0 1 4 0a2 2 0 0 1 3 1.7V15a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6zM5 15h6", "cou": "M12 2v4M12 18v4M2 12h4M18 12h4M12 18a6 6 0 1 0 0-12a6 6 0 0 0 0 12zM12 12h.01", "esquive": "M7 21v-7a5 5 0 0 1 5-5h8M16 5l4 4-4 4", "recule": "M6 5l6 6 6-6M6 12l6 6 6-6", "avance": "M6 19l6-6 6 6M6 12l6-6 6 6", "vapeur": "M5 21h14M12 21v-4M8 15c-2-3 2-4 0-7c-1-1-1-3 0-5M16 15c-2-3 2-4 0-7c-1-1-1-3 0-5", "attends": "M9 5v14M15 5v14", "givre": "M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5", "elec": "M13 3L6 13h5l-1 8 7-10h-5z", "feu": "M12 21c4 0 6-3 6-6 0-4-3-6-4-10-2 3-3 4-3 6-1-1-2-2-2-3-2 2-3 4-3 7 0 3 2 6 6 6z", "pus": "M10 4c-3 5-5 7-5 10a5 5 0 0 0 10 0c0-3-2-5-5-10zM19 6v.01M19 12v.01", "choc": "M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M19 19l-3.5-3.5M19 5l-3.5 3.5M5 19l3.5-3.5", "patte": "M9 3c-1 5-3 8-5 10M15 3c-1 7-4 12-8 17M20 6c-1 6-4 10-8 14", "abattu": "M5 3l3 6M19 3l-3 6M6 9h12v6l-4 5h-4l-4-5zM3 21L21 3", "chute": "M4 4c8 0 12 5 12 12M12 12l4 4 4-4M3 21h18", "radio": "M12 12h.01M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8", "repousse": "M12 21V10M12 14C7 14 5 11 5 6c5 0 7 3 7 8M18 3v6M15 6h6", "garde": "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z", "saut": "M3 20h18M5 17C7 6 17 6 19 17M15 15l4 2 1-4", "pilon": "M12 3v11M8 10l4 4 4-4M3 18h18M5 21l2-2M19 21l-2-2", "robot": "M12 2v3M7 5h10v7H7zM10 8.5v.01M14 8.5v.01M5 15h14v6H5z", "gauche": "M19 12H5M11 6l-6 6 6 6", "droite": "M5 12h14M13 6l6 6-6 6", "refroid": "M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5", "blindage": "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z", "missiles": "M3 12h3M6 9h9l5 3-5 3H6zM9 9L7 5M9 15l-2 4", "air": "M3 20h18M5 17C7 6 17 6 19 17M15 15l4 2 1-4", "releve": "M6 19l6-6 6 6M6 12l6-6 6 6", "loin": "M6 19l6-6 6 6M6 12l6-6 6 6", "cautere": "M12 21c4 0 6-3 6-6 0-4-3-6-4-10-2 3-3 4-3 6-1-1-2-2-2-3-2 2-3 4-3 7 0 3 2 6 6 6z", "corps": "M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M19 19l-3.5-3.5M19 5l-3.5 3.5M5 19l3.5-3.5", "plaie": "M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M19 19l-3.5-3.5M19 5l-3.5 3.5M5 19l3.5-3.5", "saisie": "M5 11a2 2 0 0 1 4 0a2 2 0 0 1 4 0a2 2 0 0 1 4 0a2 2 0 0 1 3 1.7V15a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6zM5 15h6"};
/* ================= langue : français / anglais ================= 
   le jeu écrit en français ; à l'affichage, un dictionnaire remplace chaque phrase connue (DOM, étiquettes, écran avionique) */
const EN = {
  "Il charge dans l'immeuble et s'assomme.": "It charges into the building and knocks itself out.",
  "Vapeur sur la vitre : rincée, dégivrée.": "Steam on the glass: rinsed, defrosted.", "Le jet passe à côté.": "The jet misses.",
  "Pus sur la vitre. Vannes pour rincer.": "Pus on the glass. Valves to rinse.", "Brûlure : la cabine chauffe.": "Burn: the cab heats up.",
  "Décharge : armes coupées.": "Discharge: weapons down.", "Givre : jambes ralenties. Vannes pour dégivrer.": "Frost: legs slowed. Valves to defrost.",
  "Sa gorge s'allume en vert.": "Its throat glows green.", "Sa gorge rougeoie.": "Its throat glows red.", "Des arcs courent sur son dos.": "Arcs run along its back.",
  "Son souffle gèle l'air.": "Its breath freezes the air.", "Il se ramasse pour bondir.": "It crouches to leap.", "Il retombe à côté.": "It lands beside you.",
  "Patte arrachée. Elle repousse déjà.": "Leg torn off. It grows back already.", "La patte a repoussé.": "The leg has grown back.", "Retombée sur le monstre.": "You land on the monster.",
  "+25 % de dégâts par niveau": "+25 % damage per level", "Lame": "Blade", "Pilon": "Stomp", "un coup de moins pour la déployer, +8 s": "one hit fewer to deploy it, +8 s", "retombée de saut : dégâts ×2, ×3, ×4 ; le monstre chancelle, cou à découvert": "jump landing: damage ×2, ×3, ×4; the monster staggers, neck exposed", "Retombée : il chancelle, cou à découvert.": "Landing: it staggers, neck exposed.", "−12 % de chocs par niveau": "−12 % impact per level", "−15 % de chaleur par niveau": "−15 % heat per level",
  "+2 tubes, −2 s de rechargement": "+2 tubes, −2 s reload", "−0,8 s de rechargement, +60 m de portée": "−0.8 s reload, +60 m range",
  "QG : hydre à ": "HQ: hydra with ", " têtes.": " heads.", "QG : un squelette. Les flammes des orbites signalent la tête.": "HQ: a skeleton. The flames in its sockets mark the head.",
  "QG : lutteur quadrupède signalé au nord, dans la cité.": "HQ: quadruped wrestler reported north, inside the city.", "QG : nuit ": "HQ: night ", "QG : ": "HQ: ",
  ". Un colosse, deux fois plus haut. Recule quand il se cabre.": ". A colossus, twice as tall. Back off when it rears.",
  ". Un volant. Il pique sur la vitre : pas de côté.": ". A flyer. It dives at the glass: sidestep.",
  ". Une colonie : quatre ouvrières et leur reine. Abats la reine : sonnée, elle fige ses ouvrières.": ". A colony: four workers and their queen. Down the queen: stunned, she freezes her workers.",
  ". Un amphibie sous la nappe. Le sol bouillonne avant la morsure : pas de côté.": ". An amphibian under the water table. The ground boils before the bite: sidestep.",
  ". Un lutteur plus lourd, plus rapide.": ". A heavier, faster wrestler.", "La gueule claque contre la vitre.": "The jaws snap against the glass.",
  "Frappe dans le vide : trop loin.": "Punch into thin air: too far.", "Impact sur le cou.": "Hit on the neck.", "Impact sur le corps.": "Hit on the body.",
  "Coup de biais, il glisse sur la peau.": "Glancing blow: it slides off the hide.", "Lame déployée.": "Blade deployed.", "Lame repliée.": "Blade retracted.",
  "Il mute : plus rapide, plus lourd.": "It mutates: faster, heavier.", "Le lutteur": "The wrestler", "Le colosse": "The colossus", "Le volant": "The flyer", "La reine": "The queen",
  " s'effondre.": " collapses.", "Laser : charge.": "Laser: charging.", "Ouvrière abattue.": "Worker down.", "Laser au cou.": "Laser to the neck.",
  "Laser sur la gorge : il encaisse.": "Laser on the throat: it takes it.", "Laser sur le corps.": "Laser on the body.", "Le faisceau se perd.": "The beam fades out.",
  "Le faisceau le manque.": "The beam misses it.", "Touché en vol : il tombe, sonné.": "Hit in flight: it falls, stunned.", "Salve de missiles.": "Missile salvo.",
  "Il s'effondre sous les missiles.": "It collapses under the missiles.", "Réserve d'eau vide.": "Water tank empty.", "Vannes ouvertes.": "Valves open.",
  "Robot relevé.": "Robot back up.", "Chute. Le robot se relève.": "Fall. The robot gets back up.", "Vannes refermées.": "Valves closed.",
  "Surchauffe : les vannes purgent.": "Overheat: the valves purge.", "En l'air : le coup passe sous toi.": "Airborne: the blow passes beneath you.",
  "Choc encaissé en garde.": "Blow absorbed by the guard.", "Impact : ": "Impact: ", "Une ouvrière se dresse.": "A worker rears up.", "L'ouvrière te frôle.": "The worker grazes you.",
  "Il replie les ailes : il pique.": "It folds its wings: it dives.", "Ses serres frôlent la vitre.": "Its talons graze the glass.",
  "Il se pose, sonné, le cou à découvert.": "It lands, stunned, neck exposed.", "Le sol bouillonne devant toi.": "The ground boils in front of you.",
  "Le bouillonnement s'arrête.": "The boiling stops.", "La mâchoire claque à côté de la vitre.": "The jaw snaps beside the glass.",
  "Il reste échoué, le cou à découvert.": "It lies stranded, neck exposed.", "Il replonge.": "It dives back under.", "Il se cabre. Recule.": "It rears. Back off.",
  "L'onde de choc s'éteint devant toi.": "The shockwave dies out in front of you.", "Le cou s'abaisse, à découvert.": "The neck drops, exposed.",
  "La queue se dresse : recule.": "The tail rises: back off.", "Il se ramasse. Charge imminente.": "It gathers itself. Charge incoming.", "Coup de queue.": "Tail strike.",
  "La queue balaie le vide.": "The tail sweeps empty air.", "Il se retourne, le cou offert.": "It turns around, neck offered.", "Feinte.": "Feint.",
  "La charge te frôle.": "The charge grazes you.", "Il s'arrête, essoufflé, le cou à découvert.": "It stops, winded, neck exposed.",
  "dim.": "Sun", "lun.": "Mon", "mar.": "Tue", "mer.": "Wed", "jeu.": "Thu", "ven.": "Fri", "sam.": "Sat", "janv.": "Jan", "févr.": "Feb", "mars": "Mar", "avr.": "Apr",
  "mai": "May", "juin": "Jun", "juil.": "Jul", "août": "Aug", "sept.": "Sep", "oct.": "Oct", "nov.": "Nov", "déc.": "Dec",
  "peu nuageux": "few clouds", "pluie faible": "light rain", "averses": "showers", "brouillard": "fog", "clair": "clear", "couvert": "overcast", "neige": "snow", "nuageux": "cloudy", "orage": "storm", "pluie": "rain",
  "Partie": "Campaign", "Aléatoire": "Random", "Lutteur": "Wrestler", "Colosse": "Colossus", "Volant": "Flyer", "Amphibie": "Amphibian", "Colonie": "Colony", "Hydre": "Hydra",
  "Orang-outan": "Orangutan", "Griffon": "Griffin", "Wyverne": "Wyvern", "Squelette": "Skeleton", "Brasier": "Blaze", "Pustuleux": "Pustulent", "Régénérant": "Regenerator",
  "Salamandre": "Salamander", "Givre": "Frost", "Monstre": "Monster", "Maintenir pour allumer": "Hold to power up", "Maintenir pour rallumer": "Hold to restart",
  "Maintenir : nuit ": "Hold: night ", "Maintenir : revanche": "Hold: rematch", "Palmarès n°": "Hall of Fame #", "Palmarès": "Hall of Fame", "victoires": "victories", "victoire": "victory",
  "nuit": "night", "abattu": "down", "Robot à terre": "Robot down", "reste debout.": "stays standing.", "Initiales": "Initials",
  "Bouclier de garde débloqué : touche G, clic du stick gauche.": "Guard shield unlocked: G key, left stick click.",
  "Poing": "Fist", "Blindage": "Armour", "Refroidissement": "Cooling", "glisser": "swipe", "souris": "mouse", "flèche": "arrow", "Z ou W": "W or Z", "poing": "fist",
  "clic": "click", "espace": "space", "saut": "jump", "Déplacements": "Movement", "Esquive à droite": "Dodge right", "Esquive à gauche": "Dodge left", "Frapper et tirer": "Punch and fire",
  "Frapper": "Punch", "Garde": "Guard", "Marcher": "Walk", "Recul": "Back off", "Sauter": "Jump", "Vannes": "Valves", "eau": "water", "cabine": "cab", "bras": "arms", "jambes": "legs",
  "un jeu KorhoBot": "a KorhoBot game", "Langue": "Language" };
/* 29 nov. 2026 (Mauk Tenieb) : anglais par défaut ; la clé de langue est celle de tout Insert Koin (ik.lang), que la mini-barre règle aussi */
const lireLang = () => { try { return localStorage.getItem("ik.lang") === "fr" ? "fr" : "en"; } catch { return "en"; } };
let LANG = lireLang();
/* trois noms, comme l'enseigne d'Insert Koin : Kabine prédomine, KorhoBot et BotRhogo viennent le brouiller */
const NOM = (() => { const k = new URLSearchParams(location.search).get("kn"); if (["Kabine", "KorhoBot", "BotRhogo"].includes(k)) return k; const r = Math.random(); return r < 0.6 ? "Kabine" : r < 0.8 ? "KorhoBot" : "BotRhogo"; })(); document.title = NOM;
const reEN = new RegExp(Object.keys(EN).sort((a, b) => b.length - a.length).map(k => (/^[A-Za-zÀ-ÿ]/.test(k) ? "(?<![A-Za-zÀ-ÿ])" : "") + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (/[A-Za-zÀ-ÿ]$/.test(k) ? "(?![A-Za-zÀ-ÿ])" : "")).join("|"), "g");
const memoL = new Map();
function L(s) { if (LANG === "fr" || typeof s !== "string" || !/[A-Za-zÀ-ÿ]{2}/.test(s)) return s; let r = memoL.get(s); if (r === undefined) { r = s.replace(reEN, m => EN[m]); if (memoL.size > 3000) memoL.clear(); memoL.set(s, r); } return r; }
{ const P = CanvasRenderingContext2D.prototype, fT = P.fillText, sT = P.strokeText, mT = P.measureText;
  P.fillText = function (t, ...a) { return fT.call(this, L(String(t)), ...a); }; P.strokeText = function (t, ...a) { return sT.call(this, L(String(t)), ...a); }; P.measureText = function (t) { return mT.call(this, L(String(t))); }; }
const ORIG = new WeakMap();
function traduire(n) { if (n.nodeType === 3) { if (!ORIG.has(n)) ORIG.set(n, n.nodeValue); const v = L(ORIG.get(n)); if (n.nodeValue !== v) n.nodeValue = v; return; }
  if (n.nodeType !== 1 || n.tagName === "SCRIPT" || n.tagName === "STYLE") return;
  for (const at of ["aria-label", "placeholder", "alt", "title"]) if (n.hasAttribute(at)) { const k = "data-fr-" + at; if (!n.hasAttribute(k)) n.setAttribute(k, n.getAttribute(at)); n.setAttribute(at, L(n.getAttribute(k))); }
  n.childNodes.forEach(traduire); }
new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(traduire); }).observe(document.body, { childList: true, subtree: true });
document.documentElement.lang = LANG; traduire(document.body);
setInterval(() => { const l = lireLang(); if (l !== LANG) { LANG = l; document.documentElement.lang = LANG; traduire(document.body); requestAnimationFrame(() => teleprompteur(ecran)); } }, 800);

const $ = id => document.getElementById(id);
{ const barre = document.querySelector("#charge i"), fini = () => { const c = $("charge"); if (c && !c.hidden) { if (barre) barre.style.width = "100%"; setTimeout(() => { c.classList.add("parti"); setTimeout(() => c.hidden = true, 700); }, 250); } };
  THREE.DefaultLoadingManager.onProgress = (u, n, t) => { if (barre) barre.style.width = Math.round(n / t * 100) + "%"; };
  THREE.DefaultLoadingManager.onLoad = fini; setTimeout(fini, 15000); }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ================= rendu ================= */
const canvas = $("vue");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(matchMedia("(pointer:coarse)").matches ? 1.5 : 2, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;
const scene = new THREE.Scene();
/* la cabine vit dans sa propre scène, dessinée après le monde, profondeur effacée : rien du dehors ne peut entrer dedans (skill fps-shooter, « view model ») */
const sceneCab = new THREE.Scene(); const racineCab = new THREE.Group(); racineCab.matrixAutoUpdate = false; sceneCab.add(racineCab);
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 4000);
const tactile = matchMedia("(pointer:coarse)").matches;
/* 1er déc. 2026 : la chaîne d'effets dessine dans des images intermédiaires sans anticrénelage (l'option antialias du moteur n'y vaut rien) : multi-échantillonnage ×4 */
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), tactile ? 0.5 : 0.65, 0.5, 0.96);
/* occlusion ambiante (GTAO) : contact des pieds au sol, plis de peau, recoins de la cabine — sur ordinateur seulement */
const passeCab = new RenderPass(sceneCab, camera); passeCab.clear = false; passeCab.clearDepth = true;
let aoPass = null;
if (!tactile) { const ao = new GTAOPass(scene, camera, innerWidth, innerHeight); aoPass = ao; ao.updateGtaoMaterial({ radius: 6, distanceExponent: 1.4, thickness: 4, scale: 1.2 }); ao.blendIntensity = 0.85; composer.addPass(ao); }
composer.addPass(passeCab); composer.addPass(bloom); composer.addPass(new OutputPass());
/* étalonnage de pellicule inversible des années 1970 : ombres froides, hautes lumières chaudes, contraste en S,
   saturation retenue, grain animé, aberration chromatique en bord de cadre, vignettage */
const etalon = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, grain: { value: tactile ? 0.02 : 0.025 } },
  vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader: `uniform sampler2D tDiffuse;uniform float t,grain;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t*61.7)*43758.5453);}
  void main(){vec2 d=vUv-0.5;float r=dot(d,d);vec2 ca=d*r*0.004;
    vec3 c=vec3(texture2D(tDiffuse,vUv+ca).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-ca).b);
    float l=dot(c,vec3(0.2126,0.7152,0.0722));
    c=mix(vec3(l),c,0.82);
    c*=mix(vec3(0.93,0.99,1.06),vec3(1.06,1.0,0.9),smoothstep(0.15,0.75,l));
    c=c*c*(3.0-2.0*c)*0.35+c*0.65;
    c=c*0.96+0.025;
    c*=1.0-r*0.35;
    c+=(h(vUv*vec2(1920.0,1080.0))-0.5)*grain;
    gl_FragColor=vec4(c,1.0);}` });
composer.addPass(etalon);

/* lumière et ciel suivent l'heure réelle du joueur */
const heure = new Date().getHours() + new Date().getMinutes() / 60;
const nuit = heure < 6.5 || heure >= 20.5, crepu = !nuit && (heure < 8.5 || heure >= 17.5);
const cielHaut = new THREE.Color(nuit ? 0x0b1220 : crepu ? 0x3f4a63 : 0x7f95a6);
const cielBas = new THREE.Color(nuit ? 0x26303d : crepu ? 0x8f7a6a : 0x7d7f80);
scene.fog = new THREE.FogExp2(cielBas.clone().lerp(new THREE.Color(0x777777), 0.2), nuit ? 0.0028 : 0.0016);
const hemi = new THREE.HemisphereLight(cielHaut, 0x3a3428, nuit ? 0.6 : 0.85); scene.add(hemi); sceneCab.add(new THREE.HemisphereLight(cielHaut, 0x3a3428, nuit ? 0.6 : 0.85));
const soleil = new THREE.DirectionalLight(crepu ? 0xffb27a : 0xffe2c4, nuit ? 0.25 : crepu ? 1.4 : 1.5);
/* 1er déc. 2026 : contre-jour essayé puis écarté — test à l'aveugle, 3 juges : 18 votes sur 18 pour l'éclairage de face (les façades à contre-jour perdent leur texture photographique) */
soleil.position.set(260, crepu ? 160 : 420, 120); soleil.target.position.set(0, 0, -250); scene.add(soleil, soleil.target);
const soleilCab = soleil.clone(); soleilCab.target = new THREE.Object3D(); sceneCab.add(soleilCab, soleilCab.target); soleilCab.castShadow = !tactile;
Object.assign(soleilCab.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); soleilCab.shadow.mapSize.set(1024, 1024); soleilCab.shadow.bias = -0.0005; soleilCab.shadow.normalBias = 0.02;
const dirSoleil = new THREE.Vector3(260, crepu ? 160 : 420, 120).normalize();
soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); Object.assign(soleil.shadow.camera, { left: -320, right: 320, top: 320, bottom: -320, near: 50, far: 2400 }); soleil.shadow.normalBias = 0.6; soleil.shadow.bias = -0.0008;

/* éclairage d'environnement : panorama HDR réel (Poly Haven, CC0), choisi selon l'heure du joueur */
{
  const pm = new THREE.PMREMGenerator(renderer);
  import(`./tex/${nuit ? "night" : crepu ? "sunset" : "sky"}.exr.js`).then(m => new EXRLoader().load(m.default, t => { t.mapping = THREE.EquirectangularReflectionMapping; scene.environment = sceneCab.environment = pm.fromEquirectangular(t).texture; t.dispose(); }, undefined, () => {})).catch(() => {});
}
/* ================= textures ================= */
const loader = new THREE.TextureLoader();
function tex(nom, rep, repli) {
  const t = loader.load(`tex/${nom}.jpg`, undefined, undefined, () => { const c = repli(); t.image = c; t.needsUpdate = true; });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const toile = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; };
const repliTole = () => toile(256, 256, (g, w, h) => { g.fillStyle = "#56644f"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "0,0,0" : "255,255,255"},${Math.random() * .08})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 1); } });
const repliPeau = () => toile(256, 256, (g, w, h) => { g.fillStyle = "#3a3d32"; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.strokeStyle = `rgba(0,0,0,${Math.random() * .4})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 10, 0, 7); g.stroke(); } });
const repliFacade = () => toile(256, 256, (g, w, h) => { g.fillStyle = "#4a4d50"; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 32) for (let x = 8; x < w; x += 32) { g.fillStyle = Math.random() < (nuit ? .25 : .05) ? "#e9c46a" : "#1d2228"; g.fillRect(x, y, 16, 18); } });
const repliSol = () => toile(256, 256, (g, w, h) => { g.fillStyle = "#26292c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const nrm = (n, r) => { const t = loader.load(`tex/${n}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(r, r); return t; };
const tF = n => tex(n, [2, 2], repliPeau), PEAUX = { hydre: tF("peau_hydre"), griffon: tF("peau_griffon"), orang: tF("peau_orang"), wyverne: tF("peau_wyverne"), drake: tF("peau_drake"), squelette: tF("peau_os"), brasier: tF("peau_lave"), pustule: tF("peau_pustule"), regenere: tF("peau_puslave"), salamandre: tF("peau_elec"), givre: tF("peau_givre") };
const tPeauAmph = tex("peau_amphibie", [2, 2], repliPeau), tPeauCol = tex("peau_colosse", [2, 2], repliPeau), tPeauVol = tex("peau_volant", [2, 2], repliPeau), tPeauColo = tex("peau_colonie", [2, 2], repliPeau);
const tTole = tex("tole", [1, 1], repliTole), tPeau = tex("peau", [2, 2], repliPeau), tFacade = tex("facades", [1, 1], repliFacade), tSol = tex("sol", [60, 60], repliSol);

/* ================= ciel ================= */
{
  const geo = new THREE.SphereGeometry(3000, 32, 16);
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false,
    uniforms: { h: { value: cielHaut }, b: { value: cielBas }, t: { value: 0 }, sd: { value: new THREE.Vector3(260, crepu ? 160 : 420, 120).normalize() }, nuit: { value: nuit ? 1 : 0 } },
    vertexShader: "varying vec3 p;varying vec2 vUv;void main(){p=normalize(position);vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader: "uniform vec3 h;uniform vec3 b;uniform float t;uniform vec3 sd;uniform float nuit;varying vec3 p;float hs(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.0-2.0*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 q){float v=0.0,a=0.5;for(int i=0;i<5;i++){v+=a*ns(q);q*=2.03;a*=0.5;}return v;}void main(){float y=p.y;float k=clamp(y*2.2+0.1,0.0,1.0);vec3 c=mix(b,h,k);float s=max(dot(p,sd),0.0);c+=vec3(1.0,0.75,0.5)*pow(s,40.0)*(1.0-nuit)*0.8+vec3(1.0,0.6,0.35)*pow(s,6.0)*0.25*(1.0-nuit);if(y>0.0){vec2 q=p.xz/(y+0.12)*1.6+vec2(t*0.01,0.0);float n=smoothstep(0.45,0.85,fbm(q));vec3 nc=mix(b*0.9,vec3(1.0,0.85,0.7),0.35*(1.0-nuit));c=mix(c,nc,n*0.75*smoothstep(0.0,0.25,y));}if(nuit>0.5&&y>0.1){float st=step(0.9985,hs(floor(p.xz/(y+0.2)*300.0)));c+=vec3(st)*0.8;}gl_FragColor=vec4(c,1.0);}" });
  const dome = new THREE.Mesh(geo, mat); scene.add(dome); window.__ciel = mat;
  /* jour et crépuscule : panorama photographique (pellicule inversible), répété en miroir pour effacer la couture */
  loader.load(nuit ? "tex/ciel_nuit.jpg" : ["tex/ciel.jpg", "tex/ciel2.jpg", "tex/ciel3.jpg"][Math.floor(Math.random() * 3)], t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(3, 1.7); t.offset.set(0, -0.7);
    /* 1er déc. 2026 (audit externe) : la photo porte sa propre bande de terre sombre sous l'horizon, visible entre les tours lointaines ; le bas du dôme se fond dans la couleur du brouillard */
    t.updateMatrix(); const fogU = { value: new THREE.Color(0x8f7a6a) };
    dome.material = new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false,
      uniforms: { map: { value: t }, uvT: { value: t.matrix }, col: { value: new THREE.Color(crepu ? 0xffffff : 0xd6dde2) }, fc: fogU },
      vertexShader: "uniform mat3 uvT;varying vec2 vUv;varying float py;void main(){vUv=(uvT*vec3(uv,1.0)).xy;py=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader: "uniform sampler2D map;uniform vec3 col;uniform vec3 fc;varying vec2 vUv;varying float py;void main(){vec4 tx=texture2D(map,vUv);vec3 c=tx.rgb*col;float k=smoothstep(0.015,0.09,py);gl_FragColor=vec4(mix(fc,c,k),1.0);\n#include <colorspace_fragment>\n}" });
    dome.material.color = dome.material.uniforms.col.value; dome.userData.fogU = fogU;
    /* 1er déc. 2026 : le brouillard prend la couleur de l'horizon de la photo tirée (bande juste au-dessus de la ligne de terre),
       les tours lointaines se fondent dans le ciel au lieu de s'y découper en aplats gris ; la lumière ambiante suit à moitié */
    try { const im = t.image, W = 64, H = 256, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data, lum = y => { let a = 0; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; a += d[i] + d[i + 1] + d[i + 2]; } return a / W / 3; };
      let sol = Math.round(H * 0.83); for (let y = Math.round(H * 0.6); y < H - 2; y++) if (lum(y) > 3 * lum(y + 2) && lum(y) > 40) { sol = y; break; }
      let r = 0, v = 0, b = 0, n = 0; for (let y = Math.max(0, sol - Math.round(H * 0.06)); y < sol; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; r += d[i]; v += d[i + 1]; b += d[i + 2]; n++; }
      const c = new THREE.Color().setRGB(r / n / 255, v / n / 255, b / n / 255, THREE.SRGBColorSpace).multiply(dome.material.color).multiplyScalar(0.92);
      scene.fog.color.copy(c); dome.userData.fogU.value.copy(c); hemi.color.lerp(c, 0.5); window.__horizon = c.getHexString(); } catch (e) {} });
}
const ciel = window.__ciel;

/* ================= sol et ville ================= */
const batiments = []; let villesRef = null;
/* 1er déc. 2026 : ombre de contact (tache sombre douce) sous le monstre, les voitures et les autobus : ils reposent sur le sol */
const tContact = new THREE.CanvasTexture(toile(128, 128, (g, w) => { const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); d.addColorStop(0, "rgba(0,0,0,.85)"); d.addColorStop(0.55, "rgba(0,0,0,.45)"); d.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
const matContact = new THREE.MeshBasicMaterial({ map: tContact, transparent: true, depthWrite: false, fog: true }), geoContact = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
function ombresSous(im, sx, sz) { const o = new THREE.InstancedMesh(geoContact, matContact, im.count), m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Vector3();
  for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); m4.decompose(p, q, e); p.y = 0.08; m4.compose(p, q, new THREE.Vector3(sx, 1, sz)); o.setMatrixAt(i, m4); } o.frustumCulled = false; o.renderOrder = 1; scene.add(o); return o; }
/* sol : la même dalle tirée à deux échelles et deux angles, mêlées par un masque de grande taille, pour casser la répétition */
const matSol = new THREE.MeshStandardMaterial({ map: tSol, color: 0x8a8884, normalMap: nrm("n_sol", 60), normalScale: new THREE.Vector2(0.7, 0.7), roughness: nuit ? 0.62 : 0.9, envMapIntensity: nuit ? 1.4 : 1 }); /* de nuit, asphalte humide : reflets diffus des lueurs (1er déc. 2026) */
matSol.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `
  vec2 u2 = mat2(0.8, -0.6, 0.6, 0.8) * vMapUv * 0.43 + 0.17;
  float masque = smoothstep(0.35, 0.65, texture2D(map, vMapUv * 0.037 + 0.5).g);
  vec4 sampledDiffuseColor = mix(texture2D(map, vMapUv), texture2D(map, u2), masque) * (0.85 + 0.3 * texture2D(map, vMapUv * 0.011).r);
  diffuseColor *= sampledDiffuseColor;`); };
{
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), matSol);
  sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  const N = 760, box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  const mat = new THREE.MeshStandardMaterial({ map: tFacade, roughness: 0.9, emissiveMap: nuit ? tFacade : null, emissive: nuit ? new THREE.Color(0x553a12) : new THREE.Color(0) });
  /* façades à l'échelle réelle : un panneau d'image = 36 m de large sur 40 m de haut, quelle que soit la taille de l'immeuble */
  mat.onBeforeCompile = sh => {
    sh.vertexShader = "attribute vec2 aVar;\nvarying float vHaut, vToit; varying vec2 vCase;\n" + sh.vertexShader; sh.fragmentShader = "varying float vHaut, vToit; varying vec2 vCase;\n" + sh.fragmentShader;
    const atlas = m => `vec2 uA_${m} = (fract(vMapUv) * 0.994 + 0.003 + vCase) * 0.5; vec4 ${m} = textureGrad(map, uA_${m}, dFdx(vMapUv) * 0.5, dFdy(vMapUv) * 0.5);`;
    sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", atlas("sampledDiffuseColor") + " diffuseColor *= sampledDiffuseColor;\n#include <map_fragment>").replace("#include <map_fragment>", "").replace("#include <emissivemap_fragment>", "#ifdef USE_EMISSIVEMAP\n" + atlas("emC") + " totalEmissiveRadiance *= emC.rgb;\n#endif");
    /* crasse au pied des immeubles, toits en bitume sombre */
    sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(0.0, 8.0, vHaut)) * (vToit > 0.5 ? 0.32 : 1.0);");
    sh.vertexShader = sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
    vec4 wq = modelMatrix * instanceMatrix * vec4(transformed, 1.0); vec3 nq = normalize(mat3(instanceMatrix) * objectNormal);
    vMapUv = abs(nq.y) > 0.5 ? vec2(0.02, 0.02) : vec2((abs(nq.x) > 0.5 ? wq.z : wq.x) / (30.0 + aVar.y * 12.0), wq.y / 40.0) + vec2(aVar.x, floor(aVar.y * 3.0) / 3.0);
    vHaut = wq.y; vToit = nq.y; vCase = vec2(floor(fract(aVar.x * 7.3) * 2.0), floor(fract(aVar.y * 5.1) * 2.0));
    #ifdef USE_EMISSIVEMAP
    vEmissiveMapUv = vMapUv;
    #endif`); };
  const villes = new THREE.InstancedMesh(box, mat, N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  /* toits : édicules en tôle sombre, châteaux d'eau sur pieds */
  const NT = 400, matToit = new THREE.MeshStandardMaterial({ color: 0x3a3833, roughness: 0.85, metalness: 0.2 });
  const toits = new THREE.InstancedMesh(box, matToit, NT), cuveG = new THREE.CylinderGeometry(2.6, 2.6, 4.5, 12); cuveG.translate(0, 2.25, 0);
  const cuves = new THREE.InstancedMesh(cuveG, new THREE.MeshStandardMaterial({ color: 0x4a3c30, roughness: 0.8, metalness: 0.3 }), NT);
  let nToit = 0, nCuve = 0;
  let k = 0, graine = 7, graine2 = 91; const rnd2 = () => (graine2 = (graine2 * 48271) % 2147483647) / 2147483647; const rnd = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  for (let gx = -14; gx <= 14 && k < N; gx++) for (let gz = -14; gz <= 14 && k < N; gz++) {
    const x = gx * 70 + (rnd() - .5) * 6, z = gz * 70 + (rnd() - .5) * 6;   /* rues droites de 20 à 30 m */
    if (gx % 3 === 0 || gz % 3 === 0) continue;              /* boulevards de 90 à 120 m tous les 210 m : le combat se joue entre les immeubles */
    /* 1er déc. 2026 : plus aucun îlot vide — la case autrefois vide reçoit un immeuble bas de 5 à 9 étages, tiré par un hasard séparé : les tours d'origine gardent leur place exacte (test à l'aveugle) */
    if (rnd() < 0.3) { if (k < N) { const w = 30 + rnd2() * 14, d = 30 + rnd2() * 14, h = 16 + rnd2() * 12; p.set(x, 0, z); s.set(w, h, d); q.identity(); m.compose(p, q, s); villes.setMatrixAt(k, m);
        villes.setColorAt(k++, new THREE.Color().setHSL(0.07 + rnd2() * 0.08, 0.05 + rnd2() * 0.08, 0.3 + rnd2() * 0.18)); batiments.push({ x, z, hw: w / 2, hd: d / 2, i: k - 1, j: -1, tombe: false, h0: h, h1: 0 });
        if (nToit < NT) { p.set(x + (rnd2() - .5) * w * 0.4, h, z + (rnd2() - .5) * d * 0.4); s.set(4 + rnd2() * 5, 2.5 + rnd2() * 3, 4 + rnd2() * 5); m.compose(p, q, s); toits.setMatrixAt(nToit++, m); } }
      continue; }
    const bas = false, w = 22 + rnd() * 26, d = 22 + rnd() * 26, h = 18 + Math.pow(rnd(), 2) * 120;
    p.set(x, 0, z); s.set(w, h, d); q.identity();
    const coul = new THREE.Color().setHSL(0.07 + rnd() * 0.08, 0.05 + rnd() * 0.08, 0.26 + rnd() * 0.2);
    m.compose(p, q, s); villes.setMatrixAt(k, m); villes.setColorAt(k++, coul); batiments.push({ x, z, hw: w / 2, hd: d / 2, i: k - 1, j: -1, tombe: false, h0: h, h1: 0 });
    /* gradin en retrait sur un immeuble sur deux, puis édicule technique et château d'eau sur le toit */
    let top = h, tw = w, td = d;
    if (!bas && rnd() < 0.5 && k < N) { tw = w * (0.55 + rnd() * 0.25); td = d * (0.55 + rnd() * 0.25); const h2 = h * (0.15 + rnd() * 0.35); p.set(x, h, z); s.set(tw, h2, td); m.compose(p, q, s); villes.setMatrixAt(k, m); villes.setColorAt(k++, coul); top = h + h2; batiments[batiments.length - 1].j = k - 1; batiments[batiments.length - 1].h1 = h2; }
    if (nToit < NT) { p.set(x + (rnd() - .5) * tw * 0.4, top, z + (rnd() - .5) * td * 0.4); s.set(4 + rnd() * 5, 2.5 + rnd() * 3, 4 + rnd() * 5); m.compose(p, q, s); toits.setMatrixAt(nToit++, m); }
    if (rnd() < 0.35 && nCuve < NT) { p.set(x + (rnd() - .5) * tw * 0.5, top, z + (rnd() - .5) * td * 0.5); s.set(1, 1, 1); m.compose(p, q, s); cuves.setMatrixAt(nCuve++, m); }
  }
  { const av = new Float32Array(N * 2); for (let i = 0; i < N * 2; i++) av[i] = rnd(); box.setAttribute("aVar", new THREE.InstancedBufferAttribute(av, 2)); }
  villes.count = k; scene.add(villes); villesRef = villes; toits.count = nToit; cuves.count = nCuve; scene.add(toits, cuves);
  villes.castShadow = villes.receiveShadow = toits.castShadow = cuves.castShadow = true;
  /* repères d'échelle humaine : lampadaires de 12 m tous les 20 m, voitures, pylônes de 45 m */
  const nL = 94, mGris = new THREE.MeshStandardMaterial({ color: 0x3a3a38, roughness: 0.7, metalness: 0.4 });
  const lampe = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.3, 12, 6).translate(0, 6, 0), mGris, nL);
  const tetes = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.4, 0.6).translate(0.8, 12, 0), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: nuit || crepu ? 0xffc070 : 0x000000, emissiveIntensity: 2 }), nL);
  for (let i = 0; i < nL; i++) { const ax = i % 2, L = ((i >> 1) / (nL / 2) - 0.5) * 1260, cote = (i >> 1) % 2 ? 1 : -1, a = ax ? 0 : Math.PI / 2; m.compose(new THREE.Vector3(ax ? cote * 44 : L, 0, ax ? L : cote * 44), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), cote > 0 ? a + Math.PI : a), new THREE.Vector3(1, 1, 1)); lampe.setMatrixAt(i, m); tetes.setMatrixAt(i, m); }
  scene.add(lampe, tetes);
  /* 1er déc. 2026 (audit externe, gravité 5) : réseau de rues lisible — chaussées sombres, trottoirs de béton surélevés de 18 cm avec bordure, terre-plein planté au milieu des boulevards,
     marquages en tirets tous les 3,5 m ; textures plaquées en coordonnées du monde (une dalle = 12 m) : la largeur d'une voie et la taille d'une voiture donnent l'échelle du monstre */
  { const monde = (couleur, ech, rug) => { const mt = new THREE.MeshStandardMaterial({ map: tSol, color: couleur, roughness: rug });
      mt.onBeforeCompile = sh => { sh.vertexShader = "varying vec2 vWxz;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vWxz = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xz;");
        sh.fragmentShader = "varying vec2 vWxz;\n" + sh.fragmentShader.replace("#include <map_fragment>", `vec4 sampledDiffuseColor = texture2D(map, vWxz / ${ech.toFixed(1)}) * (0.85 + 0.3 * texture2D(map, vWxz / 410.0).r); diffuseColor *= sampledDiffuseColor;`); }; return mt; };
    const plan = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), bloc = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const L = 1500, BV = [], RU = [];
    for (let i = -4; i <= 4; i++) BV.push(i * 210);
    for (let g = -15; g <= 14; g++) { const c = g * 70 + 35; if (Math.abs(c - 210 * Math.round(c / 210)) > 50) RU.push(c); }
    const voies = [], trot = [], mili = [], tirets = [];
    const axe = (c, demi, tr, ns) => { voies.push([c, demi, ns]); trot.push([c - demi - tr / 2, tr, ns], [c + demi + tr / 2, tr, ns]); };
    BV.forEach(c => { axe(c, 18, 8, 0); axe(c, 18, 8, 1); mili.push([c, 4, 0], [c, 4, 1]); for (const o of [5.5, 9, 12.5, 16]) for (const sg of [-1, 1]) tirets.push([c + sg * o, 0], [c + sg * o, 1]); });
    RU.forEach(c => { axe(c, 7, 4, 0); axe(c, 7, 4, 1); tirets.push([c, 0], [c, 1]); });
    const pose = (im, lst, h, y) => { const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(); lst.forEach(([c, w, ns], i) => { m4.compose(ns ? new THREE.Vector3(0, y, c) : new THREE.Vector3(c, y, 0), qq, ns ? new THREE.Vector3(L * 2, h, w) : new THREE.Vector3(w, h, L * 2)); im.setMatrixAt(i, m4); }); im.receiveShadow = true; im.frustumCulled = false; scene.add(im); };
    pose(new THREE.InstancedMesh(plan, new THREE.MeshStandardMaterial({ color: 0x2e2e30, roughness: 0.85 }), voies.length), voies.map(([c, d, ns]) => [c, d * 2, ns]), 1, 0.03);
    pose(new THREE.InstancedMesh(bloc, monde(0xa7a298, 6, 0.95), trot.length), trot, 0.18, 0);
    pose(new THREE.InstancedMesh(bloc, monde(0x4a5236, 8, 1), mili.length), mili, 0.25, 0);
    const PAS = 12, N1 = Math.floor(1200 / PAS), ti = new THREE.InstancedMesh(plan, new THREE.MeshStandardMaterial({ color: 0xb8b4a8, roughness: 0.9, transparent: true, opacity: 0.65 }), tirets.length * N1), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(); let n = 0;
    tirets.forEach(([c, ns]) => { for (let j = 0; j < N1; j++) { const t = -600 + j * PAS; m4.compose(ns ? new THREE.Vector3(t, 0.05, c) : new THREE.Vector3(c, 0.05, t), qq, ns ? new THREE.Vector3(6, 1, 0.3) : new THREE.Vector3(0.3, 1, 6)); ti.setMatrixAt(n++, m4); } });
    ti.count = n; ti.receiveShadow = true; ti.frustumCulled = false; scene.add(ti); }
  /* voitures garées le long des rues, gabarit européen 4,2 × 1,8 m, couleurs de parc automobile réel */
  const NV = 600, voit = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 1.45, 4.2).translate(0, 0.72, 0), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.5 }), NV + 400);
  const COUL = [0x8f8a7c, 0x2a2c2e, 0xb9b3a2, 0x6a3a2c, 0x46566a, 0x7d7a6c, 0x4a5240, 0x9c8c6c, 0x7a4a34]; /* teintes d'époque délavées (audit externe) */
  let nv = 0; for (let tries = 0; nv < NV && tries < 6000; tries++) { const rue = rnd() < 0.5, gx = Math.round((rnd() - .5) * 28), along = (rnd() - .5) * 1960, cote = rnd() < .5 ? -1 : 1;
    const x = rue ? gx * 70 + 35 + cote * 8 : along, z = rue ? along : gx * 70 + 35 + cote * 8; if (false) continue;
    m.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rue ? 0 : Math.PI / 2), new THREE.Vector3(1, 1, 1)); voit.setMatrixAt(nv, m); voit.setColorAt(nv++, new THREE.Color(COUL[Math.floor(rnd() * COUL.length)])); }
  /* 1er déc. 2026 (audit externe : « aucun objet de taille connue ») : voitures et autobus sur les trois boulevards centraux où se joue le combat — garées le long des trottoirs, abandonnées en travers des voies */
  for (const c of [-210, 0, 210]) for (const ns of [0, 1]) for (let t = -560; t <= 560 && nv < NV + 400; t += 7) { if (Math.abs(t - 210 * Math.round(t / 210)) < 26 || Math.abs(t) < 30 && c === 0) continue;
    const r = rnd(); if (r > 0.62) continue; const garee = r < 0.4, cote = rnd() < .5 ? -1 : 1, off = garee ? cote * 16.3 : cote * (4 + rnd() * 11), ang = (ns ? Math.PI / 2 : 0) + (garee ? 0 : (rnd() - .5) * 1.6);
    m.compose(ns ? new THREE.Vector3(t, 0, c + off) : new THREE.Vector3(c + off, 0, t), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang), new THREE.Vector3(1, 1, 1)); voit.setMatrixAt(nv, m); voit.setColorAt(nv++, new THREE.Color(COUL[Math.floor(rnd() * COUL.length)])); }
  voit.count = nv; voit.frustumCulled = false; ombresSous(voit, 3.2, 6.2);
  { const NB = 26, bus = new THREE.InstancedMesh(new THREE.BoxGeometry(2.55, 3.1, 12).translate(0, 1.55, 0), new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.3 }), NB); let nb = 0;
    for (let i = 0; i < 80 && nb < NB; i++) { const c = [-210, 0, 210][Math.floor(rnd() * 3)], ns = rnd() < .5, t = (rnd() - .5) * 1100; if (Math.abs(t - 210 * Math.round(t / 210)) < 30) continue; const off = (rnd() < .5 ? -1 : 1) * (6 + rnd() * 9);
      m.compose(ns ? new THREE.Vector3(t, 0, c + off) : new THREE.Vector3(c + off, 0, t), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (ns ? Math.PI / 2 : 0) + (rnd() - .5) * 0.7), new THREE.Vector3(1, 1, 1)); bus.setMatrixAt(nb, m); bus.setColorAt(nb++, new THREE.Color([0xc9a227, 0x7c8a94, 0xa83a2a, 0xd8d2c0][Math.floor(rnd() * 4)])); }
    bus.count = nb; bus.castShadow = true; bus.frustumCulled = false; scene.add(bus); ombresSous(bus, 4.4, 15); }
  /* arbres d'alignement : tronc et houppier, 9 à 14 m */
  const NA = 720, tronc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.45, 0.75, 5, 6).translate(0, 2.5, 0), new THREE.MeshStandardMaterial({ color: 0x3a2e24, roughness: 0.95 }), NA);
  const houp = new THREE.InstancedMesh((() => { /* houppier en lobes : trois masses soudées, bord déchiqueté, plus sombre dessous */ const g = new THREE.IcosahedronGeometry(1, 2), pa = g.attributes.position, v = new THREE.Vector3(), col = [];
    for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const lobe = 1 + 0.28 * Math.sin(v.x * 4.1 + 1) * Math.sin(v.z * 3.7) + 0.22 * Math.sin(v.y * 5.3 + v.x * 2) + 0.12 * Math.sin(v.x * 13 + v.z * 11 + v.y * 7); v.multiplyScalar(lobe); if (v.y < -0.2) v.y = -0.2 - (v.y + 0.2) * 0.35; pa.setXYZ(i, v.x, v.y, v.z); const k = 0.55 + 0.45 * clamp((v.y + 0.4) / 1.4, 0, 1); col.push(k, k, k); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g.translate(0, 1.1, 0); })(), new THREE.MeshStandardMaterial({ color: 0x2f3a26, roughness: 0.95, vertexColors: true, flatShading: false }), NA);
  let na = 0; for (let tries = 0; na < NA && tries < 4000; tries++) { const gx = Math.round((rnd() - .5) * 28), along = (rnd() - .5) * 1960, x = rnd() < .5 ? gx * 70 + 35 + 12 : along, z = x === along ? gx * 70 + 35 + 12 : along;
    if (false) continue; const hs = 0.8 + rnd() * 0.5; m.compose(new THREE.Vector3(x, 0, z), q.identity(), new THREE.Vector3(hs, hs, hs)); tronc.setMatrixAt(na, m);
    m.compose(new THREE.Vector3(x, 4.2 * hs, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6.3), new THREE.Vector3(3.6 * hs, 3.2 * hs, 3.6 * hs)); houp.setMatrixAt(na++, m); }
  /* arbres d'alignement sur les terre-pleins des boulevards centraux, tous les 14 m */
  for (const c of [-210, 0, 210]) for (const ns of [0, 1]) for (let t = -560; t <= 560 && na < NA; t += 14) { if (Math.abs(t - 210 * Math.round(t / 210)) < 30) continue; const hs = 0.85 + rnd() * 0.4, x = ns ? t : c, z = ns ? c : t;
    m.compose(new THREE.Vector3(x, 0.25, z), q.identity(), new THREE.Vector3(hs, hs, hs)); tronc.setMatrixAt(na, m); m.compose(new THREE.Vector3(x, 4.4 * hs, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6.3), new THREE.Vector3(3.6 * hs, 3.2 * hs, 3.6 * hs)); houp.setMatrixAt(na++, m); }
  tronc.frustumCulled = houp.frustumCulled = false;
  tronc.count = houp.count = na; /* 29 nov. : feuillage hors du calcul d'ombre — 400 houppiers doublaient le coût de la carte d'ombre (mesure : 10 images/s sur Radeon Vega 8) */ scene.add(tronc, houp);
  voit.castShadow = true; scene.add(voit);
  for (const [px, pz] of [[-260, -420], [240, -90]]) { const py = new THREE.Group(); py.position.set(px, 0, pz);
    for (const [ax, az] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 46, 4), mGris); l.position.set(ax * 0.6, 23, az * 0.6); l.rotation.set(az * -0.012, 0, ax * 0.012); py.add(l); }
    const bras = new THREE.Mesh(new THREE.BoxGeometry(22, 0.8, 0.8), mGris); bras.position.y = 38; py.add(bras); const b2 = bras.clone(); b2.position.y = 44; b2.scale.x = 0.7; py.add(b2);
    py.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(py); }
}

/* ================= ruines dans l'arène =================
   level-design : sept carcasses d'immeubles éventrés, obstacles et outils ; game-ai : la charge qui finit dedans assomme le monstre */
const ruines = [];
{ const tR = loader.load("tex/rdc.jpg", t => t.colorSpace = THREE.SRGBColorSpace); tR.wrapS = tR.wrapT = THREE.RepeatWrapping; tR.repeat.set(1, 1.5); const matR = new THREE.MeshStandardMaterial({ map: tR, color: 0xb8b4ac, roughness: 0.92, normalMap: nrm("n_sol", 3) }); let gr = 11; const rr = () => (gr = (gr * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 0; i++) { const a = i / 7 * Math.PI * 2 + 0.3, R = 120 + rr() * 90, x = Math.sin(a) * R, z = -250 + Math.cos(a) * R; if (Math.abs(x) < 35) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const w = 18 + rr() * 10, h = 22 + rr() * 16;
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(w * (1 - k * 0.25), h * (0.55 - k * 0.12), w * (0.9 - k * 0.2)), matR); b.position.set((rr() - .5) * 4, h * (0.27 + k * 0.42) * (1 - k * 0.1), (rr() - .5) * 4); b.rotation.set((rr() - .5) * 0.12, rr() * 3, (rr() - .5) * 0.15); b.castShadow = b.receiveShadow = true; g.add(b); }
    ruines.push({ g, r: w * 0.6, tombe: false, k: 1 }); } }
const mB = new THREE.Matrix4(), pB = new THREE.Vector3(), qB = new THREE.Quaternion(), sB = new THREE.Vector3();
const tRuines = [0, 1, 2].map(i => { const t = loader.load(`tex/ruine${i}.jpg`, x => x.colorSpace = THREE.SRGBColorSpace); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }), carcasses = [];
function effondre(b) { b.tombe = true;
  { const t = tRuines[(b.i * 7) % 3], hC = b.h0 * 0.42, mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, color: 0xbdb8b0 }), g = new THREE.BoxGeometry(b.hw * 2.04, hC, b.hd * 2.04); g.translate(0, hC / 2, 0);
    const c = new THREE.Mesh(g, mat); c.position.set(b.x, 0, b.z); c.rotation.z = (Math.random() - .5) * 0.06; c.castShadow = c.receiveShadow = true; scene.add(c); carcasses.push(c); t.repeat.set(Math.max(1, b.hw / 18), Math.max(1, hC / 36)); } for (const i of [b.i, b.j]) { if (i < 0) continue; villesRef.getMatrixAt(i, mB); mB.decompose(pB, qB, sB); if (i === b.j) sB.y = 0.01; else sB.y *= 0.22; mB.compose(pB, qB, sB); villesRef.setMatrixAt(i, mB); }
  villesRef.instanceMatrix.needsUpdate = true; const c = new THREE.Vector3(b.x, 0, b.z); poussiere(c); poussiere(c.clone().add(new THREE.Vector3(12, 0, 0))); poussiere(c.clone().add(new THREE.Vector3(-12, 0, 8))); Son.joue("effondrement", 1); seisPic(110); J.secousse += 1.5; }
function sortBat(pos, r) { let touche = null; for (const b of batiments) { if (b.tombe) continue; const cx = clamp(pos.x, b.x - b.hw, b.x + b.hw), cz = clamp(pos.z, b.z - b.hd, b.z + b.hd), dx = pos.x - cx, dz = pos.z - cz, d = Math.hypot(dx, dz);
    if (d < r) { if (d > 0.01) { pos.x = cx + dx / d * r; pos.z = cz + dz / d * r; } else { pos.x = b.x + (pos.x > b.x ? b.hw + r : -b.hw - r); } touche = b; } } return touche; }
function majVille() { if (!villesRef || !M) return;
  sortBat(robot.position, 10);
  if (M.type !== "volant" && M.etat !== "mort") { const b = sortBat(M.pos, 16 * monstre.scale.x); if (b && M.etat === "charge") { effondre(b); M.etat = "recul"; M.t = 5; M.faible = 5 * fam().cou; M.vit = 0; ticket("Il charge dans l'immeuble et s'assomme."); } }
}
function majRuines(dt) {
  majVille();
  for (const u of ruines) { if (u.tombe && u.k > 0.22) { u.k = Math.max(0.22, u.k - dt * 0.6); u.g.scale.y = u.k; u.g.rotation.z = (1 - u.k) * 0.15; }
    const rp = u.g.position, e = monstre.scale.x;
    if (M && M.etat !== "mort" && M.type !== "volant") { const dx = M.pos.x - rp.x, dz = M.pos.z - rp.z, d = Math.hypot(dx, dz) || 1, lim = u.r * u.k + 14 * e;
      if (d < lim) { M.pos.x = rp.x + dx / d * lim; M.pos.z = rp.z + dz / d * lim;
        if (M.etat === "charge" && !u.tombe) { u.tombe = true; M.etat = "recul"; M.t = 5; M.faible = 5 * fam().cou; M.vit = 0; Son.joue("effondrement", 1); Son.impact(); poussiere(rp); poussiere(new THREE.Vector3(rp.x + 10, 0, rp.z)); seisPic(100); J.secousse += 1.2; ticket("Il charge dans l'immeuble et s'assomme."); } } }
    const dx = robot.position.x - rp.x, dz = robot.position.z - rp.z, d = Math.hypot(dx, dz) || 1, lim = u.r * u.k + 9;
    if (d < lim) { robot.position.x = rp.x + dx / d * lim; robot.position.z = rp.z + dz / d * lim; } }
}
/* ================= robot du joueur et cabine ================= */
const robot = new THREE.Group(); scene.add(robot);            /* pieds au sol, avant = -z */
const tete = new THREE.Group(); tete.position.set(0, 55, 0); robot.add(tete);
const regard = new THREE.Group(); tete.add(regard); regard.add(camera); camera.position.set(0, 0.12, -0.5); /* œil avancé : la vitre gagne de la place sur le pupitre */
const matTole = new THREE.MeshStandardMaterial({ map: tTole, normalMap: nrm("n_tole", 1), normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.7, metalness: 0.45 });
const matSombre = new THREE.MeshStandardMaterial({ color: 0x2e3729, roughness: 0.8, metalness: 0.3 });
const cab = new THREE.Group(); racineCab.add(cab);
setTimeout(() => cab.traverse(o => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } }), 0);
/* UV à l'échelle réelle : un panneau de tôle mesure 1,6 m sur chaque face, sans étirement */
const boiteUV = (w, h, d, k = 1.6) => { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / k, uv.getY(i) * dims[f][1] / k); } return g; };
const bloc = (w, h, d, x, y, z, mat = matTole, rx = 0) => { const b = new THREE.Mesh(boiteUV(w, h, d), mat); b.position.set(x, y, z); b.rotation.x = rx; cab.add(b); return b; };
/* cabine panoramique : vitre frontale de 6,6 m sur 2,4 m, deux vitres latérales en biais, montants fins d'aluminium.
   Repères (œil en 0 ; 0,12 ; -0,5, regard baissé de 7°) : bas de vitre à 24° sous l'horizon, haut à 27° au-dessus. */
/* 1er déc. 2026 : traverse haute descendue à la limite haute du regard par défaut (vitre visible inchangée en largeur) : la cabine encadre la vue au combat comme au menu */
const W2 = 3.3, HB = -2.05, HH = 0.75, ZF = -3.0, HV = HH - HB, YV = (HH + HB) / 2;
const matAlu = new THREE.MeshStandardMaterial({ color: 0x8d9195, metalness: 1, roughness: 0.34 });
const matAnod = new THREE.MeshStandardMaterial({ color: 0x1d2024, metalness: 0.85, roughness: 0.42 });
const hautCab = []; /* pièces hautes : basses en paysage (cadre visible), remontées de 0,65 m en portrait où le champ vertical est très grand */
hautCab.push(bloc(8.8, 0.5, 0.5, 0, HH + 0.25, ZF));                          /* traverse haute */
hautCab.push(bloc(6.7, 0.07, 0.1, 0, HH + 0.035, ZF + 0.26, matAlu));          /* filet d'aluminium sous la traverse : la cabine se lit au premier regard */
for (let i = -4; i <= 4; i++) hautCab.push(bloc(0.05, 0.05, 0.04, i * 0.8, HH + 0.32, ZF + 0.27, matAlu)); /* têtes de rivets */
hautCab.push(bloc(8.8, 0.35, 6.2, 0, HH + 0.6, -0.2));                        /* toit */
bloc(8.8, 1.8, 0.4, 0, HB - 0.9, ZF - 0.05, matSombre);         /* allège */
bloc(8.8, 0.3, 6.2, 0, -2.6, -0.2, matSombre);                  /* plancher */
for (const sx of [-1, 1]) {
  bloc(0.13, HV + 1.15, 0.2, sx * W2, YV + 0.325, ZF, matAlu);  /* montant avant (assez long pour la traverse remontée du portrait) */
  const dx = 0.9, dz = 1.7, L = Math.hypot(dx, dz), ang = -sx * Math.atan2(dz, dx), cx = sx * (W2 + dx / 2), cz = ZF + dz / 2;
  const bas = bloc(L + 0.1, 1.8, 0.3, cx + sx * 0.1, HB - 0.9, cz, matSombre); bas.rotation.y = ang;
  const haut = bloc(L + 0.1, 0.5, 0.5, cx + sx * 0.1, HH + 0.25, cz); haut.rotation.y = ang; hautCab.push(haut);
  bloc(0.13, HV + 1.15, 0.2, sx * (W2 + dx), YV + 0.325, ZF + dz, matAlu);   /* montant arrière */
  bloc(0.3, 4.4, 4.6, sx * (W2 + dx + 0.15), -0.6, ZF + dz + 2.3);  /* flanc */
  cab.userData["lat" + sx] = { cx, cz, ang, L };
}
bloc(8.8, 4.6, 0.3, 0, -0.4, 2.9); /* cloison arrière : aucune tranche ouverte, même tête tournée à fond sur écran 21:9 */
/* pupitre : un seul écran panoramique dans un cadre d'aluminium anodisé, tourné vers l'œil (31° sous l'horizon, 2 m) */
const TDB_W = 3072, TDB_H = 320, EC_W = 4.7, EC_H = 0.49;
/* définition de la dalle : moitié du dessin (1536 × 160 texels) ; le téléversement de la texture à pleine taille coûtait 55 ms par rafraîchissement sur carte intégrée (Radeon Vega 8, mesure du 30 nov. 2026) */
const TDB_K = 0.5;
const tdb = document.createElement("canvas"); tdb.width = TDB_W * TDB_K; tdb.height = TDB_H * TDB_K; const tg = tdb.getContext("2d");
const tTdb = new THREE.CanvasTexture(tdb); tTdb.colorSpace = THREE.SRGBColorSpace; tTdb.anisotropy = 8; tTdb.generateMipmaps = false; tTdb.minFilter = THREE.LinearFilter;
const ecranTdb = new THREE.Mesh(new THREE.PlaneGeometry(EC_W, EC_H), new THREE.MeshBasicMaterial({ color: 0x0b0d0e, toneMapped: false }));
ecranTdb.position.set(0, -1.62, -2.214); ecranTdb.rotation.x = -0.541; cab.add(ecranTdb);
/* téléphone en portrait : la dalle panoramique se replie en deux rangées (zones 1 à 4 en haut, 5 à 7 en bas), même dessin, mêmes proportions */
const TDB_PW = 1640, tdbP = document.createElement("canvas"); tdbP.width = TDB_PW * TDB_K; tdbP.height = 2 * TDB_H * TDB_K; const tgP = tdbP.getContext("2d");
const tTdbP = new THREE.CanvasTexture(tdbP); tTdbP.colorSpace = THREE.SRGBColorSpace; tTdbP.anisotropy = 8; tTdbP.generateMipmaps = false; tTdbP.minFilter = THREE.LinearFilter;
const GEO_L = ecranTdb.geometry, GEO_P = new THREE.PlaneGeometry(EC_W * TDB_PW / TDB_W, 2 * EC_H); let tdbPortrait = false;
/* pupitre calé en bas du champ de vision, quel que soit le format : il suit le rayon issu de l'œil, à 2,44 m, et reste tourné vers le pilote */
/* regard par défaut sous l'horizon (rad) ; 1er déc. 2026 : abaissé avec le pupitre, qui garde sa place à l'écran — la fenêtre montre le monstre jusqu'aux pieds à courte portée */
const REG_P = 0.6, REG_L = 0.34;
function placeTdb() { const th = Math.min(1.2, (innerHeight > innerWidth ? REG_P : REG_L) + camera.fov * Math.PI / 360 * (tdbPortrait ? 0.42 : 0.85));
  ecranTdb.position.set(0, 0.12 - 2.44 * Math.sin(th), -0.5 - 2.44 * Math.cos(th)); ecranTdb.rotation.x = -(Math.PI / 2 - th) + 0.24;
  /* replié : la dalle entière tient dans la largeur visible, interrupteurs compris */
  const p0 = innerHeight > innerWidth ? REG_P : REG_L, hh = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect), prof = 2.44 * Math.cos(th - p0);
  ecranTdb.scale.setScalar(tdbPortrait ? Math.min(1, 0.94 * prof * Math.tan(hh) / (EC_W * TDB_PW / TDB_W / 2 + 0.1)) : 1);
  /* portrait : le bandeau des armes se cale 8 px au-dessus du bord haut de la dalle, sur tout format */
  const h = document.getElementById("hud"); if (!h) return; if (!tdbPortrait) { h.style.bottom = ""; return; }
  ecranTdb.updateMatrixWorld(true); camera.updateMatrixWorld(true); const v = new THREE.Vector3(0, ecranTdb.geometry.parameters.height / 2, 0).applyMatrix4(ecranTdb.matrixWorld).project(camera);
  const H = canvas.clientHeight || innerHeight, r = canvas.getBoundingClientRect(); h.style.bottom = Math.round(innerHeight - (r.top + (1 - v.y) / 2 * H) + 8) + "px"; }
/* 1er déc. 2026 : pupitre net — la dalle n'est plus une texture 3D (demi-définition, puis rendue à la définition variable de la scène : crénelée) ;
   elle se dessine dans un canevas 2D à la définition native de l'écran, posé chaque image sur les quatre coins projetés de la dalle par une homographie CSS */
const pup = document.createElement("canvas"); pup.id = "pupitre"; pup.setAttribute("aria-hidden", "true");
pup.style.cssText = "position:fixed;left:0;top:0;transform-origin:0 0;pointer-events:none;z-index:0;will-change:transform;visibility:hidden";
canvas.after(pup); const pg2 = pup.getContext("2d"); let pupK = 0.5, pupL = 0;
function homographie(w, h, q) { /* carré (0,0)-(w,h) vers le quadrilatère q (haut gauche, haut droite, bas droite, bas gauche) */
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  let a, b, c = x0, d, e, f = y0, g, hh;
  if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) { a = x1 - x0; b = x3 - x0; d = y1 - y0; e = y3 - y0; g = 0; hh = 0; }
  else { const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, den = dx1 * dy2 - dx2 * dy1;
    g = (sx * dy2 - dx2 * sy) / den; hh = (dx1 * sy - sx * dy1) / den; a = x1 - x0 + g * x1; b = x3 - x0 + hh * x3; d = y1 - y0 + g * y1; e = y3 - y0 + hh * y3; }
  a /= w; d /= w; g /= w; b /= h; e /= h; hh /= h;
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`; }
const _pv = new THREE.Vector3();
function majPupitre() { const P = ecranTdb.geometry.parameters, hw = P.width / 2, hh = P.height / 2, r = canvas.getBoundingClientRect(), q = [];
  for (const [x, y] of [[-hw, hh], [hw, hh], [hw, -hh], [-hw, -hh]]) { _pv.set(x, y, 0.006).applyMatrix4(ecranTdb.matrixWorld).project(camera); if (_pv.z > 1 || _pv.z < -1) { pup.style.visibility = "hidden"; return; } q.push([r.left + (_pv.x + 1) / 2 * r.width, r.top + (1 - _pv.y) / 2 * r.height]); }
  const lw = tdbPortrait ? TDB_PW : TDB_W, lh = tdbPortrait ? 2 * TDB_H : TDB_H, larg = Math.max(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) * (devicePixelRatio || 1);
  const k = clamp(Math.ceil(larg / lw * 8) / 8, 0.25, 1);
  if (k !== pupK || lw !== pupL) { pupK = k; pupL = lw; tdb.width = Math.round(TDB_W * k); tdb.height = Math.round(TDB_H * k); pup.width = Math.round(lw * k); pup.height = Math.round(lh * k); pup.style.width = pup.width + "px"; pup.style.height = pup.height + "px"; if (M) dessineTdb(); }
  pup.style.transform = homographie(pup.width, pup.height, q); pup.style.visibility = ecranTdb.visible ? "visible" : "hidden"; }
function plieTdb(p) { if (p === tdbPortrait) return; tdbPortrait = p; ecranTdb.geometry = p ? GEO_P : GEO_L; 
  ecranTdb.children.forEach(c => { if (c.geometry && c.geometry.type === "PlaneGeometry") c.geometry = ecranTdb.geometry; }); ecranTdb.scale.setScalar(1); }
{ const verre = new THREE.Mesh(new THREE.PlaneGeometry(EC_W, EC_H), new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false }));
  verre.position.z = 0.004; ecranTdb.add(verre);
  const cadre = new THREE.Mesh(boiteUV(EC_W + 0.16, EC_H + 0.14, 0.07), matAnod); cadre.position.z = -0.04; ecranTdb.add(cadre);
  /* tablette usinée sous l'écran, qui rejoint l'allège */
  const tab = new THREE.Mesh(boiteUV(EC_W + 1.2, 0.08, 0.95), matAlu); tab.position.set(0, -EC_H / 2 - 0.09, -0.42); tab.rotation.x = 0.541 + 0.25; ecranTdb.add(tab);
  const joue = new THREE.Mesh(boiteUV(EC_W + 1.2, 0.9, 0.06), matAnod); joue.position.set(0, -0.05, -0.45); joue.rotation.x = -0.2; ecranTdb.add(joue);
  /* deux rangées d'interrupteurs à clapet rouge, de chaque côté de l'écran */
  const clapet = new THREE.MeshStandardMaterial({ color: 0x9e2318, roughness: 0.45, metalness: 0.1 });
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(sx * (EC_W / 2 + 0.3), 0.12 - i * 0.14, 0.02); ecranTdb.add(g);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.03), matAnod); g.add(base);
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.035), clapet); c.position.set(0, 0.035, 0.03); c.rotation.x = -0.6; g.add(c); } }
/* vitres : saleté, coulures, arc d'essuie-glace, reflets */
const matGlace = (() => { const sal = toile(1024, 512, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const a = Math.random() * 0.16; g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 2.2, 0, 7); g.fill(); }
    for (let i = 0; i < 70; i++) { const x = Math.random() * w, y0 = h * (0.45 + Math.random() * 0.55), L = 30 + Math.random() * 120; const gr = g.createLinearGradient(x, y0, x, y0 - L); gr.addColorStop(0, "rgba(255,255,255,0.2)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x, y0 - L, 1.5 + Math.random() * 2, L); }
    const bas = g.createLinearGradient(0, h, 0, h * 0.7); bas.addColorStop(0, "rgba(255,255,255,0.4)"); bas.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = bas; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "destination-out"; g.lineWidth = 170; g.strokeStyle = "rgba(0,0,0,0.75)"; g.beginPath(); g.arc(w * 0.5, h * 1.02, h * 0.66, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.globalCompositeOperation = "source-over"; });
  return new THREE.MeshPhysicalMaterial({ color: 0x8a7c66, roughness: 0.55, metalness: 0, transparent: true, alphaMap: new THREE.CanvasTexture(sal), opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }); })();
const matReflet = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.02, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
{ const glace = new THREE.Mesh(new THREE.PlaneGeometry(2 * W2, HV), matGlace); glace.position.set(0, YV, ZF); cab.add(glace);
  const reflet = new THREE.Mesh(new THREE.PlaneGeometry(2 * W2, HV), matReflet); reflet.position.set(0, YV, ZF - 0.005); cab.add(reflet);
  for (const sx of [-1, 1]) { const u = cab.userData["lat" + sx];
    for (const m of [matGlace, matReflet]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(u.L, HV), m); v.position.set(u.cx, YV, u.cz); v.rotation.y = u.ang; cab.add(v); } } }
/* vitre : teinte et fissures */
const fis = document.createElement("canvas"); fis.width = 1024; fis.height = 512; const fg = fis.getContext("2d");
const tFis = new THREE.CanvasTexture(fis); tFis.colorSpace = THREE.SRGBColorSpace;
const vitre = new THREE.Mesh(new THREE.PlaneGeometry(2 * W2, HV), new THREE.MeshBasicMaterial({ map: tFis, transparent: true, depthWrite: false }));
vitre.position.set(0, YV, ZF - 0.02); cab.add(vitre);
hautCab.forEach(o => o.userData.y0 = o.position.y);
function hauteurCab(portrait) { const dy = portrait ? 0.65 : 0; hautCab.forEach(o => o.position.y = o.userData.y0 + dy); vitre.scale.y = (HV + dy) / HV; vitre.position.y = YV + dy / 2; }
/* pense-bêtes collés dans les coins bas de la vitre */
function postit(txt, x, y, rot, coul) {
  const c = toile(256, 256, (g, w, h) => { g.fillStyle = coul; g.fillRect(0, 0, w, h); g.strokeStyle = "#2b2a18"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath();
    if (txt === "recul") { g.moveTo(128, 50); g.lineTo(128, 200); g.moveTo(70, 145); g.lineTo(128, 205); g.lineTo(186, 145); g.moveTo(60, 40); g.lineTo(196, 40); }
    else { g.arc(128, 128, 70, 0, 7); g.moveTo(98, 128); g.lineTo(158, 128); }
    g.stroke(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  m.position.set(x, y, ZF + 0.03); m.rotation.z = rot; cab.add(m);
}
postit("recul", -2.95, HB + 0.25, -0.05, "#f4e27a"); postit("cou", 2.95, HB + 0.25, 0.06, "#f1b9a6");
/* manettes : elles bougent avec les commandes */
const manche = x => { const g = new THREE.Group(); g.position.set(x, -1.95, -1.05); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.7, 8), matSombre); t.position.y = 0.35; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 10), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 })); p.position.y = 0.75; g.add(t, p); cab.add(g); return g; };
const mancheG = manche(-0.7), mancheD = manche(0.7);
const voyant = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 8), new THREE.MeshStandardMaterial({ color: 0x5a1a14, emissive: 0x000000 }));
voyant.position.set(EC_W / 2 + 0.3, 0.26, 0.03); ecranTdb.add(voyant);
const lampeCab = new THREE.PointLight(0xffd9a0, 1.6, 8); lampeCab.position.set(0, 1.0, -0.9); cab.add(lampeCab);
/* bras du robot, visibles sous la vitre */
const epaules = [], bras = [], oeilB = new THREE.Vector3(), visB = new THREE.Vector3(), cibleB = new THREE.Vector3();
for (const sx of [-1, 1]) {
  const g = new THREE.Group(); g.position.set(sx * 7, -8, -2); tete.add(g);
  const cyl = (r, L, mat) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 18), mat);
  const coude = cyl(2.0, 3.6, matAnod); coude.rotation.z = Math.PI / 2; g.add(coude);
  const av = cyl(2.1, 13, matTole); av.rotation.x = Math.PI / 2; av.position.z = -7.5; g.add(av);
  for (const fz of [-3, -12]) { const fr = cyl(2.35, 1.1, matAnod); fr.rotation.x = Math.PI / 2; fr.position.z = fz; g.add(fr); }
  const blind = new THREE.Mesh(boiteUV(3.9, 0.45, 9.5), matAnod); blind.position.set(0, 1.65, -8); blind.rotation.x = 0.04; g.add(blind);
  for (const vx of [-1, 1]) { const corpsV = cyl(0.42, 7, matSombre), tige = cyl(0.24, 6, matAlu); corpsV.rotation.x = tige.rotation.x = Math.PI / 2;
    corpsV.position.set(vx * 1.95, -0.7, -4.5); tige.position.set(vx * 1.95, -0.7, -10.5); g.add(corpsV, tige); }
  const poignet = cyl(2.05, 1.2, matAnod); poignet.rotation.x = Math.PI / 2; poignet.position.z = -14.6; g.add(poignet);
  const paume = new THREE.Mesh(boiteUV(4.6, 3.8, 3.4), matTole); paume.position.z = -16.9; g.add(paume);
  for (let i = 0; i < 4; i++) { const doigt = new THREE.Mesh(boiteUV(0.85, 1.15, 2.4), matSombre); doigt.position.set(-1.45 + i * 0.97, 0.55, -19.2); doigt.rotation.x = -0.35; g.add(doigt);
    const art = new THREE.Mesh(boiteUV(0.9, 0.5, 0.7), matAlu); art.position.set(-1.45 + i * 0.97, 1.15, -18.4); g.add(art); }
  const pouce = new THREE.Mesh(boiteUV(0.9, 1.0, 2.0), matSombre); pouce.position.set(-sx * 2.2, -0.4, -17.6); pouce.rotation.y = sx * 0.5; g.add(pouce);
  { const f = new THREE.Shape(); f.moveTo(-1.3, 0); f.lineTo(1.3, 0); f.lineTo(1.1, 30); f.lineTo(0, 34); f.lineTo(-1.1, 30); f.lineTo(-1.3, 0);
    const gl = new THREE.ExtrudeGeometry(f, { depth: 0.35, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 1 }); gl.translate(0, 0, -0.17); gl.rotateX(-Math.PI / 2);
    const lame = new THREE.Mesh(gl, new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 1, roughness: 0.22 })); lame.rotation.z = Math.PI / 2; lame.position.set(0, 2.4, -6); lame.scale.z = 0.001; lame.visible = false; g.add(lame); g.lame = lame; }
  g.scale.setScalar(1.2); g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  { const ep = new THREE.Group(); ep.position.set(sx * 8.6, -7.5, 1.8); tete.add(ep);
    const pau = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), matTole); pau.scale.set(1, 0.8, 1.1); pau.position.y = 0.8; ep.add(pau);
    const rot = cyl(2.2, 3.2, matAnod); rot.rotation.z = Math.PI / 2; ep.add(rot);
    const haut = cyl(1.75, 1, matTole), verin = cyl(0.3, 1, matAlu), frette = cyl(2.0, 1.0, matAnod); [haut, verin, frette].forEach(m => { m.castShadow = true; tete.add(m); });
    ep.traverse(o => { if (o.isMesh) o.castShadow = true; }); epaules.push({ ep, haut, verin, frette }); }
  g.userData = { sx, ext: 0, garde: 0, k: epaules.length - 1 }; bras.push(g);
}

/* lance-missiles sur l'épaule droite : caisson de tôle, quatre tubes, ogives visibles */
const pod = new THREE.Group(); pod.position.set(7.2, -2.2, 0.8); tete.add(pod);
{ const caisson = new THREE.Mesh(boiteUV(3.4, 3.0, 4.6), matTole); pod.add(caisson); const bord = new THREE.Mesh(boiteUV(3.6, 3.2, 0.3), matAnod); bord.position.z = -2.35; pod.add(bord); }
const ogives = []; for (let i = 0; i < 4; i++) { const x = (i % 2 - 0.5) * 1.4, y = (Math.floor(i / 2) - 0.5) * 1.3;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16), new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.9 })); tube.rotation.x = Math.PI / 2; tube.position.set(x, y, -2.45); pod.add(tube);
  const og = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 14), new THREE.MeshStandardMaterial({ color: 0x9a3a22, roughness: 0.5, metalness: 0.4 })); og.rotation.x = -Math.PI / 2; og.position.set(x, y, -2.3); pod.add(og); ogives.push(og); }
pod.traverse(o => { if (o.isMesh) o.castShadow = true; });
/* ================= le lutteur quadrupède ================= */
const matPeau = new THREE.MeshStandardMaterial({ map: tPeau, normalMap: nrm("n_peau", 2), normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.55, metalness: 0.05, color: 0xf4f0e4 });
matPeau.onBeforeCompile = sh => {
  sh.vertexShader = "varying vec3 vPosO, vNrmO;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vPosO = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vNrmO = normal;");
  sh.fragmentShader = "varying vec3 vPosO, vNrmO;\n" + sh.fragmentShader.replace("#include <map_fragment>", `vec3 bw = pow(abs(normalize(vNrmO)), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
    vec4 tp = texture2D(map, vPosO.zy / 8.0) * bw.x + texture2D(map, vPosO.xz / 8.0) * bw.y + texture2D(map, vPosO.xy / 8.0) * bw.z; diffuseColor *= tp;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', 'float rim = pow(1.0 - abs(dot(normalize(vNormal), vec3(0.0,0.0,1.0))), 3.0); gl_FragColor.rgb += rim * vec3(0.62, 0.52, 0.40) * 0.55 * (0.4 + 0.6 * smoothstep(-0.2, 0.6, normalize(vNormal).y));\n#include <dithering_fragment>'); };
const monstre = new THREE.Group(); scene.add(monstre);
const corps = new THREE.Group(); monstre.add(corps); let troncM;
const ell = (rx, ry, rz, x, y, z, parent = corps, mat = matPeau) => { const e = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), mat); e.scale.set(rx, ry, rz); e.position.set(x, y, z); parent.add(e); return e; };
/* tronc sculpté : garrot haut, croupe basse, ventre qui pend, peau bosselée */
{
  const g = new THREE.SphereGeometry(1, 96, 64), pa = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pa.count; i++) {
    v.fromBufferAttribute(pa, i); const z = v.z, y = v.y, x = v.x;
    const bosse = Math.exp(-Math.pow((z - 0.5) / 0.22, 2)), croupe = Math.exp(-Math.pow((z + 0.55) / 0.25, 2));
    /* masses musculaires d'après la planche : épaule ronde au-dessus de la patte avant, cuisse au-dessus de l'arrière */
    const epaule = Math.exp(-Math.pow((z - 0.5) / 0.16, 2)) * Math.exp(-Math.pow((y + 0.05) / 0.45, 2)), cuisse = Math.exp(-Math.pow((z + 0.5) / 0.17, 2)) * Math.exp(-Math.pow((y + 0.05) / 0.45, 2));
    let rx = 15 * (1 - 0.3 * z * z) + 3 * bosse + 2 * croupe + 4.5 * epaule + 3.5 * cuisse, ry = 13 * (1 - 0.25 * z * z);
    if (y > 0) ry += 7 * bosse + 3 * croupe; else ry += 3 * (1 - z * z);
    const grain = 0.55 * Math.sin(x * 9 + z * 13) * Math.sin(y * 11 + z * 7) + 0.35 * Math.sin(z * 31 + x * 5);
    pa.setXYZ(i, x * (rx + grain), y * (ry + grain), z * 34);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, matPeau); m.position.set(0, 41, -1); corps.add(m); troncM = m;
}
/* membre effilé : cylindre lissé, rayons haut et bas, renflement musculaire */
function membre(rh, rb, L, parent, y0, mat = matPeau) {
  const g = new THREE.CylinderGeometry(rh, rb, L, 28, 12, false), pa = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const t = 0.5 - v.y / L, bombe = 1 + 0.18 * Math.sin(t * Math.PI) + 0.04 * Math.sin(v.x * 3 + v.z * 2); pa.setXYZ(i, v.x * bombe, v.y, v.z * bombe); }
  g.computeVertexNormals(); g.translate(0, -L / 2, 0); const m = new THREE.Mesh(g, mat); m.position.y = y0; parent.add(m); return m;
}
const cou = new THREE.Group(); cou.position.set(0, 46, 24); corps.add(cou);
{ /* cou d'un seul tenant, deux os : la peau suit la tête sans cassure */
  const base = new THREE.Bone(); base.position.copy(cou.position); base.name = "nb"; cou.name = "nc"; corps.add(base);
  const L = 38, g = new THREE.CylinderGeometry(1, 1, L, 26, 38, false), pa = g.attributes.position, v = new THREE.Vector3(), si = [], sw = [];
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const z = v.y + L / 2 - 14, t = clamp((z + 14) / L, 0, 1);
    const r = (9.5 * (1 - t) + 5.2 * t + 0.8 * Math.exp(-Math.pow((z - 2) / 6, 2))) * (1 + 0.045 * Math.sin(z * 1.5) * (1 - t * 0.6)), /* plis du cou */ bout = z > 19 ? Math.sqrt(Math.max(0.05, 1 - ((z - 19) / 5) ** 2)) : 1;
    pa.setXYZ(i, v.x * r * bout, v.z * r * 0.92 * bout - 0.12 * Math.max(0, z), z); const w = clamp((z + 2) / 16, 0, 1); si.push(0, 1, 0, 0); sw.push(1 - w, w, 0, 0); }
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4)); g.computeVertexNormals();
  const m = new THREE.SkinnedMesh(g, matPeau); m.position.copy(cou.position); m.frustumCulled = false; corps.add(m); corps.updateMatrixWorld(true); m.bind(new THREE.Skeleton([base, cou])); }
const tetM = new THREE.Group(); tetM.position.set(0, 0, 18); cou.add(tetM);
{ const g = new THREE.SphereGeometry(1, 64, 40), pa = g.attributes.position, v = new THREE.Vector3();
  /* tête en coin, d'après la planche : crâne plat, arcade lourde, joues renflées, museau qui plonge */
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const t = Math.max(0, v.z);
    const joue = Math.exp(-Math.pow((v.z + 0.25) / 0.3, 2)) * Math.exp(-Math.pow((v.y + 0.1) / 0.5, 2));
    let x = v.x * (8.6 * (1 - 0.5 * t) + 1.8 * joue), y = v.y * 7 * (1 - 0.45 * t);
    if (v.y > 0) y *= 0.82;
    y += 2.3 * Math.exp(-Math.pow((v.z - 0.18) / 0.16, 2)) * Math.max(0, v.y - 0.2);   /* arcade sourcilière */
    y -= 1.8 * t * t; const ride = 0.25 * Math.sin(v.z * 22) * Math.max(0, v.y);      /* rides du chanfrein */
    pa.setXYZ(i, x, y + ride, v.z * 13.5); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, matPeau); m.position.set(0, 0, 4); tetM.add(m); }
const machoire = new THREE.Group(); machoire.position.set(0, -3, 0); tetM.add(machoire);
ell(6, 2.5, 10, 0, -1.5, 6, machoire);
/* os et cornes en ivoire patiné, comme sur les planches de profil */
const matOs = new THREE.MeshStandardMaterial({ color: 0x8f846c, roughness: 0.75, metalness: 0, normalMap: matPeau.normalMap, normalScale: new THREE.Vector2(0.3, 0.3) });
/* corne recourbée vers l'arrière : trois segments effilés qui s'inclinent l'un après l'autre */
const corne = (x) => { let par = tetM, r = 2.2; const g0 = new THREE.Group(); g0.position.set(x, 5, 1); g0.rotation.set(0.15, 0, x * 0.09); tetM.add(g0); par = g0;
  for (let i = 0; i < 3; i++) { const L = 5.5 - i, c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r, L, 10).translate(0, L / 2, 0), matOs); c.castShadow = true; par.add(c); const nx = new THREE.Group(); nx.position.y = L; nx.rotation.x = 0.38; c.add(nx); par = nx; r *= 0.62; }
  const pt = new THREE.Mesh(new THREE.ConeGeometry(r, 3, 10).translate(0, 1.5, 0), matOs); par.add(pt); };
corne(-4); corne(4);
const cornes = tetM.children.filter(c => c.isGroup && c !== machoire);
const bec = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 16).rotateX(Math.PI / 2).translate(0, -1.5, 21), new THREE.MeshStandardMaterial({ color: 0xc9a43c, roughness: 0.45 })); bec.visible = false; tetM.add(bec);
/* dents en os le long de la mâchoire, visibles quand elle s'ouvre */
for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.6, 6), matOs); d.position.set(sx * (4.6 - i * 0.55), 0.6, 1 + i * 2.2); machoire.add(d); }

const oeil = x => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0x0b0806, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 })); o.position.set(x, 2, 11); tetM.add(o); };
oeil(-4.5); oeil(4.5);
/* plaque dorsale : losange de 8 × 6 m, 0,6 m d'épaisseur, arêtes biseautées (ostéoderme) */
const PLAQUE = (() => { const f = new THREE.Shape(); f.moveTo(0, -1); f.lineTo(3, 1.5); f.lineTo(0.4, 7); f.lineTo(-3, 1.8); f.lineTo(0, -1); const g = new THREE.ExtrudeGeometry(f, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 2 }); g.translate(0, 0, -0.3); g.computeVertexNormals(); return g; })();
const epines = [];
const plaques = []; for (let i = 0; i < 7; i++) { const hh = 8 - Math.abs(i - 3) * 1.1, c = new THREE.Mesh(PLAQUE.clone().scale(hh / 8, hh / 8, 1), matOs); c.rotation.y = Math.PI / 2; c.castShadow = true; c.position.set(0, 51.5 - Math.abs(i - 3) * 0.8, 20 - i * 7); corps.add(c); plaques.push(c);
  const ep = new THREE.Mesh(new THREE.ConeGeometry(1.5, 5.5 - Math.abs(i - 3) * 0.5, 12).translate(0, 2.4, 0), matOs); ep.position.set(0, 50.5 - Math.abs(i - 3) * 0.8, 20 - i * 7); ep.rotation.x = -0.25; ep.castShadow = true; ep.visible = false; corps.add(ep); epines.push(ep); }
/* queue d'un seul tenant : tube effilé à squelette (six os), la peau plie aux articulations */
const queue = []; {
  const L = 54, g = new THREE.CylinderGeometry(1, 1, L, 24, 42, false), pa = g.attributes.position, v = new THREE.Vector3(), si = [], sw = [];
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const d = L / 2 - v.y, t = d / L, r = 9.5 * (1 - 0.9 * t) * (1 + 0.06 * Math.sin(d * 1.3)) + (t > 0.97 ? -0.5 : 0);
    pa.setXYZ(i, v.x * r, v.z * r * 0.82 + 0.8 * t * t * 0, -d); const k = Math.min(4.999, d / 9.6), b = Math.floor(k), w = k - b; si.push(b, b + 1, 0, 0); sw.push(1 - w, w, 0, 0); }
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4)); g.computeVertexNormals();
  const os = []; for (let i = 0; i < 6; i++) { const b = new THREE.Bone(); b.name = "q" + i; b.position.z = i ? -9.6 : 0; if (i) os[i - 1].add(b); os.push(b); }
  const m = new THREE.SkinnedMesh(g, matPeau); m.position.set(0, 42, -24); m.add(os[0]); m.bind(new THREE.Skeleton(os)); m.frustumCulled = false; corps.add(m);
  queue.push(...os.slice(0, 5)); }
/* point faible : le cou */
const pointFaible = new THREE.Mesh(new THREE.SphereGeometry(3.4, 20, 12), new THREE.MeshStandardMaterial({ color: 0x5a2a20, emissive: 0x6e1d16, emissiveIntensity: 0, roughness: 0.25, normalMap: matPeau.normalMap }));
pointFaible.position.set(0, -6.2, 7); cou.add(pointFaible);
/* quatre pattes à deux segments */
const pattes = [];
for (const [x, z, ph] of [[-12, 20, 0], [12, 20, Math.PI], [-12, -18, Math.PI], [12, -18, 0]]) {
  const hanche = new THREE.Group(); hanche.position.set(x, 36, z); corps.add(hanche);
  const genou = new THREE.Group(); genou.position.set(0, -21, 0); hanche.add(genou);
  hanche.name = "h" + pattes.length; genou.name = "g" + pattes.length;
  { /* patte d'un seul tenant, deux os : la peau plie au genou */
    const L = 44, g = new THREE.CylinderGeometry(1, 1, L, 26, 44, false), pa = g.attributes.position, v = new THREE.Vector3(), si = [], sw = [];
    for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const d = L / 2 - v.y - 9, t = clamp(d / 35, 0, 1), dome = d < 0 ? Math.sqrt(Math.max(0.02, 1 - (d / 9) ** 2)) : 1;
      const r = 9 * (1 - t) + 4.3 * t + 2.2 * Math.exp(-Math.pow((d - 4) / 7, 2)) + 1.1 * Math.exp(-Math.pow((d - 21) / 3, 2)) + 0.6 * Math.exp(-Math.pow((d - 27) / 4, 2));
      pa.setXYZ(i, v.x * r * dome, -d, v.z * r * 1.05 * dome); const w = clamp((d - 18) / 6, 0, 1); si.push(0, 1, 0, 0); sw.push(1 - w, w, 0, 0); }
    g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4)); g.computeVertexNormals();
    const m = new THREE.SkinnedMesh(g, matPeau); m.position.copy(hanche.position); m.frustumCulled = false; corps.add(m); monstre.updateMatrixWorld(true); m.bind(new THREE.Skeleton([hanche, genou])); hanche.userData.peau = m; }
  const pied = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), matPeau); pied.scale.set(6, 3, 8); pied.position.set(0, -16, 2); genou.add(pied);
  for (const gx of [-3.5, 0, 3.5]) { const gr = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.5, 8), matOs); gr.rotation.x = Math.PI / 2 + 0.4; gr.position.set(gx, -17, 9); genou.add(gr); }
  pattes.push({ hanche, genou, ph, pied });
}

const ailes = new THREE.Group(); corps.add(ailes); ailes.visible = false;
{ const f = new THREE.Shape(); f.moveTo(0, 0); f.bezierCurveTo(25, 14, 60, 18, 95, 6); f.lineTo(78, -6); f.quadraticCurveTo(66, -2, 58, -14); f.quadraticCurveTo(46, -6, 36, -18); f.quadraticCurveTo(24, -8, 12, -16); f.lineTo(0, -8);
  const tAile = loader.load("tex/aile.jpg", t => t.colorSpace = THREE.SRGBColorSpace); const matAile = new THREE.MeshStandardMaterial({ map: tAile, color: 0xd8ccc0, roughness: 0.65, side: THREE.DoubleSide, normalMap: matPeau.normalMap });
  for (const sx of [1, -1]) { const g = new THREE.Group(); g.position.set(sx * 9, 50, 6); g.scale.set(sx, 1, 1); const m = new THREE.Mesh(new THREE.ShapeGeometry(f, 24), matAile); m.rotation.x = -Math.PI / 2; g.add(m); ailes.add(g); g.userData.sx = sx; } }
monstre.traverse(o => { if (o.isMesh) o.castShadow = true; });
/* ================= squelette : d'après ses trois planches (debout, voûté, à quatre pattes) =================
   tronc remplacé par colonne, cage thoracique et bassin ; membres amincis ; orbites vides où brûlent des flammes bleu, orange et vert */
const SQ = { g: new THREE.Group(), flammes: [] };
{ const mO = new THREE.MeshStandardMaterial({ map: PEAUX.squelette, color: 0xe6dcc4, roughness: 0.6, normalMap: matPeau.normalMap, normalScale: new THREE.Vector2(0.5, 0.5) }); SQ.mat = mO;
  for (let i = 0; i < 16; i++) { const z = 30 - i * 4.2, y = 50 - Math.abs(i - 5) * 0.55 - (i > 10 ? (i - 10) * 1.4 : 0), v = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 3.1, 12), mO); v.rotation.x = Math.PI / 2; v.position.set(0, y, z); SQ.g.add(v);
    const ep = new THREE.Mesh(new THREE.ConeGeometry(1.1, 5, 6), mO); ep.position.set(0, y + 3.6, z - 0.6); ep.rotation.x = -0.5; SQ.g.add(ep); }
  for (let i = 0; i < 9; i++) { const z = 22 - i * 3.6, r = 12.5 - Math.abs(i - 3.5) * 0.9, k = new THREE.Mesh(new THREE.TorusGeometry(r, 1.15, 8, 28, Math.PI * 1.55), mO);
    k.rotation.set(0.18, 0, Math.PI * 0.5 - Math.PI * 0.775); k.scale.set(1.05, 1, 1); k.position.set(0, 47 - r * 0.62, z); SQ.g.add(k); }
  const st = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 24), mO); st.position.set(0, 29.5, 10); st.rotation.x = 0.1; SQ.g.add(st);
  const bassin = new THREE.Mesh(new THREE.TorusGeometry(7.5, 2.6, 10, 24), mO); bassin.position.set(0, 41, -30); bassin.rotation.x = 1.1; bassin.scale.set(1.45, 1, 1); SQ.g.add(bassin);
  for (const sx of [-1, 1]) { const om = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mO); om.scale.set(5, 2.2, 8); om.position.set(sx * 11, 46, 20); om.rotation.z = sx * 0.5; SQ.g.add(om); }
  SQ.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); SQ.g.visible = false; corps.add(SQ.g);
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128; const c = cv.getContext("2d"), gr = c.createRadialGradient(32, 92, 2, 32, 80, 46);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.beginPath(); c.moveTo(32, 2); c.quadraticCurveTo(62, 70, 32, 126); c.quadraticCurveTo(2, 70, 32, 2); c.fill();
  const tf = new THREE.CanvasTexture(cv); tf.colorSpace = THREE.SRGBColorSpace;
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tf, color: [0x4f8cff, 0xff8a2a, 0x58f0a0][k], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    sp.position.set(sx * 4.5, 3, 11.5); sp.visible = false; tetM.add(sp); SQ.flammes.push({ sp, sx, k }); }
  const orb = new THREE.MeshBasicMaterial({ color: 0x050302 }); SQ.orbites = [-1, 1].map(sx => { const o = new THREE.Mesh(new THREE.SphereGeometry(1.9, 12, 10), orb); o.scale.z = 0.5; o.position.set(sx * 4.5, 2, 11.2); o.visible = false; tetM.add(o); return o; }); }
function squeletteActif(on) { SQ.actif = on; SQ.g.visible = on; troncM.visible = !on; SQ.orbites.forEach(o => o.visible = on); SQ.flammes.forEach(f => f.sp.visible = on);
  tetM.children.forEach(o => { if (o.isMesh && o.geometry.type === "SphereGeometry" && o.material.clearcoat) o.visible = !on; });
  pattes.forEach(p => { p.hanche.userData.peau.visible = !on && p.hanche.visible; if (!p.os) { p.os = []; const os = (L, r, par, y0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, L, 12).translate(0, -L / 2, 0), SQ.mat); m.position.y = y0; m.castShadow = true; par.add(m); p.os.push(m);
      const nd = new THREE.Mesh(new THREE.SphereGeometry(r * 1.55, 14, 10), SQ.mat); nd.position.y = y0; par.add(nd); p.os.push(nd); }; os(21, 2.6, p.hanche, 0); os(17, 2.1, p.genou, 0); }
    p.os.forEach(m => m.visible = on); p.pied.material = on ? SQ.mat : matPeau; p.pied.scale.set(on ? 4 : 6, on ? 1.6 : 3, on ? 7 : 8); }); }
function majSquelette(dt, t) { if (!SQ.actif) return;
  for (const f of SQ.flammes) { const ph = t * (7 + f.k * 2.3) + f.sx * 1.7 + f.k * 2, h = 4.5 + 2.2 * Math.sin(ph) + 1.2 * Math.sin(ph * 2.7);
    f.sp.scale.set(2.6 + 0.5 * Math.sin(ph * 1.3), h + f.k * 1.2, 1); f.sp.position.set(f.sx * (4.5 + 0.6 * Math.sin(ph * 0.7) + f.k * 0.5), 3 + h * 0.45 + f.k * 0.6, 11.5 - f.k * 0.8); f.sp.material.opacity = 0.75 - f.k * 0.12; }
  /* tête de marionnette : à-coups brefs, inclinaison sèche */
  if (Math.random() < dt * 0.7) SQ.coup = (Math.random() - 0.5) * 0.5; SQ.coup = (SQ.coup || 0) * Math.exp(-dt * 3); tetM.rotation.z += (SQ.coup - tetM.rotation.z) * Math.min(1, dt * 14); }
/* ================= pouvoirs : bonds, jets (pus, feu, électricité, glace), traces sur la vitre, membres qui repoussent =================
   d'après ses planches : jets photographiés sur fond noir, posés en mode additif ; traces de vitre posées côté extérieur */
const tfx = n => { const t = loader.load("tex/fx/" + n, x => x.colorSpace = THREE.SRGBColorSpace); return t; };
const FX = { pus: ["pus0.jpg", "pus1.jpg", "pus2.jpg"].map(tfx), feu: ["feu0.jpg", "feu1.jpg", "feu2.jpg"].map(tfx), elec: ["elec0.jpg", "elec1.jpg", "elec2.jpg"].map(tfx), glace: ["glace0.jpg", "glace1.jpg", "glace2.jpg"].map(tfx) };
const VT = { pus: 0, givre: 0, elec: 0, suie: 0 }, TRACES = {};
for (const [k, fichiers, add] of [["pus", ["v_pus0.jpg", "v_pus1.jpg"], 1], ["givre", ["v_givre0.jpg", "v_givre1.jpg"], 1], ["elec", ["v_elec0.jpg", "v_elec1.jpg"], 1], ["suie", ["v_suie0.webp", "v_suie1.webp"], 0]]) {
  const tx = fichiers.map(tfx); tx.forEach(t => { t.wrapT = THREE.ClampToEdgeWrapping; });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * W2, HV), new THREE.MeshBasicMaterial({ map: tx[0], transparent: true, opacity: 0, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.position.set(0, YV, ZF - 0.01); m.visible = false; cab.add(m); TRACES[k] = { m, tx }; }
function trace(k, v) { const T = TRACES[k]; if (VT[k] < 0.05) { T.m.material.map = T.tx[Math.floor(Math.random() * T.tx.length)]; T.sx = Math.random() < .5 ? -1 : 1; T.ox = (Math.random() - .5) * 2; T.oy = (Math.random() - .3); } VT[k] = Math.min(1, VT[k] + v); }
function majTraces(dt) { VT.pus = Math.max(0, VT.pus - dt * 0.035); VT.givre = Math.max(0, VT.givre - dt * 0.03); VT.elec = Math.max(0, VT.elec - dt * 0.22); VT.suie = Math.max(0, VT.suie - dt * 0.012);
  for (const k in TRACES) { const m = TRACES[k].m; let o = VT[k]; if (k === "elec") o *= 0.55 + 0.45 * Math.random(); if (k === "givre") o = Math.min(0.8, o * 1.2);
    { const T = TRACES[k], sc = k === "elec" ? 1 : 0.42 + 0.58 * clamp(VT[k] * 1.25, 0, 1); m.scale.set((T.sx || 1) * sc, sc, 1); m.position.set((T.ox || 0) * W2 * (1 - sc), YV + (T.oy || 0) * HV * (1 - sc), ZF - 0.01); }
    m.visible = o > 0.01; m.material.opacity = k === "suie" ? o * 0.7 : o * 0.85; if (k === "suie") m.material.color.setHex(0x6a5644); if (k === "pus") m.material.map.offset.y = (1 - VT.pus) * 0.25; } }
function lavage() { if (VT.pus + VT.suie + VT.givre > 0.1) ticket("Vapeur sur la vitre : rincée, dégivrée."); VT.pus = VT.suie = VT.givre = 0; J.gelR = 0; }
/* jets : quinze sprites du museau vers le point visé au départ ; un pas de côté suffit à l'esquiver */
const lueurMenace = new THREE.PointLight(0xff3a1c, 0, 70, 1.6); tetM.add(lueurMenace); lueurMenace.position.set(0, 2, 20);
const jets = [], lumGorge = new THREE.PointLight(0xffffff, 0, 90, 2); tetM.add(lumGorge); lumGorge.position.set(0, -2, 16);
const COUL = { pus: 0x4dffc0, feu: 0xff7a2a, elec: 0xb9a8ff, glace: 0x9fd8ff };
function lanceJet(type) { const from = tetM.localToWorld(new THREE.Vector3(0, -2, 18)), to = new THREE.Vector3(); camera.getWorldPosition(to);
  const sp = []; for (let i = 0; i < 15; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX[type][i % 3], color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, opacity: 0, rotation: Math.random() * 6.28 })); scene.add(s); sp.push(s); }
  jets.push({ type, t: 0, from, to, sp, len: from.distanceTo(to), fait: false }); if (type === "elec") { Son.dehors("surcharge", 0.8, 0.7); Son.dehors("tonnerre2", 0.5, 1.2); } else if (type === "feu") Son.dehors("v_souffle", 0.9, 0.8); else Son.dehors("vapeur", 0.7, 1.3); }
function majJets(dt) { for (let j = jets.length - 1; j >= 0; j--) { const e = jets[j]; e.t += dt; const v = e.type === "glace" ? 95 : e.type === "elec" ? 260 : 110, front = Math.min(1, e.t * v / e.len), fin = Math.max(0, e.t - e.len / v);
    e.sp.forEach((s, i) => { const u = i / 14 * front; s.position.lerpVectors(e.from, e.to, u); s.position.y += Math.sin(i * 7.1 + e.t * 9) * 1.5 * u; s.position.x += Math.cos(i * 3.3 + e.t * 7) * 1.5 * u;
      const k = (e.type === "elec" ? 30 : 8) + 34 * u; s.scale.set(k * 1.8, k, 1); s.material.rotation += dt * (i % 2 ? 1.5 : -1.2); s.material.opacity = Math.max(0, 0.9 - fin * 2) * (e.type === "elec" ? (Math.random() < .5 ? 1 : 0.2) : 1); });
    if (front >= 1 && !e.fait) { e.fait = true; const c = new THREE.Vector3(); camera.getWorldPosition(c); if (c.distanceTo(e.to) < 13) touche(e.type); else ticket("Le jet passe à côté."); }
    if (fin > 0.5) { e.sp.forEach(s => { scene.remove(s); s.material.dispose(); }); jets.splice(j, 1); } } }
function videJets() { jets.splice(0).forEach(e => e.sp.forEach(x => { scene.remove(x); x.material.dispose(); })); lumGorge.intensity = 0; }
function touche(type) { if (type === "pus") { blesser(0.35); trace("pus", 1); ticket("Pus sur la vitre. Vannes pour rincer."); }
  if (type === "feu") { blesser(0.7); trace("suie", 0.6); J.ch = Math.min(100, J.ch + 25); ticket("Brûlure : la cabine chauffe."); }
  if (type === "elec") { blesser(0.5); trace("elec", 1); J.misT = Math.max(J.misT, 4); J.laserT = Math.max(J.laserT, 3); ticket("Décharge : armes coupées."); }
  if (type === "glace") { blesser(0.5); trace("givre", 0.75); J.gelR = 7; ticket("Givre : jambes ralenties. Vannes pour dégivrer."); } }
const POUV = { brasier: "feu", drake: "feu", wyverne: "feu", squelette: "feu", hydre: "feu", salamandre: "elec", griffon: "elec", volant: "elec", givre: "glace", colosse: "glace", amphibie: "pus", wyrm: "pus", colonie: "pus", pustule: "pus", regenere: "pus", orang: null };
const SANS_BOND = ["volant", "griffon", "wyverne", "amphibie", "wyrm", "colonie", "colosse", "givre", "salamandre"];
function pouvoirs(f) { M.pouvoir = f in POUV ? POUV[f] : [null, "elec", "glace"][Math.floor(Math.random() * 3)];
  M.repousse = f === "regenere" || f === "hydre" || (!["squelette", "wyrm"].includes(f) && M.type !== "volant" && Math.random() < 0.25);
  M.bond = !SANS_BOND.includes(f) || f === "orang"; if (f === "orang") M.bond = true; M.cdJet = 8 + Math.random() * 5; M.cdBond = 6 + Math.random() * 4; M.hpAv = M.hp;
  videJets(); M.prep = 0; pattes.forEach(p => { p.coupe = 0; p.hanche.scale.setScalar(1); }); VT.pus = VT.givre = VT.elec = VT.suie = 0; J.gelR = 0; }
const arc = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX.elec[2], fog: false, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); arc.visible = false; scene.add(arc);
function majPouvoirs(dt) { majTraces(dt); majJets(dt); if (!M || M.etat === "mort") { lumGorge.intensity = 0; return; }
  const dist = Math.hypot(M.pos.x - robot.position.x, M.pos.z - robot.position.z);
  /* jet : 0,9 s de gorge allumée, puis le jet part vers la vitre */
  if (M.pouvoir) { M.cdJet -= dt;
    if (M.prep > 0) { M.prep -= dt; lumGorge.color.setHex(COUL[M.pouvoir]); lumGorge.intensity = 4000 * (1 - M.prep / 0.9); machoire.rotation.x = 0.55; if (M.prep <= 0) { lanceJet(M.pouvoir); lumGorge.intensity = 0; } }
    else if (M.cdJet <= 0 && !M.vol && dist > 45 && dist < 230 && ["rode", "recul"].includes(M.etat)) { M.prep = 0.9; M.cdJet = 9 + Math.random() * 6 - nuitN * 0.4;
      ticket({ pus: "Sa gorge s'allume en vert.", feu: "Sa gorge rougeoie.", elec: "Des arcs courent sur son dos.", glace: "Son souffle gèle l'air." }[M.pouvoir]); } }
  if (M.pouvoir === "elec" && Math.random() < dt * 3) { arc.visible = true; arc.position.copy(monstre.position).add(new THREE.Vector3((Math.random() - .5) * 30, 50 * monstre.scale.y + Math.random() * 8, (Math.random() - .5) * 30)); arc.scale.set(30, 17, 1); arc.material.rotation = Math.random() * 6.28; arc.userData.t = 0.09; }
  if (arc.visible && (arc.userData.t -= dt) <= 0) arc.visible = false;
  /* bond : il se ramasse 0,7 s, puis saute vers toi et retombe à 40 m */
  if (M.bond && !M.vol) { M.cdBond -= dt;
    if (M.cdBond <= 0 && !M.prep && M.etat === "rode" && dist > 75 && dist < 175) { const d = new THREE.Vector3(robot.position.x - M.pos.x, 0, robot.position.z - M.pos.z).normalize();
      M.vol = { t: -0.7, dur: 1.5, from: M.pos.clone(), to: new THREE.Vector3(robot.position.x, 0, robot.position.z).addScaledVector(d, -40) }; M.cdBond = 9 + Math.random() * 6; ticket("Il se ramasse pour bondir."); if (["volant", "griffon", "wyverne", "drake"].includes(M.type)) Son.dehors("ailes", 1, 0.6); else Son.grogne(Son.VOIX[M.forme] ? M.forme : M.type); Son.cri(); } }
  if (M.vol) { const V = M.vol; V.t += dt;
    if (V.t < 0) corps.position.y -= 5 * (1 + V.t / 0.7);
    else { const s = Math.min(1, V.t / V.dur); M.pos.lerpVectors(V.from, V.to, s); M.vit = 0; M.cap = Math.atan2(V.to.x - V.from.x, -(V.to.z - V.from.z));
      monstre.position.set(M.pos.x, 4 * 28 * monstre.scale.y * s * (1 - s), M.pos.z); monstre.rotation.y = -M.cap + Math.PI; corps.rotation.x = -0.35 + 0.7 * s;
      pattes.forEach((p, i) => { p.hanche.rotation.x = i < 2 ? -0.9 : 0.7; p.genou.rotation.x = i < 2 ? 0.4 : 0.9; });
      if (s >= 1) { M.vol = null; corps.rotation.x = 0; J.secousse += 3; Son.impact(); seisPic(120); poussiere(M.pos); pattes.forEach(p => { const q = new THREE.Vector3(); p.pied.getWorldPosition(q); poussiere(q); });
        const dc = Math.hypot(M.pos.x - robot.position.x, M.pos.z - robot.position.z); if (dc < 46 && robot.position.y < 3) { blesser(0.9); J.eq += 0.4 * (Math.random() < .5 ? -1 : 1); } else ticket("Il retombe à côté."); M.etat = "recul"; M.t = 2; M.faible = 2 * fam().cou; } } }
  /* membres qui repoussent : un gros coup (épée, cou, laser, retombée du saut ; seuil 62, au-dessus du poing amélioré, 61) arrache une patte ; elle repousse en douze secondes */
  if (M.repousse) { const perte = (M.hpAv ?? M.hp) - M.hp;
    if (perte >= 62 && !pattes.some(p => p.coupe) && M.type !== "volant" && Math.random() < 0.6) { const p = pattes[Math.floor(Math.random() * 4)]; p.coupe = 1; const q = new THREE.Vector3(); p.hanche.getWorldPosition(q); poussiere(q); etincelles(q, 8); ticket("Patte arrachée. Elle repousse déjà."); }
    pattes.forEach(p => { if (!p.coupe) return; p.coupe += dt; const k = p.coupe < 3 ? 0.22 : Math.min(1, 0.22 + (p.coupe - 3) / 12 * 0.78); p.hanche.scale.setScalar(k); if (k >= 1) { p.coupe = 0; ticket("La patte a repoussé."); } });
    if (pattes.some(p => p.coupe)) M.vit *= Math.pow(0.5, dt); }
  M.hpAv = M.hp; }
/* saut du robot : 1,6 s en l'air, 18 m de haut ; à la retombée, écrase un monstre proche */
function sauter() { if (!peut() || J.sautT > 0 || J.sautCd > 0 || J.ancre) return; J.sautT = 1.6; J.sautCd = 5; J.ch = Math.min(100, J.ch + 12); J.secousse += 1.2; Son.pas(); Son.joue("machine", 0.5, 1.3); }
function majSaut(dt) { J.sautCd = Math.max(0, (J.sautCd || 0) - dt); J.gelR = Math.max(0, (J.gelR || 0) - dt);
  if (!(J.sautT > 0)) return; J.sautT -= dt; const s = clamp(1 - J.sautT / 1.6, 0, 1); robot.position.y = 72 * s * (1 - s);
  if (keys.w) robot.position.addScaledVector(avant(), 9 * dt);
  if (J.sautT <= 0) { robot.position.y = 0; J.secousse += 3; Son.impact(); seisPic(90); poussiere(robot.position);
    if (M && M.etat !== "mort" && Math.hypot(M.pos.x - robot.position.x, M.pos.z - robot.position.z) < 50) { M.hp -= 160 * (1 + prog.amel.pilon); M.flinch = 1; gel = 0.08; plaieVisee(6); if (prog.amel.pilon && M.type !== "volant") { M.etat = "recul"; M.t = Math.max(M.t, 1.5 + prog.amel.pilon); M.faible = Math.max(M.faible, 1.5 + prog.amel.pilon); ticket("Retombée : il chancelle, cou à découvert."); } else ticket("Retombée sur le monstre."); } } }
/* ================= Kerema, en sourdine (Mauk Tenieb, 29 nov. 2026 : signes 1, 3 et 4) =================
   chevalets de pompage qui hochent la tête sur les boulevards, torchères à l'horizon ; plaque émaillée КЕРЕМА et manomètre K dans la cabine */
const PETROLE = { chevalets: [], torches: [], k: 0, kAff: -1 };
{ const acier = new THREE.MeshStandardMaterial({ color: 0x2b2724, roughness: 0.7, metalness: 0.5 }), tete = new THREE.MeshStandardMaterial({ color: 0x5a4a30, roughness: 0.6, metalness: 0.4 });
  let g0 = 11; const r = () => (g0 = (g0 * 16807) % 2147483647) / 2147483647, places = [];
  for (let gx = -12; gx <= 12; gx += 3) for (let gz = -12; gz <= 12; gz += 3) { const x = gx * 70, z = gz * 70, d = Math.hypot(x, z + 250); if (d > 420 && d < 880) places.push([x + (r() - .5) * 20, z + (r() - .5) * 20]); }
  places.sort(() => r() - 0.5).slice(0, 8).forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r() * 6.28; g.scale.setScalar(1.5 + r() * 0.6);
    const b = (w, h, d, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(px, py, pz); o.castShadow = true; g.add(o); return o; };
    b(12, 0.8, 3.4, acier, 0, 0.4, 0); for (const sz of [-1, 1]) { const j = b(0.6, 8, 0.6, acier, 0, 4.2, sz * 1.1); j.rotation.x = sz * 0.14; }
    const fl = new THREE.Group(); fl.position.set(0, 8.2, 0); g.add(fl); const poutre = new THREE.Mesh(new THREE.BoxGeometry(13, 0.9, 0.9), acier); fl.add(poutre);
    const cheval = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 1, 16, 1, false, -0.9, 1.8), tete); cheval.rotation.x = Math.PI / 2; cheval.position.set(6.8, -0.6, 0); fl.add(cheval);
    const tige = b(0.15, 7, 0.15, acier, 7.6, 3.6, 0); const contre = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.7, 14), acier); contre.rotation.x = Math.PI / 2; contre.position.set(-5, 2.8, 0); g.add(contre);
    scene.add(g); PETROLE.chevalets.push({ fl, tige, ph: r() * 6.28, v: 0.7 + r() * 0.4 }); });
  for (let i = 0; i < 4; i++) { const a = -1.9 + i * 1.25 + r() * 0.4, d = 1500 + r() * 400, x = Math.sin(a) * d, z = -250 - Math.cos(a) * d;
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.8, 70, 8), acier); mat.position.set(x, 35, z); scene.add(mat);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX.feu[i % 3], blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, rotation: Math.PI / 2 }));
    f.position.set(x, 88, z); f.scale.set(26, 46, 1); scene.add(f); PETROLE.torches.push({ f, ph: r() * 9 }); } }
/* 1er déc. 2026 : la lueur des torchères éclaire la ville en contre-jour — liseré orange sur le monstre, les toits et les façades tournées vers l'horizon ; nulle en plein jour */
const lueurTorches = new THREE.DirectionalLight(0xff8a3c, nuit ? 1.1 : crepu ? 0.35 : 0); lueurTorches.position.set(0, 140, -1900); lueurTorches.target.position.set(0, 0, -250); scene.add(lueurTorches, lueurTorches.target); const lueurT0 = lueurTorches.intensity;
/* 1er déc. 2026 (Mauk Tenieb) : symbole Kerema orthodoxe — le porte-clé même du motel d'Insert Koin (kave/a/porte-cle*.webp), suspendu par son anneau à la traverse haute,
   balancé par les mouvements du robot ; tirage identique à Insert Koin (hasard pur sans remise, cycles de quatre, jamais deux fois le même signe de suite, état partagé « ik.cle ») ;
   le manomètre K quitte la vitre où il flottait et se fixe sur un bras au coin du pupitre, cadran redessiné pour se lire */
const MOTK = ["", "-a", "-b", "-c"];
function tirerCle() { let s = null; try { s = JSON.parse(localStorage.getItem("ik.cle") || "null"); } catch (e) {}
  if (!s || !s.sac || !s.sac.length) s = { sac: [0, 1, 2, 3], d: s && s.d != null ? s.d : -1 };
  const ok = s.sac.filter(i => i !== s.d), n = ok[Math.floor(Math.random() * ok.length)]; s.sac.splice(s.sac.indexOf(n), 1); s.d = n;
  try { localStorage.setItem("ik.cle", JSON.stringify(s)); } catch (e) {} return n; }
{ const src = `../insertkoin/kave/a/porte-cle${MOTK[tirerCle()]}.webp`;
  const tC = new THREE.TextureLoader().load(src); tC.colorSpace = THREE.SRGBColorSpace; tC.anisotropy = 8;
  const H = 0.56, W = H * 251 / 863, cle = new THREE.Mesh(new THREE.PlaneGeometry(W, H).translate(0, -H / 2 - 0.09, 0), new THREE.MeshStandardMaterial({ map: tC, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.35, metalness: 0.25 }));
  const crochet = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: 0x3a3631, metalness: 0.8, roughness: 0.4 }));
  crochet.position.y = 0.03; crochet.scale.y = 0.13; const pend = new THREE.Group(); pend.add(cle, crochet); pend.position.set(-0.9, HH - 0.03, ZF + 0.45); pend.userData.y0 = pend.position.y; hautCab.push(pend); cab.add(pend);
  cle.castShadow = true; PETROLE.pend = { cle, crochet, g: pend, a: 0, v: 0, b: 0, vb: 0, c0: null, p0: null };
  /* médaillon du manomètre : le signe tiré, découpé dans l'émail du porte-clé */
  const im = new Image(); im.onload = () => { PETROLE.glyphe = im; PETROLE.kAff = -1; }; im.src = src;
  const mc = document.createElement("canvas"); mc.width = mc.height = 256; PETROLE.mc = mc; PETROLE.mt = new THREE.CanvasTexture(mc); PETROLE.mt.colorSpace = THREE.SRGBColorSpace; PETROLE.mt.anisotropy = 8;
  const mano = new THREE.Mesh(new THREE.CircleGeometry(0.11, 48), new THREE.MeshStandardMaterial({ map: PETROLE.mt, roughness: 0.25 }));
  const bague = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.011, 10, 48), new THREE.MeshStandardMaterial({ color: 0x9a7a4a, metalness: 0.85, roughness: 0.28 }));
  const bras = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.09, 0.012), new THREE.MeshStandardMaterial({ color: 0x2c2a27, metalness: 0.7, roughness: 0.45 }));
  ecranTdb.add(bras, mano, bague); PETROLE.mano = mano; PETROLE.bague = bague; PETROLE.bras = bras; }
/* manomètre et porte-clé suivent le format : manomètre au coin supérieur droit du pupitre, porte-clé au tiers gauche de la largeur visible */
function placeKerema(asp) { if (!PETROLE.pend) return; const p = ecranTdb.geometry.parameters, x = p.width / 2 - 0.14, y = p.height / 2 + 0.13;
  PETROLE.mano.position.set(x, y, 0.02); PETROLE.bague.position.set(x, y, 0.02); PETROLE.bras.position.set(x, p.height / 2 + 0.04, 0.012);
  const hf = Math.atan(Math.tan(camera.fov * Math.PI / 360) * asp), d = 0.5 - (ZF + 0.45); PETROLE.pend.g.position.x = -Math.min(1.1, (asp < 1.25 ? 0.36 : 0.55) * d * Math.tan(hf));
  /* portrait : la traverse remonte hors champ, la chaînette s'allonge d'autant et le porte-clé reste à hauteur d'œil */
  const ext = asp < 1.25 ? 1.05 : 0; PETROLE.pend.cle.position.y = -ext; PETROLE.pend.crochet.scale.y = 0.13 + ext; }
function dessineMano() { const g = PETROLE.mc.getContext("2d"), v = PETROLE.k, c = 128;
  g.clearRect(0, 0, 256, 256); g.fillStyle = "#efe6cc"; g.beginPath(); g.arc(c, c, 126, 0, 7); g.fill();
  g.strokeStyle = "#b23a2a"; g.lineWidth = 14; g.beginPath(); g.arc(c, c, 96, Math.PI * 0.75 + 0.8 * Math.PI * 1.5, Math.PI * 2.25); g.stroke();
  g.strokeStyle = "#1a1612"; g.lineCap = "round"; for (let i = 0; i <= 20; i++) { const a = Math.PI * 0.75 + i / 20 * Math.PI * 1.5, maj = i % 5 === 0; g.lineWidth = maj ? 8 : 4; g.beginPath(); g.moveTo(c + Math.cos(a) * 112, c + Math.sin(a) * 112); g.lineTo(c + Math.cos(a) * (maj ? 84 : 98), c + Math.sin(a) * (maj ? 84 : 98)); g.stroke(); }
  const gl = PETROLE.glyphe; if (gl && gl.complete && gl.naturalWidth) { g.save(); g.beginPath(); g.arc(c, c + 52, 30, 0, 7); g.clip(); g.drawImage(gl, 62, 205, 128, 170, c - 30, c + 52 - 40, 60, 80); g.restore(); g.strokeStyle = "#8a6a3a"; g.lineWidth = 3; g.beginPath(); g.arc(c, c + 52, 30, 0, 7); g.stroke(); }
  const a = Math.PI * 0.75 + v * Math.PI * 1.5; g.strokeStyle = "#0d0b09"; g.lineWidth = 9; g.beginPath(); g.moveTo(c - Math.cos(a) * 18, c - Math.sin(a) * 18); g.lineTo(c + Math.cos(a) * 100, c + Math.sin(a) * 100); g.stroke();
  g.fillStyle = "#0d0b09"; g.beginPath(); g.arc(c, c, 14, 0, 7); g.fill(); g.fillStyle = "#9a7a4a"; g.beginPath(); g.arc(c, c, 6, 0, 7); g.fill(); PETROLE.mt.needsUpdate = true; }
let pompeT = 1;
/* 1er déc. 2026 (Mauk Tenieb) : le porte-clé est un vrai pendule — masse au bout d'une chaînette, gravité, inertie, frottement ; il subit chaque accélération réelle
   de la cabine (pas, virages, impulsion et réception du saut, chute et roulis), reçoit les chocs dans le sens du coup, bute contre la vitre */
const _pM = new THREE.Matrix4(), _pQ = new THREE.Quaternion(), _pQi = new THREE.Quaternion(), _pV = new THREE.Vector3(), _pD = new THREE.Vector3(), _pB = new THREE.Vector3(), _pS = new THREE.Vector3(), _bas = new THREE.Vector3(0, -1, 0);
function penduleCle(dt) { const P = PETROLE.pend; if (!P || !(dt > 0)) return;
  tete.updateWorldMatrix(true, false); _pM.multiplyMatrices(tete.matrixWorld, cab.matrix); _pM.decompose(_pB, _pQ, _pS); _pQi.copy(_pQ).invert();
  const sc = _pS.x, piv = _pV.set(P.g.position.x, P.g.position.y, P.g.position.z).applyMatrix4(_pM).clone(), L = (0.37 - P.cle.position.y) * sc, g = 9.81 * sc;
  if (!P.x || P.piv.distanceTo(piv) > 4 * sc) { P.x = piv.clone().addScaledVector(_bas, L); P.xp = P.x.clone(); P.piv = piv.clone(); P.sh = J.secousse || 0; }
  /* choc : impulsion proportionnelle à la hausse de la secousse, dirigée du monstre vers le robot, un peu vers le haut */
  const ds = (J.secousse || 0) - P.sh; P.sh = J.secousse || 0;
  if (ds > 0.2 && M) { const d = _pD.set(robot.position.x - M.pos.x, 0, robot.position.z - M.pos.z); if (d.lengthSq() < 1e-6) d.set(Math.random() - .5, 0, Math.random() - .5); d.normalize();
    d.x += (Math.random() - .5) * 0.8; d.z += (Math.random() - .5) * 0.8; d.y = 0.35; d.normalize().multiplyScalar(Math.min(2.6, (ds - 0.1) * 0.6) * sc); P.xp.addScaledVector(d, -Math.min(dt, 0.05)); }
  const n = Math.min(12, Math.ceil(dt / 0.008)), h = dt / n, amort = Math.exp(-0.7 * h), p0 = P.piv.clone();
  for (let k = 1; k <= n; k++) { const pv = p0.clone().lerp(piv, k / n), v = _pD.copy(P.x).sub(P.xp).multiplyScalar(amort); P.xp.copy(P.x); P.x.add(v); P.x.y -= g * h * h;
    /* chaînette tendue ; butée contre la vitre (vers l'avant) et contre le plafond */
    const loc = _pB.copy(P.x).sub(pv).applyQuaternion(_pQi).normalize();
    if (loc.z < -0.6) loc.z = -0.6; if (loc.y > -0.25) loc.y = -0.25; loc.normalize();
    P.x.copy(loc).applyQuaternion(_pQ).multiplyScalar(L).add(pv); }
  P.piv.copy(piv);
  P.g.quaternion.setFromUnitVectors(_bas, _pB.copy(P.x).sub(piv).applyQuaternion(_pQi).normalize()); }
function majPetrole(dt, t) { penduleCle(dt); for (const c of PETROLE.chevalets) { const a = Math.sin(t * c.v + c.ph) * 0.3; c.fl.rotation.z = a; c.tige.position.y = 3.6 + a * 8; }
  lueurTorches.intensity = lueurT0 * (0.88 + 0.12 * Math.sin(t * 5.3) * Math.sin(t * 2.2));
  for (const f of PETROLE.torches) { const k = 0.75 + 0.25 * Math.sin(t * 7 + f.ph) * Math.sin(t * 3.1 + f.ph * 2); f.f.scale.set(24 + 6 * k, 40 + 14 * k, 1); f.f.material.opacity = 0.65 + 0.35 * k; }
  if (J && mode === "combat") { PETROLE.k = Math.min(1, Math.max(0, PETROLE.k + (J.frappeT > 0 ? dt * 0.9 : 0) + (J.laserC > 0 ? dt * 0.6 : 0) - dt * 0.04)); pompeT -= dt; if (pompeT <= 0) { pompeT = 1.6 + Math.random() * 0.3; Son.pompe(); } }
  if (Math.abs(PETROLE.k - PETROLE.kAff) > 0.01) { PETROLE.kAff = PETROLE.k; dessineMano(); } }
/* ================= wyrm : corps de serpent sans pattes =================
   tube de 140 m recalculé à chaque image le long du chemin parcouru par la tête (follow-the-leader) ; ondulation croissante vers la queue */
const WY = { S: 64, R: 14, L: 140, pts: [], actif: false };
{ const g = new THREE.BufferGeometry(), nv = (WY.S + 1) * (WY.R + 1), idx = [];
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
  const uv = new Float32Array(nv * 2); for (let i = 0; i <= WY.S; i++) for (let j = 0; j <= WY.R; j++) { const k = i * (WY.R + 1) + j; uv[k * 2] = j / WY.R * 2; uv[k * 2 + 1] = i / WY.S * WY.L / 9; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  for (let i = 0; i < WY.S; i++) for (let j = 0; j < WY.R; j++) { const a = i * (WY.R + 1) + j, b = a + WY.R + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setIndex(idx); const tW = loader.load("tex/peau_wyverne.jpg", t => t.colorSpace = THREE.SRGBColorSpace); tW.wrapS = tW.wrapT = THREE.RepeatWrapping;
  WY.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tW, color: 0xa8b0a0, roughness: 0.45, normalMap: nrm("n_peau", 1), normalScale: new THREE.Vector2(0.7, 0.7) }));
  WY.mesh.frustumCulled = false; WY.mesh.castShadow = true; WY.mesh.visible = false; scene.add(WY.mesh);
  WY.tete = new THREE.Group(); scene.add(WY.tete); WY.tete.visible = false; }
const wA = new THREE.Vector3(), wB = new THREE.Vector3(), wT = new THREE.Vector3(), wN = new THREE.Vector3(), wBi = new THREE.Vector3(), wQ = new THREE.Quaternion(), wS = new THREE.Vector3();
function wyrmActif(on) { WY.actif = on; WY.mesh.visible = WY.tete.visible = on; WY.pts.length = 0; if (!on && WY.etat === undefined) { WY.etat = false; return; }
  if (on === WY.etat) return; WY.etat = on;
  corps.traverse(o => { if (!o.isMesh || o === pointFaible) return; if (on) { o.userData.vis0 = o.visible; o.visible = false; } else if (o.userData.vis0 !== undefined) o.visible = o.userData.vis0; });
  if (on && !WY.tete.children.length) { const h = tetM.clone(true), im = tetM.children.indexOf(machoire); h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.scale.set(1, 1, 1);
    h.traverse(o => { if (o.isMesh) { o.visible = o.userData.vis0 ?? true; if (o.material === matPeau) o.material = WY.mesh.material; } if (o.isSprite) o.visible = false; }); SQ.orbites.forEach((x, k) => { const c = h.children[tetM.children.indexOf(x)]; if (c) c.visible = false; });
    h.children.forEach((c, k) => { if (tetesHydre.includes(tetM.children[k]) || bec === tetM.children[k] || (cornes.includes(tetM.children[k]))) c.visible = false; }); WY.tete.add(h); WY.mach = h.children[im]; } }
function majWyrm(dt, t) { if (!WY.actif) return; const e = monstre.scale.x;
  tetM.updateWorldMatrix(true, false); tetM.matrixWorld.decompose(wA, wQ, wS); WY.tete.position.copy(wA); WY.tete.quaternion.copy(wQ); WY.tete.scale.copy(wS); WY.mach.rotation.x = machoire.rotation.x;
  /* chemin : un point tous les 2 m, du cou vers l'arrière */
  const cou0 = new THREE.Vector3(0, -2, -10).applyQuaternion(wQ).multiplyScalar(e).add(wA);
  if (WY.pts.length && WY.pts[0].distanceTo(cou0) > 30) WY.pts.length = 0;
  if (!WY.pts.length || WY.pts[0].distanceTo(cou0) > 2) { WY.pts.unshift(cou0.clone()); if (WY.pts.length > 200) WY.pts.length = 200; } else WY.pts[0].copy(cou0);
  const arr = new THREE.Vector3(0, 0, -1).applyQuaternion(wQ); arr.y = 0; arr.normalize(); while (WY.pts.length < 2) WY.pts.push(cou0.clone().addScaledVector(arr, 6));
  const pos = WY.mesh.geometry.attributes.position, nor = WY.mesh.geometry.attributes.normal, L = WY.L * e;
  const ech = s => { let d = s * L; for (let i = 0; i < WY.pts.length - 1; i++) { const l = WY.pts[i].distanceTo(WY.pts[i + 1]); if (d <= l) return wB.copy(WY.pts[i]).lerp(WY.pts[i + 1], d / l); d -= l; }
    const n = WY.pts.length, a = WY.pts[n - 1], b = WY.pts[n - 2], dir = wB.copy(a).sub(b).normalize(); return wB.copy(a).addScaledVector(dir, d); };
  for (let i = 0; i <= WY.S; i++) { const s = i / WY.S, c = ech(s).clone(), c2 = ech(Math.min(1, s + 1 / WY.S)).clone();
    wT.copy(c2).sub(c); if (wT.lengthSq() < 1e-6) wT.set(0, 0, 1); wT.normalize(); wBi.crossVectors(wT, new THREE.Vector3(0, 1, 0)).normalize(); if (wBi.lengthSq() < 0.1) wBi.set(1, 0, 0); wN.crossVectors(wBi, wT).normalize();
    const r = Math.max(0.6, 8.5 * e * (1 - 0.9 * Math.pow(s, 1.4)) * (1 + 0.05 * Math.sin(s * 60)));
    const ond = Math.sin(s * 9 - t * 3.2) * 4 * e * Math.min(1, s * 3) * (0.4 + Math.min(1, M.vit / 12)); c.addScaledVector(wBi, ond); const hs = Math.min(1, s / 0.14); c.y = Math.max(r * 0.75, WY.pts[0].y * (1 - hs * hs * (3 - 2 * hs)) + r * 0.75 * hs * hs * (3 - 2 * hs)); /* corps couché au sol, seul le cou se dresse */
    for (let j = 0; j <= WY.R; j++) { const a = j / WY.R * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = i * (WY.R + 1) + j, nx = wBi.x * ca + wN.x * sa, ny = wBi.y * ca + wN.y * sa * 0.85, nz = wBi.z * ca + wN.z * sa;
      pos.setXYZ(k, c.x + nx * r, c.y + ny * r, c.z + nz * r); nor.setXYZ(k, nx, ny, nz); } }
  pos.needsUpdate = nor.needsUpdate = true; WY.mesh.geometry.computeBoundingSphere();
}
/* ================= animation procédurale (skill game-feel) =================
   couche visuelle seule, posée après la simulation : elle ne touche ni les collisions ni la visée */
const torse = corps.children.find(c => c.isMesh), AN = { capAv: 0, queueV: 0, queueA: 0, sq: 0, sqV: 0, etatAv: "", teteY: 0, teteX: 0 };
const vT = new THREE.Vector3(), vM = new THREE.Vector3();
function animer(dt, t) { if (!M || dt <= 0) return; const vivant = M.etat !== "mort"; majWyrm(dt, t); majSquelette(dt, t); majPetrole(dt, t); Son.majCiel(dt, PETROLE.k);
  /* tête : suit la cabine avec retard, angles bornés */
  tete.getWorldPosition(vT); tetM.getWorldPosition(vM); const loc = vT.clone(); monstre.worldToLocal(loc); const tl = vM.clone(); monstre.worldToLocal(tl);
  const dx = loc.x - tl.x, dz = loc.z - tl.z, dy = loc.y - tl.y, yaw = clamp(Math.atan2(dx, dz), -0.6, 0.6), pitch = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.45, 0.35);
  AN.teteY = lerp(AN.teteY, vivant ? yaw : 0, 1 - Math.exp(-2.5 * dt)); AN.teteX = lerp(AN.teteX, vivant ? pitch : 0, 1 - Math.exp(-2 * dt));
  tetM.rotation.set(AN.teteX, AN.teteY, 0, "YXZ");
  /* anticipation et relâchement : ressort amorti vers la cible d'écrasement (dépassement voulu) */
  if (M.etat !== AN.etatAv) { if (M.etat === "charge") AN.sqV += 2.6; if (M.etat === "recul" && AN.etatAv === "charge") AN.sqV -= 1.6; AN.etatAv = M.etat; }
  const cibleSq = M.etat === "menace" ? -0.07 : 0; AN.sqV += ((cibleSq - AN.sq) * 90 - AN.sqV * 11) * dt; AN.sq += AN.sqV * dt;
  const souffle = vivant ? Math.sin(t * (M.etat === "menace" ? 5 : 1.1)) * (M.etat === "menace" ? 0.012 : 0.018) : 0;
  if (torse) torse.scale.set(1 - AN.sq * 0.4, 1 + AN.sq + souffle, 1 - AN.sq * 0.5);
  /* roulis au rythme des pas */
  if (vivant && M.type !== "volant") corps.rotation.z = Math.sin(M.gait * Math.PI * 2) * 0.035 * clamp(M.vit / 15, 0.2, 1);
  /* mâchoire : claque pendant la menace */
  if (vivant && M.etat === "menace") machoire.rotation.x = 0.25 + Math.abs(Math.sin(t * 9)) * 0.35;
  /* queue : traîne dans les virages (ressort sur la vitesse de rotation) */
  const tourne = wrapA(M.cap - AN.capAv) / dt; AN.capAv = M.cap; AN.queueV += ((-clamp(tourne, -2, 2) * 0.35 - AN.queueA) * 20 - AN.queueV * 6) * dt; AN.queueA += AN.queueV * dt;
  queue.forEach((g, i) => { g.rotation.y += AN.queueA * (0.6 + i * 0.25); });
  /* hydre : chaque cou cherche la cabine avec son propre retard, se détend pendant la charge */
  tetesHydre.forEach((g, i) => { if (!g.visible) return; const k = 1.2 + i * 0.35, lance = M.etat === "charge" ? Math.max(0, Math.sin(t * 3 + i)) * 0.35 : 0;
    g.rotation.y = lerp(g.rotation.y, AN.teteY * 0.8 + Math.sin(t * 0.9 + i * 1.7) * 0.18, 1 - Math.exp(-k * dt)); g.rotation.x = lerp(g.rotation.x, AN.teteX * 0.6 + lance + Math.sin(t * 0.7 + i) * 0.12, 1 - Math.exp(-k * dt)); });
}
/* poussière sous les pas */
const srgb = t => { t.colorSpace = THREE.SRGBColorSpace; return t; };
const tPous = srgb(new THREE.CanvasTexture(toile(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(120,105,88,0.5)'); r.addColorStop(1, 'rgba(120,105,88,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })));
const nuages = [];
const tEtin = srgb(new THREE.CanvasTexture(toile(32, 32, g => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,230,160,1)'); r.addColorStop(0.4, 'rgba(255,150,40,0.8)'); r.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); })));
/* 29 nov. 2026 (Mauk Tenieb : « de vraies fumées, épaisses et réalistes ») : quatre volutes peintes au bruit fractal — bourgeons de chou-fleur, bords effilochés, ventre plus sombre que le sommet — pour la vapeur, les traînées de missiles et la poussière */
const FUMEES = (() => { const N = 256, hash = (x, y, k) => { const h = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return h - Math.floor(h); };
  const vn = (x, y, k) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, k), b = hash(xi + 1, yi, k), c = hash(xi, yi + 1, k), d = hash(xi + 1, yi + 1, k); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y, k) => { let t = 0, a = 0.5, f = 1; for (let o = 0; o < 5; o++) { t += a * vn(x * f, y * f, k + o); a *= 0.5; f *= 2.03; } return t; };
  return [0, 1, 2, 3].map(k => { const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), im = g.createImageData(N, N), lobes = [];
    for (let i = 0; i < 9; i++) { const a = hash(i, k, 9) * 6.28, r = 0.08 + hash(i, k, 3) * 0.2; lobes.push([0.5 + Math.cos(a) * r, 0.52 + Math.sin(a) * r * 0.8, 0.16 + hash(i, k, 5) * 0.14]); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N, Y = y / N; let m = 0; for (const [lx, ly, lr] of lobes) { const d = Math.hypot(X - lx, Y - ly) / lr; m = Math.max(m, 1 - d * d); }
      const n = fbm(X * 6, Y * 6, k * 7), bord = Math.max(0, 1 - Math.pow(Math.hypot(X - 0.5, Y - 0.5) / 0.5, 3)), dens = Math.max(0, Math.min(1, m * 1.5 - (1 - n) * 0.6)) * bord, al = Math.pow(dens, 1.3);
      const lum = 0.55 + 0.45 * (1 - Y) + (n - 0.5) * 0.5, i4 = (y * N + x) * 4; im.data[i4] = im.data[i4 + 1] = im.data[i4 + 2] = Math.max(0, Math.min(255, lum * 235)); im.data[i4 + 3] = al * 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }); })();
const fumee = (couleur, opa) => new THREE.SpriteMaterial({ map: FUMEES[Math.floor(Math.random() * 4)], color: couleur, transparent: true, depthWrite: false, opacity: 0, rotation: Math.random() * 6.28 });
const tVap = srgb(new THREE.CanvasTexture(toile(64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(235,235,230,0.55)'); r.addColorStop(1, 'rgba(235,235,230,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })));
const etins = [];
function etincelles(pos, n = 18, teinte = 0xffffff) { for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tEtin, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: teinte })); sp.position.copy(pos); sp.scale.setScalar(2.5 + Math.random() * 2); sp.userData = { v: new THREE.Vector3((Math.random() - .5) * 40, Math.random() * 30, (Math.random() - .5) * 40), t: 0, d: 0.7 + Math.random() * 0.5 }; scene.add(sp); etins.push(sp); } }
let vapT = 0;
function vapeur() { vapT -= 1 / 60; if (vapT > 0) return; vapT = 0.06; const sp = new THREE.Sprite(fumee(0xeceae4)); const p = new THREE.Vector3((Math.random() - .5) * 4, -1.5, -3.4); tete.localToWorld(p); sp.position.copy(p); sp.scale.setScalar(2.2); sp.userData = { v: new THREE.Vector3((Math.random() - .5) * 3, 4 + Math.random() * 3, (Math.random() - .5) * 2), t: 0, d: 2.8, vap: true, s0: 2.2, g: 1.8 + Math.random(), o0: 0.85, rot: (Math.random() - .5) * 0.8 }; scene.add(sp); etins.push(sp); }
function poussiere(pos) { for (let i = 0; i < 4; i++) { const sp = new THREE.Sprite(fumee(0x8f7f6a)); sp.material.fog = true; sp.position.set(pos.x + (Math.random() - .5) * 8, 3, pos.z + (Math.random() - .5) * 8); sp.scale.setScalar(8); sp.userData.v = 0; scene.add(sp); nuages.push(sp); } }
/* ================= son ================= */
const Son = {
  ctx: null, g: null, vol: 0.6,
  init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.maitre = this.ctx.createGain(); this.maitre.gain.value = this.vol; const lim = this.ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.15; this.maitre.connect(lim); lim.connect(this.ctx.destination);
    /* bus séparés (skill audio-design) : effets, ambiance ; l'ambiance baisse sous les impacts (ducking), un limiteur garde la crête sous -1 dBTP */
    this.g = this.ctx.createGain(); this.g.gain.value = 0.5; this.g.connect(this.maitre); this.amb = this.ctx.createGain(); this.amb.gain.value = 0.6; this.amb.connect(this.maitre); this.vitre(); this.ronron(); this.charger(); } catch (e) { this.ctx = null; } },
  /* échantillons réels, domaine public, Internet Archive (son/SOURCES.txt) ; la synthèse reste en secours */
  buf: {}, NOMS: ["laser", "charge", "tonnerre0", "tonnerre1", "tonnerre2", "metal0", "metal1", "metal2", "metal3", "cabine", "cri", "vapeur", "alarme", "effondrement", "v_dragon0", "v_dragon1", "v_souffle", "v_bete0", "v_bete1", "v_alligator", "v_mastodon", "v_lion", "v_siffle", "v_arbre", "v_mutant0", "v_mutant1", "ailes", "puits", "puits1", "lointain", "machine", "surcharge", "valve0", "valve1", "corne", "radio", "champ", "throb", "guerre"],
  charger() { this.NOMS.forEach(n => fetch(`son/${n}.mp3`).then(r => r.arrayBuffer()).then(a => this.ctx.decodeAudioData(a)).then(b => { this.buf[n] = b; if (n === "cabine") this.joue("cabine", 0.5, 1, true, this.amb); if (this.LITS[n]) this.lit(n); }).catch(() => {})); },
  joue(n, g = 1, rate = 1, boucle = false, bus = null) { const b = this.buf[n]; if (!this.ctx || !b) return false; const s = this.ctx.createBufferSource(), a = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; s.loop = boucle; a.gain.value = g; s.connect(a); a.connect(bus || this.g);
    if (!bus && g > 0.7 && this.amb) { const t = this.ctx.currentTime; this.amb.gain.cancelScheduledValues(t); this.amb.gain.setTargetAtTime(0.25, t, 0.03); this.amb.gain.setTargetAtTime(0.6, t + 0.6, 0.4); }
    s.start(); return true; },
  un(base, n, g, rate) { return this.joue(base + Math.floor(Math.random() * n), g, rate * (0.92 + Math.random() * 0.16)); },
  ton(f, d, type = "sine", g = 0.4, gl = 0) { if (!this.ctx) return; const t = this.ctx.currentTime, o = this.ctx.createOscillator(), a = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (gl) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + gl), t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(this.g); o.start(t); o.stop(t + d + .05); },
  bruit(d, fr, g = 0.3, q = 1) { if (!this.ctx) return; const n = Math.floor(this.ctx.sampleRate * d), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), a = this.ctx.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = fr; f.Q.value = q; a.gain.value = g; s.connect(f); f.connect(a); a.connect(this.g); s.start(); },
  ronron() { if (!this.ctx) return; const o = this.ctx.createOscillator(), a = this.ctx.createGain(); o.type = "sawtooth"; o.frequency.value = 38; a.gain.value = 0.035; const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 120; o.connect(f); f.connect(a); a.connect(this.g); o.start(); },
  pas() { if (Math.random() < 0.45) this.articule(); this.ton(48, 0.7, "sine", 0.8, -18); this.bruit(0.5, 180, 0.5, 0.7); this.bruit(0.15, 2500, 0.05); },
  pasMonstre(k) { if (!this.dehors("tonnerre" + (Math.random() * 3 | 0), 0.95 * k, 0.7)) { this.ton(36, 0.9, "sine", 0.6 * k, -10); this.bruit(0.4, 120, 0.4 * k, 0.6); } },
  vanne() { if (!this.joue("vapeur", 0.8)) this.bruit(1.2, 2600, 0.35, 0.8); },
  relais() { this.bruit(0.05, 3200, 0.35, 2); },
  /* 29 nov. 2026 (Mauk Tenieb) : sous le ronflement, le battement lent d'une pompe — à la limite de l'audible */
  pompe() { if (!this.ctx) return; this.ton(34, 0.34, "sine", 0.11, -6); setTimeout(() => this.ton(29, 0.46, "sine", 0.08, -6), 300); },
  coup() { this.ton(70, 0.5, "triangle", 0.5, -35); if (!this.un("metal", 4, 1, 0.7)) this.bruit(0.35, 700, 0.6, 0.8); },
  impact() { this.ton(40, 1.1, "sawtooth", 0.4, -12); if (!(this.un("metal", 4, 1, 0.55) && this.un("tonnerre", 3, 0.8, 1.1))) { this.bruit(0.9, 380, 0.7, 0.6); this.bruit(0.3, 4000, 0.1); } },
  cri() { if (M && this.voix(this.VOIX[M.forme] ? M.forme : M.type, M.type === "colosse" ? 1.25 : 1)) return; if (!this.joue("cri", 1, 0.9 + Math.random() * 0.2)) { [130, 137, 196].forEach((f, i) => this.ton(f, 1.8, "sawtooth", 0.18, -80 - i * 10)); this.bruit(1.6, 600, 0.25, 0.5); } },

  /* 29 nov. 2026 — enregistrements CC0 et domaine public d'Internet Archive (son/SOURCES.txt).
     Tout ce qui vient de dehors passe par la vitre : passe-bas puis réverbe de ville (réponse impulsionnelle synthétique, 2,8 s). */
  vitre() { const c = this.ctx, lp = c.createBiquadFilter(), cv = c.createConvolver(), sec = c.createGain(), hum = c.createGain(), n = c.sampleRate * 2.8, ir = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2) * (i < c.sampleRate * 0.012 ? 0 : 1); }
    cv.buffer = ir; lp.type = "lowpass"; lp.frequency.value = 2400; lp.Q.value = 0.4; this.ext = c.createGain(); this.ext.gain.value = 0.9; this.ext.connect(lp); lp.connect(sec); lp.connect(cv); cv.connect(hum); sec.gain.value = 0.8; hum.gain.value = 0.35; sec.connect(this.maitre); hum.connect(this.maitre); this.lpVitre = lp; },
  /* lits permanents : réacteur du robot, champ pétrolifère (à la limite de l'audible), bataille lointaine */
  LITS: { throb: [0.16, "amb", 0.8], champ: [0.07, "amb", 0.85], guerre: [0.05, "ext", 0.7] }, lits: {},
  lit(n) { const [g, bus, r] = this.LITS[n], c = this.ctx, s = c.createBufferSource(), a = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.buf[n]; s.loop = true; s.playbackRate.value = r; f.type = "lowpass"; f.frequency.value = n === "champ" ? 700 : 4000; a.gain.value = g; s.connect(f); f.connect(a); a.connect(bus === "ext" ? this.ext : this.amb); s.start(0, Math.random() * this.buf[n].duration); this.lits[n] = a; },
  dehors(n, g = 1, rate = 1) { return this.joue(n, g, rate * (0.94 + Math.random() * 0.12), false, this.ext); },
  /* voix par famille : deux couches (voix, sous-octave pour la masse), hauteur selon la taille */
  VOIX: { colonie: ["v_bete1", "v_siffle"], amphibie: ["v_alligator", "v_siffle"], volant: ["v_dragon0", "v_dragon1"], lutteur: ["v_lion", "v_mastodon"], colosse: ["v_mastodon", "v_bete0"], hydre: ["v_siffle", "v_dragon1"], griffon: ["v_dragon0", "v_lion"], orang: ["v_lion", "v_bete0"], wyrm: ["v_siffle", "v_arbre"], drake: ["v_dragon1", "v_bete0"], wyverne: ["v_dragon0", "v_siffle"], squelette: ["v_mutant0", "v_arbre"], salamandre: ["v_siffle", "v_souffle"], regenere: ["v_mutant1", "v_bete1"], brasier: ["v_souffle", "v_dragon1"], pustule: ["v_mutant1", "v_alligator"], givre: ["v_bete0", "v_arbre"] },
  voix(type, k = 1) { const v = this.VOIX[type] || this.VOIX.colosse, a = v[Math.random() * v.length | 0], r = (0.62 + Math.random() * 0.14) / Math.max(0.8, k);
    if (!this.dehors(a, 1, r)) return false; this.dehors(a, 0.55, r * 0.5); if (Math.random() < 0.4) this.dehors("cri", 0.35, 0.85); return true; },
  grogne(type) { const v = this.VOIX[type] || this.VOIX.colosse; this.dehors(v[Math.random() * v.length | 0], 0.32, 0.5 + Math.random() * 0.1); },
  radio() { if (!this.buf.radio || !this.ctx) return; const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(), t = c.currentTime, d = 1.1 + Math.random() * 0.8; s.buffer = this.buf.radio; f.type = "bandpass"; f.frequency.value = 1700; f.Q.value = 1.6; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(0.35, t + 0.03); a.gain.setValueAtTime(0.35, t + d - 0.08); a.gain.linearRampToValueAtTime(0, t + d); s.connect(f); f.connect(a); a.connect(this.g); s.start(t, Math.random() * (this.buf.radio.duration - d), d); this.relais(); },
  articule() { this.joue("valve" + (Math.random() * 2 | 0), 0.22, 0.55 + Math.random() * 0.25); },
  /* événements lointains : cornes de port, puits qui éclate (le Kerema), barrage d'artillerie */
  ciel: 25, majCiel(dt, k) { if (!this.ctx) return; this.ciel -= dt; if (this.lits.champ) this.lits.champ.gain.value = 0.04 + 0.1 * k; if (this.ciel > 0) return; this.ciel = 30 + Math.random() * 50; const r = Math.random();
    if (r < 0.4) this.dehors("corne", 0.45, 0.8); else if (r < 0.7) this.dehors("puits1", 0.3 + 0.3 * k, 0.6); else this.dehors("lointain", 0.4, 0.8); },
  bip() { this.ton(880, 0.12, "square", 0.1); },
  charge() { if (!this.joue("charge", 0.9)) { this.ton(160, 0.45, "sawtooth", 0.16, 1400); this.ton(320, 0.45, "sine", 0.1, 1800); } },
  laser() { if (this.joue("laser", 1)) return; this.ton(118, 0.8, "square", 0.22, -30); this.ton(236, 0.8, "sawtooth", 0.08, -60); this.bruit(0.8, 3200, 0.25, 0.9); this.bruit(0.25, 300, 0.5, 0.7); }
};

{ const pm = Son.pasMonstre.bind(Son), cr = Son.cri.bind(Son), retard = () => M ? Math.hypot(M.pos.x - robot.position.x, M.pos.z - robot.position.z) / 343 * 1000 : 0;
  Son.pasMonstre = k => setTimeout(() => pm(k), retard()); Son.cri = () => setTimeout(cr, retard()); }
/* ================= état du jeu ================= */
const keys = {};
let nuitN = 1;
let mode = "allumage", J, M, tickets = [], seis = [], fissures = [];
/* points de vie par type, réglés au joueur simulé : volant ×2,5 (19 s → visé 50 s), amphibie et colonie ×1,6 */
/* progression : stockée dans le navigateur ; chaque victoire offre une amélioration au choix (3 niveaux par système) */
const AMEL = { poing: ["Poing", "+25 % de dégâts par niveau"], blindage: ["Blindage", "−12 % de chocs par niveau"], refroid: ["Refroidissement", "−15 % de chaleur par niveau"], missiles: ["Missiles", "+2 tubes, −2 s de rechargement"], laser: ["Laser", "−0,8 s de rechargement, +60 m de portée"], lame: ["Lame", "un coup de moins pour la déployer, +8 s"], pilon: ["Pilon", "retombée de saut : dégâts ×2, ×3, ×4 ; le monstre chancelle, cou à découvert"] };
/* 1er déc. 2026 : lame et pilon s'ajoutent aux offres dès la 5e victoire ; la progression continue au-delà des 15 premiers niveaux */
const AMEL_TARD = { lame: 5, pilon: 5 };
let prog = { victoires: 0, amel: { poing: 0, blindage: 0, refroid: 0, missiles: 0, laser: 0, lame: 0, pilon: 0 }, parties: [], palmares: [] };
try { const p = JSON.parse(localStorage.getItem("cabine-prog") || "null"); if (p) prog = Object.assign(prog, p, { amel: Object.assign(prog.amel, p.amel || {}) }); } catch (e) {}
const sauver = () => { try { localStorage.setItem("cabine-prog", JSON.stringify(prog)); } catch (e) {} };
const chaud = v => v * (1 - 0.15 * prog.amel.refroid), bouclier = () => prog.victoires >= 3, nbMis = () => 4 + 2 * prog.amel.missiles;
/* 1er déc. 2026 — courbe régulière : PV de base ×1,12 par nuit, dégâts ×1,07, vitesse +8 % (plafond ×1,8) ; coefficients de type calés pour qu'après les correctifs de volant (×0,65), amphibie (×0,6) et colonie (×0,25) chaque type pèse 1 à 1,05 : la difficulté du volant vient de son vol, plus de ses PV */
const PV = { lutteur: 1, colosse: 1.05, volant: 1.6, amphibie: 1.7, colonie: 4.2 };
const DIFF = n => Math.pow(1.12, n - 1), DIFF_DG = n => Math.pow(1.07, n - 1), DIFF_VIT = n => Math.min(1.8, 1 + (n - 1) * 0.08);
/* hydre : cous supplémentaires en tube, tête clonée, nombre tiré entre 2 et 6 */
const tetesHydre = [];
function prepareHydre() { if (tetesHydre.length) return;
  /* d'après la planche : cous longs, fins, en S, effilés vers la tête ; chaque tête reprend crâne, mâchoire et yeux de la tête principale */
  const morceaux = tetM.children.filter(c => c.isMesh && c !== pointFaible);
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(), cote = i % 2 ? 1 : -1, rang = (i + 1) >> 1, L = 1 + rang * 0.18;
    const courbe = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(cote * 5, 16 * L, 4), new THREE.Vector3(cote * 9, 34 * L, 2), new THREE.Vector3(cote * 13, 48 * L, 12), new THREE.Vector3(cote * 14, 52 * L, 24)]);
    const TU = 48, RA = 14, geo = new THREE.TubeGeometry(courbe, TU, 1, RA), pa = geo.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let a = 0; a <= TU; a++) { const u = a / TU, r = THREE.MathUtils.lerp(5.2, 2.1, Math.pow(u, 0.8)) * (1 + 0.06 * Math.sin(u * 40)); courbe.getPointAt(u, c);
      for (let b = 0; b <= RA; b++) { const k = a * (RA + 1) + b; v.fromBufferAttribute(pa, k).sub(c).multiplyScalar(r).add(c); pa.setXYZ(k, v.x, v.y, v.z); } }
    geo.computeVertexNormals(); const tube = new THREE.Mesh(geo, matPeau); tube.castShadow = true; g.add(tube);
    const fin = courbe.getPointAt(1), dir = courbe.getTangentAt(1), h = new THREE.Group(); morceaux.forEach(m => h.add(m.clone()));
    h.scale.setScalar(0.42); h.position.copy(fin).addScaledVector(dir, 2); h.lookAt(h.position.clone().add(dir)); g.add(h);
    g.position.set(cote * (4 + rang * 2.2), 40, 16 - rang * 5); g.rotation.z = -cote * 0.1 * rang; corps.add(g); tetesHydre.push(g); } }
/* modèles sculptés (Hunyuan3D 2.1, d'après les planches lutteur, colosse, hydre) : maillage unique, lié à l'ossature procédurale
   — chaque os du modèle suit une articulation existante (tronc, cou, tête, mâchoire, cinq vertèbres de queue, hanches, genoux) ; poids par distance aux segments */
/* options par planche : tête à droite sur la planche (retourne), échelle, pattes absentes */
const MODELES = Object.fromEntries(["lutteur", "colosse", "hydre", "amphibie", "drake", "griffon", "wyverne", "wyrm", "squelette", "volant", "salamandre", "regenere", "orang", "givre", "pustule", "brasier"].map(id => [id, "modeles/" + id + ".bin"]));
const OPT_M = { volant: { retourne: true, echelle: 0.62 }, salamandre: { retourne: true }, brasier: { retourne: true }, regenere: { retourne: true }, wyrm: { pattes: false } }, MOD = {}, HANCHES0 = pattes.map(p => p.hanche.position.clone()), COU0 = cou.position.clone();
let modeleVu = null, cachesM = [];
async function chargeModele(id) { const b = await fetch(MODELES[id]).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }); const h = new DataView(b), nv = h.getUint32(0, true), ni = h.getUint32(4, true);
  const lo = [0, 1, 2].map(i => h.getFloat32(8 + i * 4, true)), k = [0, 1, 2].map(i => h.getFloat32(20 + i * 4, true)), q = new Uint16Array(b.slice(32, 32 + nv * 6)), pos = new Float32Array(nv * 3);
  for (let i = 0; i < nv * 3; i++) pos[i] = lo[i % 3] + q[i] * k[i % 3];
  { let hy = 0; for (let i = 1; i < nv * 3; i += 3) hy = Math.max(hy, pos[i]); const o = OPT_M[id] || {}, e = (o.echelle || 1) * Math.min(1, 62 / hy); for (let i = 0; i < nv; i++) { let x = pos[i * 3], z = pos[i * 3 + 2]; if (o.retourne) { x = -x; z = -20 - z; } pos[i * 3] = x * e; pos[i * 3 + 1] *= e; pos[i * 3 + 2] = (z - 52) * e + 52; } }
  const idx = nv < 65536 ? new Uint16Array(b.slice(32 + nv * 6, 32 + nv * 6 + ni * 2)) : new Uint32Array(b.slice(32 + nv * 6, 32 + nv * 6 + ni * 4));
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  /* UV en projection par face dominante : la peau se répète tous les 18 m, sans étirement */
  const nr = g.attributes.normal, uv = new Float32Array(nv * 2), E = 1 / 18; for (let i = 0; i < nv; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ax = Math.abs(nr.getX(i)), ay = Math.abs(nr.getY(i)), az = Math.abs(nr.getZ(i));
    if (ax >= ay && ax >= az) { uv[i * 2] = z * E; uv[i * 2 + 1] = y * E; } else if (ay >= az) { uv[i * 2] = x * E; uv[i * 2 + 1] = z * E; } else { uv[i * 2] = x * E; uv[i * 2 + 1] = y * E; } }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  /* hanches recalées sur les pieds du modèle ; cou recalé à la hauteur de la nuque */
  let H = 0; for (let i = 1; i < nv * 3; i += 3) H = Math.max(H, pos[i]); const bas = [[], [], [], []], nuque = []; for (let i = 0; i < nv; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; if (y < H * 0.12) bas[(x < 0 ? 0 : 1) + (z > -2 ? 0 : 2)].push([x, z]); if (z > 22 && z < 32 && Math.abs(x) < 8) nuque.push(y); }
  const hanches = bas.map((l, j) => l.length ? [l.reduce((a, v) => a + v[0], 0) / l.length, l.reduce((a, v) => a + v[1], 0) / l.length] : [HANCHES0[j].x, HANCHES0[j].z]);
  const ordre = [0, 1, 2, 3].map(j => { const p0 = HANCHES0[j]; return (p0.x < 0 ? 0 : 1) + (p0.z > 0 ? 0 : 2); });
  MOD[id] = { g, hanches: ordre.map(o => hanches[o]), couY: nuque.length ? nuque.reduce((a, v) => a + v, 0) / nuque.length + 4 : COU0.y };
  if (M && (M.forme === id) && !modeleVu) modeleSculpte(id); }
function poseModele(m) { pattes.forEach((p, j) => p.hanche.position.set(m ? m.hanches[j][0] : HANCHES0[j].x, HANCHES0[j].y, m ? m.hanches[j][1] : HANCHES0[j].z)); cou.position.y = m ? m.couY : COU0.y; }
function lieModele(id) { const m = MOD[id]; if (m.mesh) return m.mesh;
  const art = [corps, cou, tetM, machoire, ...queue, ...pattes.map(p => p.hanche), ...pattes.map(p => p.genou)], rot = art.map(a => a.rotation.clone()), q0 = corps.quaternion.clone();
  art.forEach(a => a.rotation.set(0, 0, 0)); poseModele(m); const mt = monstre.matrixWorld.clone(); monstre.updateMatrixWorld(true);
  const inv = corps.matrixWorld.clone().invert(), P = a => new THREE.Vector3().setFromMatrixPosition(a.matrixWorld).applyMatrix4(inv);
  /* segments : [os, début, fin, filtre] */
  const seg = [[0, new THREE.Vector3(0, 41, -22), new THREE.Vector3(0, 41, 22)], [1, P(cou), P(tetM)], [2, P(tetM), P(tetM).add(new THREE.Vector3(0, -2, 12))], [3, P(machoire), P(machoire).add(new THREE.Vector3(0, -2, 12))]];
  queue.forEach((o, i) => seg.push([4 + i, P(o), i < 4 ? P(queue[i + 1]) : P(o).add(new THREE.Vector3(0, -2, -10))]));
  pattes.forEach((p, j) => { seg.push([9 + j, P(p.hanche), P(p.genou)]); seg.push([13 + j, P(p.genou), P(p.genou).add(new THREE.Vector3(0, -16, 2))]); });
  const pa = m.g.attributes.position, nv = pa.count, si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), v = new THREE.Vector3(), t = new THREE.Vector3(), ab = new THREE.Vector3();
  const hancheY = Math.min(...pattes.map(p => P(p.hanche).y)) + 3;
  for (let i = 0; i < nv; i++) { v.fromBufferAttribute(pa, i); let b1 = 0, d1 = 1e9, b2 = 0, d2 = 1e9;
    for (const [o, a, b] of seg) { if (o >= 9 && (v.y > hancheY || (OPT_M[id] || {}).pattes === false)) continue; if (o >= 4 && o <= 8 && v.z > -16) continue; if (o === 3 && (v.z < P(tetM).z || v.y > P(machoire).y)) continue;
      ab.subVectors(b, a); const u = clamp(t.subVectors(v, a).dot(ab) / ab.lengthSq(), 0, 1), d = t.copy(a).addScaledVector(ab, u).distanceTo(v);
      if (d < d1) { b2 = b1; d2 = d1; b1 = o; d1 = d; } else if (d < d2) { b2 = o; d2 = d; } }
    const w1 = 1 / (d1 * d1 + 4), w2 = d2 < 1e8 ? 1 / (d2 * d2 + 4) : 0; si.set([b1, b2, 0, 0], i * 4); sw.set([w1 / (w1 + w2), w2 / (w1 + w2), 0, 0], i * 4); }
  m.g.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4)); m.g.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
  const os = art.map(a => { const b = new THREE.Bone(); a.add(b); return b; }); monstre.updateMatrixWorld(true);
  const mat = matPeau.clone(); mat.onBeforeCompile = matPeau.onBeforeCompile; mat.customProgramCacheKey = () => "modele"; const mesh = new THREE.SkinnedMesh(m.g, mat); mesh.castShadow = true; mesh.frustumCulled = false; mesh.userData.modele = true; corps.add(mesh); corps.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(os));
  art.forEach((a, i) => a.rotation.copy(rot[i])); corps.quaternion.copy(q0); m.mesh = mesh; return mesh; }
function modeleSculpte(f) { cachesM.forEach(o => o.visible = true); cachesM = []; Object.values(MOD).forEach(m => { if (m.mesh) m.mesh.visible = false; }); modeleVu = null;
  if (!MOD[f] || M?.type === "colonie") { poseModele(null); return; } if (M?.type === "volant") corps.scale.set(1, 1, 1); const mesh = lieModele(f); poseModele(MOD[f]); mesh.visible = true; modeleVu = f;
  peauTriplan(mesh);
  { const d = mesh.material; for (const k of ["map", "normalMap", "roughness", "metalness", "envMapIntensity"]) d[k] = matPeau[k]; d.color.copy(matPeau.color); d.normalScale.copy(matPeau.normalScale); d.emissive.setHex(0); d.emissiveMap = null; d.needsUpdate = true; }
  corps.traverse(o => { if ((o.isMesh || o.isSkinnedMesh) && !o.userData.modele && o !== pointFaible && o.visible && !o.isSprite && !(o.material && o.material.blending === THREE.AdditiveBlending)) { o.visible = false; cachesM.push(o); } }); }
/* 1er déc. 2026 (audit externe, gravité 5 : « monstre en pâte à modeler ») : sur le modèle sculpté, la peau se projette sur trois axes à l'échelle réelle (un motif tous les 4 m environ)
   au lieu des coordonnées du générateur 3D qui l'écrasaient en gris uniforme ; ventre et pattes plus sombres, boue jusqu'à 8 m, albédo ramené dans la plage d'une peau réelle */
function peauTriplan(mesh) { const d = mesh.material; if (d.userData.triplan) return; d.userData.triplan = true; const g = mesh.geometry; g.computeBoundingBox(); const bb = g.boundingBox, H = Math.max(1e-3, bb.max.y - bb.min.y);
  const U = { uEch: { value: 6.5 / H }, uMin: { value: bb.min.y }, uH: { value: H } };
  d.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = "varying vec3 vTP; varying vec3 vTN;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vTP = transformed; vTN = normalize(objectNormal);");
    sh.fragmentShader = "uniform float uEch, uMin, uH; varying vec3 vTP; varying vec3 vTN;\n" + sh.fragmentShader.replace("#include <map_fragment>", `
      vec3 bw = pow(abs(vTN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z + 1e-4);
      vec4 tx = texture2D(map, vTP.zy * uEch) * bw.x + texture2D(map, vTP.xz * uEch) * bw.y + texture2D(map, vTP.xy * uEch) * bw.z;
      vec4 tl = texture2D(map, vTP.zy * uEch * 0.23 + 0.31) * bw.x + texture2D(map, vTP.xz * uEch * 0.23 + 0.31) * bw.y + texture2D(map, vTP.xy * uEch * 0.23 + 0.31) * bw.z;
      float hgt = 0.25 * dot(tx.rgb, vec3(0.333)) + dot(tl.rgb, vec3(0.333));
      diffuseColor *= tx * (0.7 + 0.6 * tl.g) * 0.95;
      float hN = clamp((vTP.y - uMin) / uH, 0.0, 1.0);
      diffuseColor.rgb *= mix(0.5, 1.0, smoothstep(0.02, 0.45, hN)) * mix(0.75, 1.0, smoothstep(-0.6, 0.4, vTN.y));
      float boue = (1.0 - smoothstep(0.06, 0.2 + 0.08 * tl.r, hN));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.13, 0.1), boue * 0.75);`).replace("#include <normal_fragment_maps>", `
      { vec2 dH = vec2(dFdx(hgt), dFdy(hgt)) * 1.1; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
        normal = normalize(abs(det) * normal - sign(det) * (dH.x * r1 + dH.y * r2)); }`);
  };
  d.customProgramCacheKey = () => "triplan"; mesh.castShadow = true; mesh.receiveShadow = true; d.needsUpdate = true; }
Object.keys(MODELES).forEach(id => chargeModele(id).catch(() => {}));
const LUEURS = {};
function appliqueForme(f, type) {
  matPeau.emissive.setHex(0); matPeau.emissiveMap = null; matPeau.emissiveIntensity = 1;
  squeletteActif(f === "squelette");
  const amph = type === "amphibie", volant = type === "volant", colosse = type === "colosse";
  cornes.forEach(c => c.visible = !["orang", "griffon", "hydre", "squelette"].includes(f)); bec.visible = f === "griffon";
  tetesHydre.forEach(g => g.visible = false); queue.forEach(q => q.visible = true); queue[0].parent.visible = f !== "orang" && f !== "squelette";
  if (PEAUX[f]) { matPeau.map = PEAUX[f]; matPeau.needsUpdate = true; }
  ailes.traverse(o => { if (o.isMesh) { const m = o.material; if (!m.userData.m0) m.userData.m0 = m.map; m.map = f === "griffon" ? PEAUX.griffon : f === "wyverne" ? PEAUX.wyverne : m.userData.m0; m.needsUpdate = true; } });
  const ecart = 0.88 + Math.random() * 0.24; monstre.scale.multiplyScalar(ecart);
  matPeau.color.offsetHSL((Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.08);
  if (f === "hydre") { prepareHydre(); const n = 1 + Math.floor(Math.random() * 5); tetesHydre.forEach((g, i) => g.visible = i < n); tetM.scale.set(0.75, 0.75, 0.75); ticket("QG : hydre à " + (n + 1) + " têtes."); }
  else if (!amph) tetM.scale.set(1, 1, 1);
  if (f === "orang") { plaques.forEach(c => c.visible = false); epines.forEach(e => e.visible = false); tetM.scale.set(1.25, 1.1, 0.55); matPeau.roughness = 0.95; }
  if (f === "drake") { epines.forEach(e => { e.visible = true; e.scale.setScalar(0.4); }); plaques.forEach(c => c.visible = false); tetM.scale.set(1.2, 0.85, 0.9); }
  if (f === "griffon") { matPeau.roughness = 0.9; tetM.scale.set(0.8, 0.95, 0.8); }
  if (f === "squelette") { matPeau.map = PEAUX.squelette; matPeau.color.setHex(0xe6dcc4); matPeau.roughness = 0.6; plaques.forEach(c => c.visible = false); epines.forEach(e => e.visible = false); tetM.scale.set(1.08, 1.05, 0.88); ticket("QG : un squelette. Les flammes des orbites signalent la tête."); }
  const lueur = { brasier: ["peau_lave_e", 1.6], regenere: ["peau_puslave_e", 1.2], salamandre: ["peau_elec_e", 1.4] }[f];
  if (lueur) { LUEURS[f] ??= tF(lueur[0]); matPeau.emissive.setHex(0xffffff); matPeau.emissiveMap = LUEURS[f]; matPeau.emissiveIntensity = lueur[1]; matPeau.color.setHex(0xa8a8a8); }
  if (f === "givre") { matPeau.color.setHex(0xe4ecf2); matPeau.roughness = 0.35; plaques.forEach(c => c.visible = false); epines.forEach(e => { e.visible = true; e.scale.setScalar(0.6); }); }
  matPeau.needsUpdate = true;
  wyrmActif(f === "wyrm");
}
function nouveau() {
  effacePlaies();
  robot.position.set(0, 0, 0); robot.rotation.y = 0; corps.rotation.set(0, 0, 0); corps.position.y = 0;
  J = { cap: 0, lacet: 0, tangage: innerHeight > innerWidth ? -REG_P : -REG_L, ch: 15, eq: 0, structure: 100, cabine: 100, bras: 100, jambes: 100, ancre: false, garde: false, chute: false, relev: 0,
        pasT: 0, pasPh: 0, esq: 0, esqDir: new THREE.Vector3(), frappeT: 0, frappeCote: 1, arret: 0, eau: 8, secousse: 0, dernFrappe: 0, laserC: 0, laserT: 0, laserR: 0, mis: nbMis(), misT: 0, sautT: 0, sautCd: 0, gelR: 0 }; robot.position.y = 0; ogives.forEach(o => o.visible = true);
  { const bg = document.querySelector('[data-k="garde"]'); if (bg) bg.hidden = !bouclier(); }
  const type = ["lutteur", "colosse", "volant", "amphibie", "colonie"][(nuitN - 1) % 5], colosse = type === "colosse", volant = type === "volant";
  monstre.scale.setScalar(colosse ? 1.6 : type === "colonie" ? 0.75 : 1); monstre.position.y = 0; matPeau.color.setHex(colosse ? 0x9fa8b0 : volant ? 0xb8a490 : type === "amphibie" ? 0x7f9c84 : type === "colonie" ? 0xc4ab78 : 0x9c988a);
  /* amphibie, d'après les planches : peau mouillée photographiée, luisante ; crête d'épines courtes au lieu des plaques ; tête plus large et plus plate */
  const amph = type === "amphibie"; matPeau.roughness = amph ? 0.3 : 0.8; matPeau.envMapIntensity = amph ? 0.9 : 0.45; matPeau.color.multiplyScalar(amph ? 0.85 : 0.72);
  matPeau.map = amph ? tPeauAmph : colosse ? tPeauCol : volant ? tPeauVol : type === "colonie" ? tPeauColo : tPeau; matPeau.needsUpdate = true; if (amph) matPeau.color.setHex(0xd8dccc);
  const epinesDos = type === "lutteur" || amph; plaques.forEach((c, i) => { c.visible = !epinesDos; }); epines.forEach(e => { e.visible = epinesDos; e.scale.setScalar(amph ? 0.45 : 1); }); tetM.scale.set(amph ? 1.3 : 1, amph ? 0.72 : 1, 1);
  const forme = choixForme && FORMES.find(e => e[0] === choixForme)[2] === type ? choixForme : choix === "partie" || choix === "aleatoire" ? (() => { const alt = FORMES.filter(e => e[2] === type).map(e => e[0]); return alt.length && Math.random() < 0.6 ? alt[Math.floor(Math.random() * alt.length)] : type; })() : type;
  ailes.visible = volant; pattes.forEach(p => { p.hanche.visible = !volant; p.hanche.userData.peau.visible = !volant; }); queue[0].visible = true; corps.scale.set(volant ? 0.55 : 1, volant ? 0.5 : 1, volant ? 0.85 : 1);
  appliqueForme(forme, type);
  M = { forme, type, alt: volant ? 90 : 0, ang: 0, pos: new THREE.Vector3(0, 0, -250), cap: 0, hp: 4800 * DIFF(nuitN) * PV[type], hpMax: 4800 * DIFF(nuitN) * PV[type], etat: "rode", t: 4, faible: 0, phase: 1, chargeDir: new THREE.Vector3(), vit: 0, gait: 0, dernPas: 0, cri: 0 };
  essaim.forEach(e => e.g.visible = false); modeleSculpte(forme); pouvoirs(forme); { const o = LORE[forme] || LORE[type]; M.nom = o[0]; M.filiation = o[1]; }
  if (type === "colonie") { if (!essaim.length) for (let i = 0; i < 4; i++) { const g = monstre.clone(true); g.traverse(o => { if (o.isSkinnedMesh) o.bind(new THREE.Skeleton(o.skeleton.bones.map(b => g.getObjectByName(b.name)), o.skeleton.boneInverses.map(x => x.clone())), o.bindMatrix); }); g.scale.setScalar(0.42); scene.add(g); essaim.push({ g }); }
    essaim.forEach((e, i) => Object.assign(e, { ang: i * 1.57 + 0.8, etat: "rode", t: 8 + i * 3, pos: new THREE.Vector3(Math.cos(i * 1.57) * 200, 0, -300 + Math.sin(i * 1.57) * 120), dir: new THREE.Vector3(), cap: 0, y: 0 })) && essaim.forEach(e => e.g.visible = true); }
  carcasses.splice(0).forEach(c => { scene.remove(c); c.geometry.dispose(); c.material.dispose(); });
  if (villesRef && batiments.some(b => b.tombe)) { for (const b of batiments) if (b.tombe) { b.tombe = false; for (const i of [b.i, b.j]) { if (i < 0) continue; villesRef.getMatrixAt(i, mB); mB.decompose(pB, qB, sB); sB.y = i === b.i ? b.h0 : b.h1; mB.compose(pB, qB, sB); villesRef.setMatrixAt(i, mB); } } villesRef.instanceMatrix.needsUpdate = true; }
  ruines.forEach(u => { u.tombe = false; u.k = 1; u.g.scale.y = 1; u.g.rotation.z = 0; });
  fissures = []; dessinFissures(); seis = []; tickets = []; J.debut = performance.now();
  ticket(nuitN === 1 ? "QG : lutteur quadrupède signalé au nord, dans la cité." : type === "colosse" ? "QG : nuit " + nuitN + ". Un colosse, deux fois plus haut. Recule quand il se cabre." : type === "volant" ? "QG : nuit " + nuitN + ". Un volant. Il pique sur la vitre : pas de côté." : type === "colonie" ? "QG : nuit " + nuitN + ". Une colonie : quatre ouvrières et leur reine. Abats la reine : sonnée, elle fige ses ouvrières." : type === "amphibie" ? "QG : nuit " + nuitN + ". Un amphibie sous la nappe. Le sol bouillonne avant la morsure : pas de côté." : "QG : nuit " + nuitN + ". Un lutteur plus lourd, plus rapide.");
  ticket("QG : " + M.nom + " — " + M.filiation + "."); annonceNom(M.nom, M.filiation);
}

/* ================= messages ================= */
/* date du calendrier républicain, règle commune d'Insert Koin (kave/kos.js) */
function dateRep(d) { const MO = ["vendémiaire", "brumaire", "frimaire", "nivôse", "pluviôse", "ventôse", "germinal", "floréal", "prairial", "messidor", "thermidor", "fructidor", "sansculottides"];
  const sext = y => y < 20 ? (y === 3 || y === 7 || y === 11 || y === 15) : (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) && y % 4000 !== 0);
  let n = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(1792, 8, 22)) / 864e5), y = 1; for (;;) { const l = sext(y) ? 366 : 365; if (n < l) break; n -= l; y++; }
  const j = n % 30 + 1; return j + " " + MO[Math.floor(n / 30)] + " " + y; }
function repJour(d) { const [j, mo] = dateRep(d).split(" "); return { j: +j, m: ["vendémiaire", "brumaire", "frimaire", "nivôse", "pluviôse", "ventôse", "germinal", "floréal", "prairial", "messidor", "thermidor", "fructidor", "sansculottides"].indexOf(mo) }; }
function annonceNom(n, f) { let e = document.getElementById("nomM"); if (!e) { e = document.createElement("div"); e.id = "nomM"; e.setAttribute("aria-live", "polite"); document.body.appendChild(e); }
  if (e.dataset.n === n && performance.now() - (+e.dataset.t || 0) < 4000) return; e.dataset.n = n; e.dataset.t = performance.now(); e.innerHTML = `<b></b><i></i>`; e.firstChild.textContent = n; e.lastChild.textContent = f; e.classList.remove("vu"); void e.offsetWidth; e.classList.add("vu"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("vu"), 4200); }
/* ================= pictogrammes : zéro écriture dans la cabine et les menus (Mauk Tenieb, 29 nov. 2026) =================
   tracés SVG 24 × 24, communs au DOM (vitre, menus) et au tableau de bord (Path2D) */
const PIC = {
  loin: "M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4", cou: "M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14M12 1v6M12 17v6M1 12h6M17 12h6",
  corps: "M12 2l2.5 6.5L21 7l-4.5 5L21 17l-6.5-1.5L12 22l-2.5-6.5L3 17l4.5-5L3 7l6.5 1.5z", recule: "M12 3v17M6 14l6 6 6-6", cote: "M3 12h17M14 6l6 6-6 6",
  charge: "M5 4l7 7 7-7M5 12l7 7 7-7", saut: "M4 21h16M12 17V4M7 9l5-5 5 5", avance: "M12 20V5M6 11l6-6 6 6", vapeur: "M8 21c0-3 3-3 3-6s-3-3-3-6M14 21c0-3 3-3 3-6s-3-3-3-6M18 6c0-1.5 1.5-1.5 1.5-3",
  pus: "M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12M10 15h.01M14 17h.01", givre: "M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9 4l3 2 3-2M9 20l3-2 3 2",
  elec: "M13 2L4 14h7l-1 8 9-12h-7z", feu: "M12 2c5 5 7 9 4 14a5 5 0 0 1-8 0c-3-5-1-9 4-14z", choc: "M3 3l6 5-3 4 6 3-2 6M21 3l-5 6 4 3-6 2 2 7",
  patte: "M10 2v7l-3 5v8M14 2v7l1 3M17 15l1 7M14 13l4-2", repousse: "M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5M12 8v4l3 2",
  saisie: "M6 11V6a1.5 1.5 0 0 1 3 0v5M9 10V4a1.5 1.5 0 0 1 3 0v6M12 10V5a1.5 1.5 0 0 1 3 0v6M15 11V7a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2-4a1.5 1.5 0 0 1 2.5-1.5L6 15",
  lame: "M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2", missile: "M12 2c3 3 4 7 4 11l-4 4-4-4c0-4 1-8 4-11zM8 13l-3 3v3l3-2M16 13l3 3v3l-3-2M10 20l2 2 2-2",
  laser: "M3 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M5 6v2.5M5 15.5V18M2 9l1.5 1.5M2 15l1.5-1.5M8 9l-1.5 1.5M8 15l-1.5-1.5M9 12h13", esquive: "M2 12h7M2 12l3-3M2 12l3 3M22 12h-7M22 12l-3-3M22 12l-3 3M12 5v14", attends: "M9 5v14M15 5v14", abattu: "M4 4l16 16M20 4L4 20", baril: "M6 4h12v16H6zM6 9h12M6 15h12",
  garde: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z", radio: "M12 13v8M8 21h8M5.6 6.6a9 9 0 0 0 0 12.7M18.4 6.6a9 9 0 0 1 0 12.7M8.5 9.5a5 5 0 0 0 0 7M15.5 9.5a5 5 0 0 1 0 7",
  feinte: "M4 18c4-12 8 4 12-8l4-4M16 6h4v4", air: "M12 3v10M8 7l4-4 4 4M3 18c3-2 6 2 9 0s6 2 9 0", chute: "M8 3h8v6H8zM5 13l14 6M7 21h10",
  surchauffe: "M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM19 3v6M19 12v.01", releve: "M12 21V8M7 13l5-5 5 5M8 3h8", cautere: "M12 2c5 5 7 9 4 14a5 5 0 0 1-8 0c-3-5-1-9 4-14zM6 22h12",
  poing: "M6 9h12v9H6zM8 9V6.5a1.5 1.5 0 0 1 3 0V9M11 9V5.5a1.5 1.5 0 0 1 3 0V9M14 9V6.5a1.5 1.5 0 0 1 3 0V9", robot: "M8 3h8v6H8zM6 9h12v7H6zM9 16v5M15 16v5",
  plante: "M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l8-8", animal: "M7 10a2 2 0 1 0 0-4a2 2 0 1 0 0 4M17 10a2 2 0 1 0 0-4a2 2 0 1 0 0 4M10 6a2 2 0 1 0 0-4a2 2 0 1 0 0 4M14 6a2 2 0 1 0 0-4a2 2 0 1 0 0 4M12 11c-4 0-6 4-6 7a3 3 0 0 0 6 0a3 3 0 0 0 6 0c0-3-2-7-6-7z",
  outil: "M14 3l7 7-3 3-7-7zM12 8L3 17l4 4 9-9", soleil: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
  nuage: "M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z", pluie: "M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3",
  neige: "M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 14zM8 18h.01M12 20h.01M16 18h.01", brume: "M3 8h18M5 12h14M3 16h18M7 20h10",
  orage: "M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 14zM12 14l-2 4h4l-2 4", lune: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  coupe: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8", etoile: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  souris: "M8 6a4 4 0 0 1 8 0v10a4 4 0 0 1-8 0zM12 2v6", glisse: "M9 11V5a2 2 0 0 1 4 0v6l4 1c1.5.4 2 1.6 2 3l-1 6H9l-4-5 1.5-1.5L9 16M3 4h4M3 4l2-2M3 4l2 2",
  cabine: "M3 7c3-3 15-3 18 0l-2 9c-4 2-10 2-14 0zM7 8l1 6M17 8l-1 6", monstre: "M6 3l2 6M18 3l-2 6M5 11c0-2 3-3 7-3s7 1 7 3v4c0 3-3 6-7 6s-7-3-7-6zM9.5 13h.01M14.5 13h.01M10 18h4"
};
/* chaque message du jeu devient un signe sur la vitre : rouge = danger, ambre = ouverture, blanc = état */
const SIGNES = [[/trop loin/, "avance", "b"], [/^QG/, "radio", "b"], [/cou à découvert|cou offert|cou s'abaisse|lâche prise|Impact sur le cou|Laser au cou/, "cou", "a"], [/[Pp]atte brisée|Impact sur la patte/, "patte", "a"], [/Patte arrachée|patte a repoussé|cou repousse/, "repousse", "r"],
  [/cautéris/, "cautere", "a"], [/agrippe/, "poing", "r"], [/Prise desserrée/, "saisie", "a"], [/Lame/, "lame", "a"], [/issile/, "missile", "b"], [/s'effondre|abattue/, "abattu", "a"], [/Réserve/, "baril", "r"], [/garde|Bouclier/, "garde", "b"], [/Feinte/, "attends", "a"],
  [/En l'air/, "air", "b"], [/Chute/, "chute", "r"], [/relevé/, "releve", "b"], [/Surchauffe/, "vapeur", "r"], [/Brûlure/, "surchauffe", "r"], [/[Pp]us|gorge s'allume en vert/, "pus", "r"], [/[Gg]ivre|gèle/, "givre", "r"], [/Décharge|Arcs/, "elec", "r"], [/rougeoie/, "feu", "r"],
  [/Laser|faisceau/, "laser", "b"], [/Vapeur|Vannes/, "vapeur", "b"], [/[Rr]ecule|Recul/, "recule", "r"], [/pas de côté|bouillonne/, "esquive", "r"], [/[Cc]harge|bondir|ramasse|pique|se dresse/, "esquive", "r"], [/Impact :|gueule claque|Coup de queue|serres|Retombée/, "choc", "r"], [/Impact sur le corps|biais|glisse|frôle|côté|vide|manque|s'éteint|retombe/, "corps", "b"]];
const COUL_S = { r: "#ff4636", a: "#ffa726", b: "#e9edf0" }, signesH = [];
const svgP = (k, c = "currentColor", w = 2) => PIC_C[k] ? gSvg(k, c) : `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PIC[k]}"/></svg>`;
/* 1er déc. 2026 : sur la vitre, seulement le geste à faire tout de suite (esquive, recul, poing, vannes) et l'ouverture du cou ; tout le reste s'affiche au pupitre */
const VITRE_S = new Set(["esquive", "recule", "poing", "vapeur", "cou"]);
function signe(t) { const e = SIGNES.find(([re]) => re.test(t)); if (!e) return; const [, k, c] = e;
  if (signesH[0] && signesH[0].k === k && performance.now() - signesH[0].t < 900) return; signesH.unshift({ k, c, t: performance.now() }); signesH.length = Math.min(signesH.length, 4);
  if (!VITRE_S.has(k) || c === "b") return;
  /* 1er déc. 2026 : sur la vitre, des indications animées et placées au lieu d'un signe à déchiffrer — chevrons qui filent vers où aller, ondes qui battent pour frapper, cadre qui se verrouille sur le cou, vitre qui rougit à la surchauffe */
  const relance = e => { e.classList.remove("vu"); void e.offsetWidth; e.classList.add("vu"); };
  if (k === "cou") { crochet.classList.remove("verrou"); void crochet.offsetWidth; crochet.classList.add("verrou"); return; }
  if (k === "vapeur") { let ch = document.getElementById("chauffe"); if (!ch) { ch = document.createElement("div"); ch.id = "chauffe"; ch.setAttribute("aria-hidden", "true"); document.body.appendChild(ch); } relance(ch); return; }
  let el = document.getElementById("signe"); if (!el) { el = document.createElement("div"); el.id = "signe"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el); }
  el.style.left = viseur.style.left || "50%"; el.style.top = viseur.style.top || "50%"; el.dataset.k = k;
  const n3 = cl => [0, 1, 2].map(i => `<i class="${cl}" style="animation-delay:${i * 0.12}s"></i>`).join("");
  el.innerHTML = k === "esquive" ? n3("g") + n3("d") : k === "recule" ? n3("b") : n3("o"); relance(el); }
function ticket(t) { signe(t); if (/^QG/.test(t)) Son.radio(); if (/s'effondre|collapses/.test(t)) setTimeout(() => Son.dehors("puits", 0.6, 0.75), 900); const d = new Date(); tickets.unshift(String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + " " + t); tickets.length = Math.min(tickets.length, 5); }

/* ================= collisions cabine / monstre =================
   méthode du skill physics-tuning : sphères de collision, séparation à chaque pas, test sans affichage qui échoue en cas de traversée.
   La tête du robot (cabine) et son torse sont deux sphères ; le monstre en a une par partie qui peut atteindre la vitre. */
const CAB = [{ dy: 0, r: 6.3 }, { dy: -18, r: 10 }];
const pW = new THREE.Vector3(), cW = new THREE.Vector3();
/* la tête mesure 27 m : sphères de la nuque au bout du museau, mâchoire et cornes comprises (coordonnées locales de tetM) */
const TETE_SPH = [[0, 1, 0, 8.6], [0, 0, 7, 7.2], [0, -1, 13, 5.6], [0, -2.2, 17.5, 3.6], [0, -5, 8, 4.2], [0, -5, 14, 3.4], [-4, 9, -1, 3.2], [4, 9, -1, 3.2]];
function spheresMonstre() {
  monstre.updateMatrixWorld(true); const e = monstre.scale.x, out = [];
  const add = (o, r, dy = 0) => { if (!o.visible && o !== corps) return; o.getWorldPosition(pW); pW.y += dy; out.push([pW.clone(), r]); };
  for (const [x, y, z, r] of TETE_SPH) { pW.set(x, y, z); tetM.localToWorld(pW); out.push([pW.clone(), r * e]); } add(cou, 8 * e); add(corps, 18 * e * (M.type === "volant" ? 0.6 : 1), 41 * e * (M.type === "volant" ? 0.5 : 1));
  if (M.type === "volant") ailes.children.forEach(g => { const t = new THREE.Vector3(g.userData.sx * 40, 0, 0); g.localToWorld(t); out.push([t, 8]); });
  queue.slice(2).forEach(b => { b.getWorldPosition(pW); out.push([pW.clone(), 4 * e]); });
  return out;
}
function separerEssaim() { tete.getWorldPosition(cW);
  for (const o of essaim) { if (!o.g.visible || !o.pos) continue; const dx = o.pos.x - cW.x, dz = o.pos.z - cW.z, h = Math.hypot(dx, dz) || 1, pen = 9 + 10 - Math.hypot(h, (o.y || 0) + 9 - (cW.y - 18));
    if (pen > 0) { o.pos.x += dx / h * pen; o.pos.z += dz / h * pen; o.g.position.x = o.pos.x; o.g.position.z = o.pos.z; } }
}
function penetration() { tete.getWorldPosition(cW); let max = 0;
  for (const [p, r] of spheresMonstre()) for (const c of CAB) { const d = Math.hypot(p.x - cW.x, p.y - (cW.y + c.dy), p.z - cW.z), pen = r + c.r - d; if (pen > max) max = pen; } return max; }
function morsure() { M.mordT = 3; machoire.rotation.x = 0.5; setTimeout(() => machoire.rotation.x = 0, 180); fissurer(); fissurer(); fissurer(); gel = 0.12; J.secousse += 3; rouge = 0.6; Son.impact(); Son.joue("metal" + (Math.random() * 4 | 0), 0.9); ticket("La gueule claque contre la vitre."); }
function separer() {
  majRuines(1 / 60);
  if (M && M.mordT > 0) M.mordT -= 1 / 60;
  if (!M || M.etat === "mort") return; separerEssaim(); tete.getWorldPosition(cW);
  for (let it = 0; it < 12; it++) { let push = null, best = 0;
    for (const [p, r] of spheresMonstre()) for (const c of CAB) { const cy = cW.y + c.dy, dx = p.x - cW.x, dy = p.y - cy, dz = p.z - cW.z, d = Math.hypot(dx, dy, dz), pen = r + c.r - d;
      if (pen > best) { best = pen; const h = Math.hypot(dx, dz) || 1; push = M.type === "volant" ? new THREE.Vector3(dx, Math.max(0, dy), dz).normalize().multiplyScalar(pen + 0.2) : new THREE.Vector3(dx / h * pen, 0, dz / h * pen); } }
    if (!push) break; if (best > 0.5 && (M.etat === "charge" || M.etat === "frappe") && !(M.mordT > 0) && M.type !== "colonie") morsure();
    M.pos.x += push.x; M.pos.z += push.z; monstre.position.x += push.x; monstre.position.z += push.z;
    if (push.y) { M.alt = (M.alt || 0) + push.y; monstre.position.y += push.y; } }
}
/* ================= viseur =================
   croix au centre = là où partent le poing et le laser ; crochets = cou du monstre, suivis à l'écran.
   gris : hors de portée ; orange : à portée du laser ; blanc : à portée du poing ; rouge battant : cou découvert et aligné */
const viseur = document.createElement("div"), crochet = document.createElement("div");
viseur.className = "viseur"; crochet.className = "crochet"; document.querySelector(".jeu").append(viseur, crochet);
const ombreM = new THREE.Mesh(geoContact, matContact.clone()); ombreM.renderOrder = 1; scene.add(ombreM);
function majOmbreM() { if (!M || mode !== "combat") { ombreM.visible = false; return; } const e = (monstre.scale.x || 1) * 34 * (M.type === "colonie" ? 1.6 : 1), a = M.alt || 0;
  ombreM.visible = M.etat !== "mort" || true; ombreM.position.set(M.pos.x, 0.1, M.pos.z); ombreM.scale.set(e, 1, e * 1.3); ombreM.rotation.y = -(M.cap || 0); ombreM.material.opacity = clamp(1 - a / 60, 0.15, 1); }
function majViseur() { majOmbreM();
  if (mode !== "combat" || !M || M.etat === "mort") { viseur.style.opacity = crochet.style.opacity = 0; return; }
  const r = canvas.getBoundingClientRect(), c = new THREE.Vector3(); pointFaible.getWorldPosition(c);
  const oeil = new THREE.Vector3(); camera.getWorldPosition(oeil); const d = c.distanceTo(oeil), v = c.clone().project(camera);
  const vise = new THREE.Vector3(); camera.getWorldDirection(vise); const ang = Math.acos(clamp(vise.dot(c.clone().sub(oeil).normalize()), -1, 1)) * 57.3;
  const etat = d <= 62 ? "poing" : d <= LASER.portee ? "laser" : "loin", aligne = ang < 6 && M.faible > 0;
  viseur.style.left = r.left + r.width / 2 + "px"; viseur.style.top = r.top + r.height / 2 + "px"; viseur.style.opacity = 1;
  viseur.dataset.etat = aligne ? "cou" : etat; viseur.style.transform = `translate(-50%,-50%) scale(${aligne ? 0.8 : 1})`;
  if (v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1) { const t = clamp(2600 / d, 26, 90);
    crochet.style.opacity = M.faible > 0 ? 1 : 0.55; crochet.dataset.etat = M.faible > 0 ? "cou" : etat;
    crochet.style.left = r.left + (v.x + 1) / 2 * r.width + "px"; crochet.style.top = r.top + (1 - v.y) / 2 * r.height + "px"; crochet.style.width = crochet.style.height = t + "px"; }
  else crochet.style.opacity = 0;
}
/* ================= fissures de la vitre ================= */
function dessinFissures() {
  fg.clearRect(0, 0, 1024, 512);
  const gr = fg.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(140,170,180,0.10)"); gr.addColorStop(1, "rgba(140,170,180,0.03)"); fg.fillStyle = gr; fg.fillRect(0, 0, 1024, 512);
  fg.strokeStyle = "rgba(255,255,255,0.75)"; fg.lineWidth = 1.6;
  fissures.forEach(f => { fg.beginPath(); fg.moveTo(f[0][0], f[0][1]); f.slice(1).forEach(p => fg.lineTo(p[0], p[1])); fg.stroke(); });
  tFis.needsUpdate = true;
}
function fissurer() {
  const cx = 100 + Math.random() * 824, cy = 60 + Math.random() * 390;
  for (let b = 0; b < 6; b++) { const a = Math.random() * 6.28, f = [[cx, cy]]; let x = cx, y = cy; for (let i = 0; i < 5; i++) { x += Math.cos(a + (Math.random() - .5)) * 30; y += Math.sin(a + (Math.random() - .5)) * 30; f.push([x, y]); } fissures.push(f); }
  dessinFissures();
}

/* ================= commandes ================= */
const peut = () => mode === "combat" && !J.chute && J.arret <= 0;
/* 29 nov. 2026 — audit : à 62 m, le poing restait hors de portée 70 à 100 % du combat ; 90 m et des approches plus serrées le rendent central */
const PORTEE_POING = 90;
/* familles : chaque forme règle vitesse, durée de menace, fenêtre du cou, feintes et dons propres (cou qui repousse, saisie) */
const FAM = { hydre: { vit: 0.95, menace: 1.25, cou: 1.1, feinte: 0.15, repousse: true }, drake: { vit: 1.3, menace: 0.75, cou: 0.8, feinte: 0.35 }, squelette: { vit: 1.15, menace: 0.9, cou: 0.6, feinte: 0.45 }, brasier: { vit: 1.05, menace: 1, cou: 0.9, feinte: 0.2 }, pustule: { vit: 0.8, menace: 1.35, cou: 1.2, feinte: 0.1 }, regenere: { vit: 1, menace: 1, cou: 1, feinte: 0.25, repousse: true }, orang: { vit: 1.1, menace: 0.8, cou: 0.9, saisie: true }, givre: { vit: 0.85, menace: 1.2, cou: 1.1 }, salamandre: { vit: 1.2, menace: 0.9, cou: 0.8 }, wyrm: { vit: 1.1, menace: 0.8, cou: 0.9 }, griffon: { vit: 1.15, menace: 0.85, cou: 0.9 }, wyverne: { vit: 1, menace: 1, cou: 1 } };
const fam = () => FAM[M.forme] || { vit: 1, menace: 1, cou: 1, feinte: 0.3 };
function frapper() {
  if (!peut() || J.frappeT > 0 || J.garde) return;
  J.frappeT = 0.55; J.frappeCote = -J.frappeCote; J.ch = Math.min(100, J.ch + chaud(13)); Son.bruit(0.6, 500, 0.3, 0.7);
  const t = performance.now() / 1000; J.dernFrappe = t;
}
function resoudreFrappe() {
  const cible = new THREE.Vector3(); pointFaible.getWorldPosition(cible);
  const oeilP = new THREE.Vector3(); camera.getWorldPosition(oeilP);
  const vers = cible.clone().sub(oeilP), dist = vers.length(); vers.normalize();
  const vise = new THREE.Vector3(); camera.getWorldDirection(vise);
  const angle = Math.acos(clamp(vise.dot(vers), -1, 1)) * 180 / Math.PI;
  const corpsDist = Math.hypot(M.pos.x - robot.position.x, M.pos.z - robot.position.z);
  Son.coup(); J.secousse += 0.25;
  const allonge = J.epee > 0 ? 130 : PORTEE_POING;
  if (dist > allonge) { ticket("Frappe dans le vide : trop loin."); J.eq += 0.2 * (J.ancre ? .3 : 1); return; }
  let dg = 70 * (J.bras / 100) * (1 + 0.25 * prog.amel.poing);
  if (M.etat === "saisie") { M.t -= 0.9; M.hp -= dg; M.flinch = 1; gel = 0.06; etincelles(cible, 6); ticket("Prise desserrée."); return; }
  /* pattes : viser bas brise une patte, le monstre boite (vitesse × 0,6) */
  { const pg = new THREE.Vector3(); let best = 99; pattes.forEach(p => { if (!p.genou.visible) return; p.genou.getWorldPosition(pg); const v = pg.sub(oeilP).normalize(); best = Math.min(best, Math.acos(clamp(vise.dot(v), -1, 1)) * 57.3); });
    if (best < 12 && !(angle < 18 && M.faible > 0)) { M.pattesPv = (M.pattesPv ?? 700) - dg * 1.7; M.hp -= dg * 0.6; etincelles(cible, 4); gel = 0.05; J.secousse += 0.8; if (M.pattesPv <= 0 && !M.boite) { M.boite = true; Son.cri(); ticket("Patte brisée : il boite."); } else ticket("Impact sur la patte."); return; } }
  if (angle < 18 && M.faible > 0) { dg *= 5; if (fam().repousse) M.plaie = { dg: dg * 0.5, t: 3 }; ticket("Impact sur le cou."); M.etat = "recul"; M.t = Math.max(M.t, 0.6); gel = 0.11; J.secousse += 1.4; M.flinch = 1; etincelles(cible); Son.ton(55, 0.9, "square", 0.25, -25); }
  else if (angle < 30) { etincelles(cible, 5); ticket("Impact sur le corps."); { const k = 3 / (Math.hypot(M.pos.x - robot.position.x, M.pos.z - robot.position.z) || 1); M.pos.x += (M.pos.x - robot.position.x) * k; M.pos.z += (M.pos.z - robot.position.z) * k; } }
  else { ticket("Coup de biais, il glisse sur la peau."); dg *= 0.4; }
  if (angle >= 18 || M.faible <= 0) gel = Math.max(gel, 0.05);
  if (J.epee > 0) { dg *= 1.8; etincelles(cible, 12); } else if (angle < 30) { J.coups = (J.coups || 0) + 1; if (J.coups >= 6 - prog.amel.lame) { J.epee = 25 + 8 * prog.amel.lame; J.coups = 0; Son.joue("charge", 1, 0.5); ticket("Lame déployée."); } }
  M.hp -= dg; J.eq += 0.1 * (J.ancre ? .3 : 1); if (angle < 30) plaieVisee(dg > 300 ? 7 : 3.5 + Math.random() * 1.5);
  if (M.hp <= M.hpMax * 0.35 && M.phase === 1) { M.phase = 3; Son.cri(); ticket("Il mute : plus rapide, plus lourd."); }
  if (M.hp <= 0) { M.hp = 0; M.etat = "mort"; M.t = 3; ralenti = 2.2; Son.cri(); Son.joue("effondrement", 1); ticket(M.nom + " s'effondre."); }
}
/* ================= laser frontal =================
   portée 420 m, 0,45 s de charge visible et audible, 1,6 s de tir (1er déc. 2026, plus présent ; +5 de chaleur en contrepartie), 4 s de recharge, +35 de chaleur :
   l'arme des cibles hors de portée du poing (volant en altitude, ouvrières), payée en chaleur */
const LASER = { get portee() { return 420 + 60 * prog.amel.laser; }, charge: 0.45, tir: 1.6, recharge: 4, chaleur: 35 };
const rayon = new THREE.Group(); scene.add(rayon); rayon.visible = false;
/* 1er déc. 2026 (Mauk Tenieb : « laser bioluminescent aux couleurs aléatoires de la Fauna Korhogo ») : à chaque tir, la teinte d'un des 18 Masks
   (palette canonique d'Insert Koin) ; cœur presque blanc, deux gaines aux bords fondus, ondes et points de lumière qui filent comme du plancton */
const FAUNA_TEINTES = ["#d32f2f", "#4fc3f7", "#78909c", "#ab47bc", "#9e9e9e", "#546e7a", "#42a5f5", "#ffd54f", "#ff7043", "#f48fb1", "#90a4ae", "#bf360c", "#66bb6a", "#8d6e63", "#bdbdbd", "#ef6c00", "#ffa726", "#e53935"];
const teinteLaser = new THREE.Color(0xff8a3c);
const matBio = (rayonRel, pente, gain) => new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide,
  uniforms: { c: { value: teinteLaser }, t: { value: 0 }, L: { value: 1 }, k: { value: 0 }, blanc: { value: rayonRel } },
  vertexShader: "varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}",
  fragmentShader: `uniform vec3 c;uniform float t,L,k,blanc;varying vec2 vUv;varying vec3 vN,vV;
  float h(float x){return fract(sin(x*91.37)*43758.5453);}
  void main(){float f=abs(dot(normalize(vN),normalize(vV)));float g=pow(f,${pente.toFixed(1)});
    float a=vUv.y*L;float onde=0.62+0.38*sin(a*0.11-t*34.0)*sin(a*0.023-t*9.0);
    float cel=floor(a*0.55);float pt=step(0.93,h(cel+floor(t*30.0)*7.0))*smoothstep(0.5,0.0,abs(fract(a*0.55)-0.5));
    float bouts=smoothstep(0.0,0.015,vUv.y)*smoothstep(1.0,0.97,vUv.y);
    vec3 col=mix(c,vec3(1.0),blanc*g);
    gl_FragColor=vec4(col*g*k*bouts*(onde+pt*1.6)*${gain.toFixed(1)},1.0);}` });
const matCoeur = matBio(0.5, 1.6, 4.5), matHalo = matBio(0.0, 2.0, 2.8), matAura = matBio(0.0, 3.0, 0.8);
/* faisceau effilé : fin à l'émetteur sous la vitre (z = 0), pleine largeur vers la cible (z = 1) ; la gaine ne voile plus la vue */
const cyl = (r, base) => new THREE.CylinderGeometry(r, r * base, 1, 20, 8, true).translate(0, 0.5, 0).rotateX(Math.PI / 2);
const coeur = new THREE.Mesh(cyl(2.2, 0.6), matCoeur), halo = new THREE.Mesh(cyl(6, 0.4), matHalo), aura = new THREE.Mesh(cyl(12, 0.18), matAura);
let laserApres = 0; /* le rayon s'éteint en 0,35 s après le tir */
rayon.add(coeur, halo, aura);
/* 1er déc. 2026 : la lueur du tir inonde la cabine et la vitre ; brûlures à la teinte du tir, sur le sol et sur le monstre, éteintes en 4 s */
const lueurCab = new THREE.PointLight(0xffffff, 0, 12, 1.2); lueurCab.position.set(0, 0.4, -2.2); cab.add(lueurCab);
const tBrulure = new THREE.CanvasTexture(toile(64, 64, (g, w) => { const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.35, "rgba(255,255,255,0.55)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, w, w); }));
const brulures = [];
function bruler(p, surMonstre) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tBrulure, color: teinteLaser.clone(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(7 + Math.random() * 5);
  if (surMonstre) { sp.position.copy(p); monstre.worldToLocal(sp.position); sp.scale.divideScalar(monstre.scale.x || 1); monstre.add(sp); } else { sp.position.copy(p); sp.position.y += 0.5; scene.add(sp); }
  brulures.push({ sp, t: 0 }); if (brulures.length > 60) { const b = brulures.shift(); b.sp.parent?.remove(b.sp); b.sp.material.dispose(); } }
/* 1er déc. 2026 — plaies : chaque coup laisse une marque à l'endroit exact de l'impact, sur la surface réelle du modèle (rayon tiré depuis l'œil ou le missile) ;
   elles restent jusqu'à la fin du combat : on lit l'usure du monstre sur son corps. Poing et missile : chair ouverte ; laser : peau carbonisée */
const tPlaie = [0, 1].map(k => new THREE.CanvasTexture(toile(128, 128, (g, w) => { const c = w / 2, blob = (r, a0) => { g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.283, rr = r * (0.7 + Math.random() * 0.45) * (1 + 0.5 * Math.abs(Math.cos(a + a0))); g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr * 0.62); } g.closePath(); g.fill(); }, a0 = Math.random() * 3;
  g.fillStyle = k ? "rgba(26,18,12,.9)" : "rgba(52,8,6,.92)"; blob(w * 0.3, a0);
  g.fillStyle = k ? "rgba(8,6,5,.95)" : "rgba(96,12,9,.95)"; blob(w * 0.19, a0);
  g.fillStyle = k ? "rgba(90,40,14,.8)" : "rgba(14,2,2,1)"; blob(w * 0.08, a0);
  if (!k) { g.fillStyle = "rgba(255,215,200,.6)"; g.beginPath(); g.ellipse(c - w * 0.07, c - w * 0.05, w * 0.025, w * 0.008, -0.5, 0, 7); g.fill(); } })));
const plaies = [], rcM = new THREE.Raycaster(), visM = [];
function surfaceMonstre(o, dir) { visM.length = 0; monstre.updateMatrixWorld(true); monstre.traverseVisible(x => { if ((x.isMesh || x.isSkinnedMesh) && !x.isSprite && !x.userData.plaie) visM.push(x); });
  rcM.set(o, dir.clone().normalize()); rcM.far = 900; try { const h = rcM.intersectObjects(visM, false)[0]; return h ? h.point : null; } catch (e) { return null; } }
function plaie(p, taille, brule) { if (!p || !M) return; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tPlaie[brule ? 1 : 0], transparent: true, depthWrite: false, rotation: Math.random() * 6.3, fog: true }));
  sp.userData.plaie = true; const oeil = new THREE.Vector3(); camera.getWorldPosition(oeil); sp.position.copy(p).add(new THREE.Vector3((Math.random() - .5) * taille, (Math.random() - .5) * taille * 0.7, (Math.random() - .5) * taille)).lerp(oeil, 0.9 / Math.max(1, p.distanceTo(oeil)));
  monstre.worldToLocal(sp.position); const e = monstre.scale.x || 1; sp.scale.set(taille / e, taille * (0.6 + Math.random() * 0.3) / e, 1); monstre.add(sp); plaies.push(sp);
  if (plaies.length > 40) { const v = plaies.shift(); v.parent?.remove(v); v.material.dispose(); } }
function effacePlaies() { plaies.forEach(v => { v.parent?.remove(v); v.material.dispose(); }); plaies.length = 0; }
function plaieVisee(taille, brule) { const o = new THREE.Vector3(), d = new THREE.Vector3(); camera.getWorldPosition(o); camera.getWorldDirection(d); plaie(surfaceMonstre(o, d), taille, brule); }
function majBrulures(dt) { for (let i = brulures.length - 1; i >= 0; i--) { const b = brulures[i]; b.t += dt; b.sp.material.opacity = Math.max(0, 1 - b.t / 4) ** 1.5; if (b.t > 4) { b.sp.parent?.remove(b.sp); b.sp.material.dispose(); brulures.splice(i, 1); } } }
const lueurImpact = new THREE.PointLight(0xff6a2a, 0, 90, 1.6); scene.add(lueurImpact);
const laserDe = new THREE.Vector3(), laserA = new THREE.Vector3();
function laser() {
  if (!peut() || J.laserT > 0 || J.laserC > 0 || J.frappeT > 0) return;
  J.laserC = LASER.charge; Son.charge(); ticket("Laser : charge.");
}
function viseLaser() {
  const oeil = new THREE.Vector3(), vise = new THREE.Vector3(); camera.getWorldPosition(oeil); camera.getWorldDirection(vise);
  tete.getWorldPosition(laserDe); laserDe.addScaledVector(avant(), 9).y -= 9; /* l'émetteur sous la vitre : le faisceau monte depuis le bas de la vue */
  let fin = vise.y < -0.01 ? Math.min(LASER.portee, -oeil.y / vise.y) : LASER.portee;
  laserA.copy(oeil).addScaledVector(vise, fin);
  return { oeil, vise };
}
function tirLaser() {
  teinteLaser.set(FAUNA_TEINTES[Math.floor(Math.random() * FAUNA_TEINTES.length)]); { const hsl = {}; teinteLaser.getHSL(hsl); /* 3c : les Masks gris prennent leur teinte la plus lumineuse ; un gris pur devient un blanc lunaire */ if (hsl.s < 0.04) teinteLaser.setHSL(0.6, 0.35, 0.82); else teinteLaser.setHSL(hsl.h, Math.max(hsl.s, 0.8), Math.max(hsl.l, 0.6)); } lueurCab.color.copy(teinteLaser); lueurImpact.color.copy(teinteLaser);
  J.laserR = LASER.tir; J.laserT = LASER.recharge - 0.8 * prog.amel.laser; J.ch = Math.min(100, J.ch + chaud(LASER.chaleur)); J.laserTouche = false;
  Son.laser(); J.secousse += 0.6; rouge = Math.max(rouge, 0.25);
}
/* le faisceau touche tant qu'il dure : balayer la cible pendant 0,7 s compte */
function testeLaser(dernier) {
  const { oeil, vise } = viseLaser();
  const angleVers = p => { const v = p.clone().sub(oeil); return [Math.acos(clamp(vise.dot(v.clone().normalize()), -1, 1)) * 180 / Math.PI, v.length()]; };
  /* ouvrières d'abord : un tir les abat */
  for (const e of essaim) if (e.g.visible && e.etat !== "abattue" && M.etat !== "mort") { const c = e.g.position.clone(); c.y += 9; const [a, d] = angleVers(c);
    if (a < Math.atan(9 / d) * 57.3 + 1.5 && d < LASER.portee) { e.etat = "abattue"; laserA.copy(c); etincelles(c, 14, teinteLaser); poussiere(e.g.position); ticket("Ouvrière abattue."); return true; } }
  if (M.etat === "mort") return false;
  /* tailles angulaires réelles : cou de 5 m de rayon, corps de 16 m (mis à l'échelle du monstre) */
  const ech = monstre.scale.x * (M.type === "volant" ? 0.7 : 1);
  const cible = new THREE.Vector3(); pointFaible.getWorldPosition(cible); const [a, d] = angleVers(cible);
  const centre = new THREE.Vector3(); corps.getWorldPosition(centre); centre.y += 36 * ech; const [ac, dc] = angleVers(centre);
  let dg = 0;
  if (d < LASER.portee && a < Math.atan(5 * ech / d) * 57.3 + 1) { dg = M.faible > 0 ? 320 : 120; if (M.plaie) { M.plaie = null; ticket("Plaie cautérisée."); } if (M.faible > 0) { gel = 0.08; M.flinch = 1; } ticket(M.faible > 0 ? "Laser au cou." : "Laser sur la gorge : il encaisse."); }
  else if (dc < LASER.portee && ac < Math.atan(16 * ech / dc) * 57.3) { dg = 60; cible.copy(centre); ticket("Laser sur le corps."); }
  if (!dg) { if (dernier) ticket(d > LASER.portee ? "Le faisceau se perd." : "Le faisceau le manque."); return false; }
  laserA.copy(cible); etincelles(cible, 12, teinteLaser); M.hp -= dg; { const t = performance.now(); if (!(t - (J.marqueL || 0) < 350)) { J.marqueL = t; plaieVisee(3 + Math.random() * 1.5, true); } }
  if (M.type === "volant" && M.etat === "rode" && a < 14) { M.etat = "recul"; M.t = 4; M.faible = 4 * fam().cou; ticket("Touché en vol : il tombe, sonné."); }
  if (M.hp <= M.hpMax * 0.35 && M.phase === 1) { M.phase = 3; Son.cri(); ticket("Il mute : plus rapide, plus lourd."); }
  if (M.hp <= 0) { M.hp = 0; M.etat = "mort"; M.t = 3; ralenti = 2.2; Son.cri(); Son.joue("effondrement", 1); ticket(M.nom + " s'effondre."); }
  return true;
}
const vols = [], gMis = new THREE.CylinderGeometry(0.4, 0.4, 3.2, 10).rotateX(Math.PI / 2), mMis = new THREE.MeshStandardMaterial({ color: 0x6d6e66, roughness: 0.5, metalness: 0.6, emissive: 0x000000 });
function missiles() { if (!peut() || J.mis <= 0) { if (J.mis <= 0) Son.bip(); return; }
  for (let i = 0; i < J.mis; i++) { const k = i % 4, p0 = new THREE.Vector3(); ogives[k].getWorldPosition(p0); ogives[k].visible = false;
    const m = new THREE.Mesh(gMis, mMis); m.position.copy(p0); scene.add(m);
    const v = avant().multiplyScalar(30).add(new THREE.Vector3(0, 22 + i * 3, 0)).add(new THREE.Vector3((i - 1.5) * 4, 0, 0));
    vols.push({ m, v, t: -i * 0.18, fum: 0 }); }
  J.mis = 0; J.misT = 12 - 2 * prog.amel.missiles; J.ch = Math.min(100, J.ch + chaud(15)); Son.joue("charge", 0.8, 0.6); ticket("Salve de missiles."); }
function majMissiles(dt) {
  if (J.misT > 0) { J.misT -= dt; if (J.misT <= 0) { J.mis = nbMis(); ogives.forEach(o => o.visible = true); Son.bip(); } }
  for (let i = vols.length - 1; i >= 0; i--) { const u = vols[i]; u.t += dt; if (u.t < 0) continue;
    const cible = new THREE.Vector3(); if (M.faible > 0) pointFaible.getWorldPosition(cible); else { corps.getWorldPosition(cible); cible.y += 38 * monstre.scale.x; }
    const vers = cible.clone().sub(u.m.position), d = vers.length(), vit = Math.min(120, 30 + u.t * 140);
    u.v.lerp(vers.normalize().multiplyScalar(vit), 1 - Math.exp(-(u.t > 0.35 ? 6 : 0.5) * dt)); u.m.position.addScaledVector(u.v, dt); u.m.lookAt(u.m.position.clone().add(u.v));
    /* 1er déc. 2026 (Mauk Tenieb) : fumée des missiles allégée (bouffées plus petites, plus pâles, plus brèves) */
    u.fum -= dt; if (u.fum <= 0 && u.t > 0.12) { u.fum = 0.022; const gris = u.t < 0.6 ? 0xd8d2c8 : 0x9c968c; const sp = new THREE.Sprite(fumee(gris)); sp.position.copy(u.m.position); sp.scale.setScalar(4.5); sp.userData = { v: new THREE.Vector3((Math.random() - .5) * 2.4, 0.8 + Math.random() * 1.4, (Math.random() - .5) * 2.4), t: 0, d: 3.4 + Math.random(), vap: true, s0: 4.5, g: 2 + Math.random() * 0.9, o0: 0.75, rot: (Math.random() - .5) * 0.5 }; scene.add(sp); etins.push(sp); }
    if (d < 9 * monstre.scale.x || u.t > 6 || M.etat === "mort") { scene.remove(u.m); vols.splice(i, 1); if (M.etat === "mort") continue;
      etincelles(u.m.position, 22); poussiere(u.m.position); Son.impact(); J.secousse += 0.5;
      const dg = M.faible > 0 ? 210 : 70; M.hp -= dg; { const c = new THREE.Vector3(); corps.getWorldPosition(c); plaie(surfaceMonstre(u.m.position.clone(), c.sub(u.m.position)) || u.m.position.clone(), 4.5 + Math.random() * 2); } if (M.faible > 0) { M.flinch = 1; gel = 0.05; }
      if (M.hp <= M.hpMax * 0.35 && M.phase === 1) { M.phase = 3; Son.cri(); ticket("Il mute : plus rapide, plus lourd."); }
      if (M.hp <= 0) { M.hp = 0; M.etat = "mort"; M.t = 3; ralenti = 2.2; Son.cri(); Son.joue("effondrement", 1); ticket("Il s'effondre sous les missiles."); } } }
}
function majLaser(dt) {
  if (J.epee > 0) { J.epee -= dt; if (J.epee <= 0) { J.epee = 0; ticket("Lame repliée."); } }
  if (J.laserT > 0) { J.laserT -= dt; if (J.laserT <= 0) { Son.bip(); document.querySelector('[data-k="laser"]')?.classList.remove("vide"); } }
  if (J.laserC > 0) { J.laserC -= dt; if (J.laserC <= 0) { tirLaser(); document.querySelector('[data-k="laser"]')?.classList.add("vide"); } }
  if (J.laserR > 0) { J.laserR -= dt; if (!J.laserTouche) J.laserTouche = testeLaser(J.laserR <= 0); }
  if (J.laserR > 0) laserApres = 0.35; else if (laserApres > 0) laserApres -= dt;
  const on = J.laserR > 0 || laserApres > 0; rayon.visible = on;
  if (on) { const L = laserDe.distanceTo(laserA), k = J.laserR > 0 ? 0.55 + 0.45 * J.laserR / LASER.tir : 0.55 * laserApres / 0.35, f = 0.85 + Math.random() * 0.3;
    rayon.position.copy(laserDe); rayon.lookAt(laserA); coeur.scale.set(f * (0.4 + k), f * (0.4 + k), L); halo.scale.set(f * (0.5 + k), f * (0.5 + k), L); aura.scale.set(0.7 + 0.5 * k, 0.7 + 0.5 * k, L);
    const tl = performance.now() / 1000; for (const m of [matCoeur, matHalo, matAura]) { m.uniforms.t.value = tl; m.uniforms.L.value = L; m.uniforms.k.value = 0.3 + 1.2 * k; }
    lueurImpact.position.copy(laserA); lueurImpact.intensity = 2200 * k; lueurCab.intensity = 6 * k; if (J.laserR > 0 && Math.random() < dt * 30) etincelles(laserA, 2, teinteLaser);
    if (J.laserR > 0 && Math.random() < dt * 12) bruler(laserA, J.laserTouche && M.etat !== "mort"); }
  else { lueurImpact.intensity = 0; lueurCab.intensity = 0; }
  majBrulures(dt);
}
function vannes() { if (mode !== "combat" || J.chute) return; if (J.eau <= 0) { ticket("Réserve d'eau vide."); Son.bip(); return; } J.eau--; lavage(); J.ch = Math.max(0, J.ch - 20); Son.vanne(); ticket("Vannes ouvertes."); }
function esquive(dir) {
  if (!peut() || J.ancre || J.esq > 0) return;
  const f = new THREE.Vector3(Math.sin(J.cap), 0, -Math.cos(J.cap)), r = new THREE.Vector3(Math.cos(J.cap), 0, Math.sin(J.cap));
  J.esqDir.copy(dir === "s" ? f.multiplyScalar(-1) : r.multiplyScalar(dir === "q" ? -1 : 1)); J.esq = 2.0;
  J.ch = Math.min(100, J.ch + 5); J.eq += (Math.random() - .5) * .3; Son.pas(); J.secousse += 0.5;
}
const UNE_FOIS = { saut: sauter, frappe: frapper, laser: laser, vannes: () => vannes(), missile: () => missiles(), q: () => esquive("q"), d: () => esquive("d"), s: () => esquive("s") };
/* entrées (skill input-systems) : actions nommées par intention, clavier lu par position physique (AZERTY et QWERTY identiques),
   manette avec zone morte radiale, appuis mémorisés 0,15 s de temps de jeu quand l'action est encore indisponible */
const TAMPON = 0.15, tampon = {};
function appui(k) { Son.init(); if (keys[k]) return; keys[k] = true; if (mode === "combat" && UNE_FOIS[k]) { if (!essaieAction(k)) tampon[k] = TAMPON; } }
function essaieAction(k) { const av = { frappeT: J.frappeT, esq: J.esq, laserC: J.laserC, eau: J.eau, mis: J.mis, sautT: J.sautT }; UNE_FOIS[k](); return J.sautT !== av.sautT || J.frappeT !== av.frappeT || J.esq !== av.esq || J.laserC !== av.laserC || J.eau !== av.eau || J.mis !== av.mis; }
function majTampon(dt) { for (const k in tampon) { tampon[k] -= dt; if (tampon[k] <= 0) delete tampon[k]; else if (mode === "combat" && essaieAction(k)) delete tampon[k]; } }
function relache(k) { keys[k] = false; }
const CARTE = { ArrowUp: "w", KeyW: "w", ArrowLeft: "q", KeyA: "q", ArrowRight: "d", KeyD: "d", ArrowDown: "s", KeyS: "s", Space: "missile", KeyE: "laser", KeyF: "laser", ShiftLeft: "laser", ShiftRight: "laser", KeyR: "vannes", KeyC: "missile", KeyG: "garde", KeyV: "saut" };
addEventListener("keydown", e => { const m = CARTE[e.code]; if (m) { e.preventDefault(); dernierAppareil = "clavier"; appui(m); } });
addEventListener("keyup", e => { const m = CARTE[e.code]; if (m) relache(m); });
/* manette standard : stick gauche marche et esquives, stick droit regard, gâchette droite poing, gâchette gauche laser */
let dernierAppareil = "clavier"; const padAvant = {};
const zoneMorte = (x, y, z = 0.18) => { const m = Math.hypot(x, y); if (m < z) return [0, 0]; const k = Math.min(1, (m - z) / (1 - z)) ** 1.6 / m; return [x * k, y * k]; };
/* skill game-ui-ux, point 5 : chaque écran se joue à la manette — croix ou stick pour aller au bouton voisin, A pour valider, A maintenu pour les boutons à maintenir */
const padMenu = {};
/* règle de Mauk Tenieb (10 nov.) : un mot trop long pour sa case défile sur place, en téléprompteur */
function teleprompteur(racine = document) { racine.querySelectorAll(".ennemi span, .touches > div").forEach(sp => {
  const t = sp.querySelector(".tp") ? sp.querySelector(".tp").textContent.split("\u2003")[0] : sp.lastChild && sp.lastChild.nodeType === 3 ? sp.lastChild.textContent : null; if (t === null) return;
  sp.querySelector(".tp")?.replaceWith(document.createTextNode(t)); sp.classList.remove("defile");
  if (sp.scrollWidth > sp.clientWidth + 1) { const tn = sp.lastChild; const w = document.createElement("i"); w.className = "tp"; w.textContent = t + "\u2003" + t + "\u2003"; tn.replaceWith(w); sp.classList.add("defile"); w.style.setProperty("--d", (t.length * 0.32 + 3) + "s"); } }); }
addEventListener("resize", () => teleprompteur(ecran));
/* 29 nov. 2026 (Mauk Tenieb) : les cartes des monstres oscillent d'une planche à l'autre — arc électrique, glitch ou image qui saute, au hasard */
const VARIANTES = { givre: 2, salamandre: 2, regenere: 3, pustule: 2, brasier: 3, squelette: 2, wyrm: 4, wyverne: 2, griffon: 2, orang: 2, drake: 2, hydre: 2, colonie: 2, amphibie: 2, volant: 2, colosse: 2, lutteur: 2 };
const echeances = new WeakMap();
setInterval(() => { if (ecran.hidden || document.hidden) return; const now = performance.now();
  const cartes = [...ecran.querySelectorAll("img[data-v]")]; for (const im of cartes) if (!echeances.has(im)) echeances.set(im, now + 2500 + Math.random() * 5500);
  const due = cartes.filter(im => echeances.get(im) < now && !im.parentElement.dataset.g); if (!due.length) return;
  const im = due[Math.floor(Math.random() * due.length)], bt = im.parentElement, n = +im.dataset.v, i = (+im.dataset.i + 1 + Math.floor(Math.random() * (n - 1))) % n, id = bt.dataset.choix;
  echeances.set(im, now + 3000 + Math.random() * 5000); const pre = new Image(); pre.src = `img/c/${id}-${i}.jpg`;
  pre.onload = () => { const g = MOINS ? "g-doux" : ["g-arc", "g-glitch", "g-saut"][Math.floor(Math.random() * 3)]; bt.dataset.g = 1;
    bt.style.setProperty("--arc", `url(tex/fx/elec${Math.floor(Math.random() * 3)}.jpg)`); bt.classList.add(g);
    setTimeout(() => { im.src = pre.src; im.dataset.i = i; }, 190); setTimeout(() => { bt.classList.remove(g); delete bt.dataset.g; }, 440); }; }, 350);
function menuManette(p) { const b = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5)), ax = p.axes || [];
  const dir = { h: b(12) || ax[1] < -0.6, b: b(13) || ax[1] > 0.6, g: b(14) || ax[0] < -0.6, d: b(15) || ax[0] > 0.6, a: b(0) };
  const liste = [...ecran.querySelectorAll("button, summary, input")].filter(e => e.offsetParent && !e.disabled), cur = liste.includes(document.activeElement) ? document.activeElement : null;
  for (const k of ["h", "b", "g", "d"]) if (dir[k] && !padMenu[k]) { dernierAppareil = "manette";
    if (!cur) { liste[0]?.focus(); continue; }
    const r = cur.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2, v = { h: [0, -1], b: [0, 1], g: [-1, 0], d: [1, 0] }[k]; let best = null, bd = 1e9;
    for (const e of liste) { if (e === cur) continue; const q = e.getBoundingClientRect(), dx = q.x + q.width / 2 - cx, dy = q.y + q.height / 2 - cy, av = dx * v[0] + dy * v[1]; if (av <= 4) continue; const d = av + 2.5 * Math.abs(dx * v[1] - dy * v[0]); if (d < bd) { bd = d; best = e; } }
    best?.focus(); best?.scrollIntoView({ block: "nearest" }); }
  if (dir.a && !padMenu.a) { const e = document.activeElement; if (e && e.classList.contains("tenir")) tenirClavier?.[0]?.(); else if (e && liste.includes(e)) e.click(); else liste[0]?.focus(); }
  if (!dir.a && padMenu.a && document.activeElement?.classList.contains("tenir")) tenirClavier?.[1]?.();
  Object.assign(padMenu, dir); }
function majManette(dt) {
  if (mode !== "combat" && !ecran.hidden) { const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected); if (p) menuManette(p); return; }
  const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected); if (!p || !J) return;
  const b = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5));
  const [lx, ly] = zoneMorte(p.axes[0] || 0, p.axes[1] || 0), [rx, ry] = zoneMorte(p.axes[2] || 0, p.axes[3] || 0);
  const etat = { frappe: b(7) || b(0), laser: b(6) || b(2), vannes: b(3), missile: b(11) || b(9), garde: b(10), w: ly < -0.5 || b(12), saut: b(1), s: ly > 0.7 || b(13), q: lx < -0.7 || b(4) || b(14), d: lx > 0.7 || b(5) || b(15) };
  for (const k in etat) { if (etat[k] && !padAvant[k]) { dernierAppareil = "manette"; appui(k); } else if (!etat[k] && padAvant[k]) relache(k); padAvant[k] = etat[k]; }
  if (rx || ry) { dernierAppareil = "manette"; J.lacet = clamp(J.lacet - rx * 2.4 * dt, -1.25, 1.25); J.tangage = clamp(J.tangage - ry * 1.8 * dt, -0.9, 0.5); if (ry) J.regardT = performance.now(); }
}
addEventListener("blur", () => Object.keys(keys).forEach(k => keys[k] = false));
/* regard : souris verrouillée sur ordinateur, glisser au doigt */
let glisse = null;
canvas.addEventListener("pointerdown", e => {
  Son.init();
  if (e.pointerType === "mouse") {
    if (document.pointerLockElement !== canvas) { canvas.requestPointerLock?.(); return; }
    if (e.button === 0) appui("frappe"); else if (e.button === 2) appui("laser");
  }
});
document.querySelector(".jeu").addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" && !e.target.closest("button")) { Son.init(); glisse = { x: e.clientX, y: e.clientY, id: e.pointerId }; } });
addEventListener("pointerup", e => { if (glisse && e.pointerId === glisse.id) glisse = null; });
canvas.addEventListener("pointerup", e => { if (e.pointerType === "mouse") { relache("frappe"); relache("laser"); } });
canvas.addEventListener("contextmenu", e => e.preventDefault());
addEventListener("pointermove", e => {
  if (!J) return;
  if (document.pointerLockElement === canvas) { if (Math.abs(e.movementX) > 150 || Math.abs(e.movementY) > 150) return; J.lacet -= e.movementX * 0.0022; J.tangage -= e.movementY * 0.0022; }
  else if (glisse && e.pointerId === glisse.id) { J.lacet -= (e.clientX - glisse.x) * 0.005; J.tangage -= (e.clientY - glisse.y) * 0.005; glisse.x = e.clientX; glisse.y = e.clientY; }
  J.lacet = clamp(J.lacet, -1.25, 1.25); J.tangage = clamp(J.tangage, -0.9, 0.5); J.regardT = performance.now();
});
document.querySelectorAll(".pad button").forEach(b => {
  const k = b.dataset.k;
  /* 1er déc. 2026 : bouton de tir unique au téléphone — appui bref : laser ; appui long (0,45 s, filet qui se remplit) : salve de missiles */
  if (k === "tir") { let tm = null, long = false;
    b.addEventListener("pointerdown", e => { e.preventDefault(); b.classList.add("on", "tient"); long = false; tm = setTimeout(() => { long = true; b.classList.add("long"); appui("missile"); relache("missile"); }, 450); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, e => { if (!b.classList.contains("on")) return; b.classList.remove("on", "tient", "long"); clearTimeout(tm); if (!long && ev === "pointerup") { appui("laser"); setTimeout(() => relache("laser"), 60); } }));
    return; }
  b.addEventListener("pointerdown", e => { e.preventDefault(); b.classList.add("on"); appui(k); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => { b.classList.remove("on"); relache(k); }));
});

/* ================= simulation : robot ================= */
const avant = () => new THREE.Vector3(Math.sin(J.cap), 0, -Math.cos(J.cap));
function majRobot(dt) {
  J.ch = Math.max(10, J.ch - dt * (J.arret > 0 ? 14 : 3));
  J.eq *= Math.pow(J.ancre ? 0.2 : 0.55, dt);
  J.garde = (!!keys.garde) && peut() && bouclier();
  if (J.chute) {
    J.relev += dt;
    if (J.relev >= 3) { J.chute = false; J.relev = 0; J.eq = 0; ticket("Robot relevé."); Son.ton(80, 1.6, "sawtooth", 0.25, 50); }
  } else if (Math.abs(J.eq) >= 1) { J.chute = true; J.ancre = false; J.secousse += 2; Son.impact(); ticket("Chute. Le robot se relève."); }
  if (J.arret > 0) { J.arret -= dt; vapeur(); if (J.arret <= 0) { ticket("Vannes refermées."); Son.ton(60, 1.2, "sawtooth", 0.2, 40); } }
  else if (J.ch >= 90 && !J.chute) { J.arret = 3; Son.bip(); Son.vanne(); ticket("Surchauffe : les vannes purgent."); }
  if (peut()) {
    const tour = 0.32 * (J.jambes / 100 * 0.5 + 0.5) * dt;
    { const c = clamp(J.lacet, -tour * 1.4, tour * 1.4); J.cap -= c; J.lacet -= c; }
    J.pasT -= dt;
    if (keys.w) { J.pasPh += dt / 4.8; if (J.pasT <= 0) { J.pasT = 2.4; Son.pas(); J.secousse += 0.35; J.ch = Math.min(100, J.ch + 0.8); } robot.position.addScaledVector(avant(), 7 * (J.jambes / 100 * 0.6 + 0.4) * (J.gelR > 0 ? 0.45 : 1) * dt); }
  }
  if (J.esq > 0) { const v = 14 * dt; robot.position.addScaledVector(J.esqDir, v); J.esq -= dt; }
  const r = Math.hypot(robot.position.x, robot.position.z + 250); if (r > 900) { robot.position.x *= 900 / r; robot.position.z = (robot.position.z + 250) * 900 / r - 250; }
  robot.rotation.y = -J.cap;
  majSaut(dt); majLaser(dt); majMissiles(dt);
  if (J.frappeT > 0) { const avantT = J.frappeT; J.frappeT -= dt; if (avantT > 0.3 && J.frappeT <= 0.3) resoudreFrappe(); }
  if (J.cabine <= 0 || J.structure <= 0) fin(false);
}
function blesser(f) {
  if (robot.position.y > 6) { ticket("En l'air : le coup passe sous toi."); return; }
  let dg = 18 * DIFF_DG(nuitN) * f * (M.type === "colonie" ? 0.6 : 1) * (M.phase === 3 ? 1.3 : 1) * (1 - 0.12 * prog.amel.blindage); if (J.garde) dg *= 0.35;
  J.structure -= dg; const zone = J.garde ? "bras" : ["cabine", "bras", "jambes", "structure"][Math.floor(Math.random() * 4)];
  if (zone !== "structure") J[zone] = Math.max(0, J[zone] - dg * 1.5);
  J.eq += (0.45 + dg / 40) * (J.ancre ? 0.3 : 1) * (Math.random() < .5 ? -1 : 1);
  J.secousse += 2.2; Son.impact(); rouge = 1; gel = 0.07; if (zone === "cabine") fissurer();
  ticket(J.garde ? "Choc encaissé en garde." : "Impact : " + zone + ".");
}

/* ================= simulation : monstre ================= */
/* 29 nov. 2026 (Mauk Tenieb) : les monstres prennent au hasard le nom des Offspring du Lore (« Mighty Fauna Sips Your Gas! », Act III), avec leur filiation ; ces noms valent pour toutes les langues */
const OFFSPRING = [["Flare Jackal", "BakuPotamia × Shell"], ["Shadow Refinery", "BarbaCarcosa × Exxon"], ["Neon Slicer", "Interzone × Mobil"], ["Rooted Tanker", "Masko-gonian Bull × Chevron"], ["Venom Ledger", "Poisoned Bedtime Story × Texaco"], ["Crude Stinger", "BakuPotamia × Gulf"], ["Dual Seep", "BarbaCarcosa × BP"],
  ["Cycle Burner", "BakuPotamia × The Wheel of Fortune"], ["Shadow Tyrant", "BarbaCarcosa × The Emperor"], ["Neon Ruin", "Interzone × The Tower"], ["Masked Charioteer", "Masko-gonian Bull × The Chariot"], ["Labyrinthine Preacher", "Poisoned Bedtime Story × The Pope"],
  ["Iron Restraint", "BakuPotamia × Gevurah"], ["Spectral Sovereign", "BarbaCarcosa × Malkuth"], ["Chaotic Orator", "Interzone × Hod"], ["Generative Titan", "Masko-gonian Bull × Chesed"], ["Shadowed Sage", "Poisoned Bedtime Story × Chokhmah"]];
const posTete = new THREE.Vector3(), essaim = [], _oeilV = new THREE.Vector3(), _teteV = new THREE.Vector3();
function majEssaim(dt) {
  const mort = M.etat === "mort", rapide = 1 + (nuitN - 1) * 0.08; let actif = essaim.some(e => e.etat === "menace" || e.etat === "charge");
  essaim.forEach((e, i) => {
    const vx = robot.position.x - e.pos.x, vz = robot.position.z - e.pos.z, d = Math.hypot(vx, vz), capV = Math.atan2(vx, -vz);
    e.t -= dt;
    if (!mort && e.etat !== "abattue" && (M.faible > 0 || M.etat === "charge") && (e.etat === "menace" || e.etat === "charge")) { e.etat = "rode"; e.t = 6 + Math.random() * 4; e.ang = Math.atan2(e.pos.z - robot.position.z, e.pos.x - robot.position.x); }
    if (mort || e.etat === "abattue") { e.y = lerp(e.y, -12, dt); e.g.rotation.z = lerp(e.g.rotation.z, 1.2, dt); }
    else if (e.etat === "rode") { e.ang += dt * 0.3 * (i % 2 ? 1 : -1); const R = 150 + i * 18;
      e.pos.x = lerp(e.pos.x, robot.position.x + Math.cos(e.ang) * R, dt * 0.7); e.pos.z = lerp(e.pos.z, robot.position.z + Math.sin(e.ang) * R, dt * 0.7); e.cap = capV + Math.PI / 2 * (i % 2 ? 1 : -1);
      if (e.t <= 0 && !actif && M.etat === "rode") { e.etat = "menace"; e.t = 1.3; actif = true; Son.ton(220, 0.5, "sawtooth", 0.12, -80); ticket("Une ouvrière se dresse."); } }
    else if (e.etat === "menace") { e.cap = capV; e.dir.set(vx / d, 0, vz / d); e.y = 3 * Math.sin((1.3 - e.t) * 9);
      if (e.t <= 0) { e.etat = "charge"; e.t = 3.5; e.touche = false; } }
    else if (e.etat === "charge") { const v = 45 * rapide; e.pos.addScaledVector(e.dir, v * dt); e.cap = Math.atan2(e.dir.x, -e.dir.z);
      const le = vx * e.dir.x + vz * e.dir.z, lat = Math.abs(vx * e.dir.z - vz * e.dir.x);
      if (!e.touche && d < 16) { e.touche = true; if (lat < 11) blesser(0.2); else ticket("L'ouvrière te frôle."); }
      if (le < -25 || e.t <= 0) { e.etat = "rode"; e.t = 9 + Math.random() * 5; e.ang = Math.atan2(e.pos.z - robot.position.z, e.pos.x - robot.position.x); } }
    e.g.position.set(e.pos.x, e.y + Math.abs(Math.sin(performance.now() / 160 + i)) * (e.etat === "charge" ? 1.5 : 0.6), e.pos.z); e.g.rotation.y = -e.cap + Math.PI;
    if (!mort && e.etat !== "abattue") e.y = e.etat === "menace" ? e.y : lerp(e.y, 0, dt * 4);
  });
}
function majMonstre(dt) {
  if (M.type === "colonie") { majEssaim(dt); if (!M.ajuste) { M.ajuste = true; M.hp = M.hpMax = Math.round(M.hpMax * 0.25); } }
  tetM.getWorldPosition(posTete); const dTete = Math.hypot(posTete.x - robot.position.x, posTete.z - robot.position.z);
  const versJ = new THREE.Vector3(robot.position.x - M.pos.x, 0, robot.position.z - M.pos.z), dist = versJ.length(); versJ.normalize();
  const capVers = Math.atan2(versJ.x, -versJ.z);
  const rapide = (M.phase === 3 ? 1.35 : 1) * DIFF_VIT(nuitN) * fam().vit;
  if (M.plaie) { M.plaie.t -= dt; if (M.plaie.t <= 0) { M.hp = Math.min(M.hpMax, M.hp + M.plaie.dg); M.plaie = null; ticket("Le cou repousse. Laser pour cautériser."); } }
  M.t -= dt; M.faible = Math.max(0, M.faible - dt); if (M.queueT) M.queueT = Math.max(0, M.queueT - dt);
  let cible = capVers, vit = 0;
  if (M.type === "volant" && M.etat !== "mort") {
    if (!M.ajuste) { M.ajuste = true; M.hp = M.hpMax = Math.round(M.hpMax * 0.65); }
    const ailesBat = (v) => ailes.children.forEach(g => { g.rotation.y = 0; g.rotation.z = g.userData.sx * Math.sin(performance.now() / (v ? 260 : 700)) * (v ? 0.55 : 0.15); });
    switch (M.etat) {
      case "rode": M.ang += dt * 0.35 * rapide; M.alt = lerp(M.alt, 90, dt);
        { const tx = robot.position.x + Math.cos(M.ang) * 220, tz = robot.position.z + Math.sin(M.ang) * 220; M.pos.x = lerp(M.pos.x, tx, dt * 0.8); M.pos.z = lerp(M.pos.z, tz, dt * 0.8); }
        M.cap = capVers + Math.PI / 2; ailesBat(true);
        if (M.t <= 0) { M.etat = "menace"; M.t = 1.5 / rapide * fam().menace; Son.cri(); ticket("Il replie les ailes : il pique."); }
        break;
      case "menace": M.alt = lerp(M.alt, 110, dt * 2); M.cap = capVers; ailesBat(false);
        if (M.t <= 0) { M.etat = "charge"; M.toucheFait = false; M.chargeDir.copy(versJ); M.t = 6; }
        break;
      case "charge": { const v = Math.min(30, 26 * rapide); M.pos.x += M.chargeDir.x * v * dt; M.pos.z += M.chargeDir.z * v * dt; M.cap = Math.atan2(M.chargeDir.x, -M.chargeDir.z);
        const dh = Math.hypot(robot.position.x - M.pos.x, robot.position.z - M.pos.z); M.alt = clamp(dh * 0.45, 8, 110); ailesBat(false);
        if (!M.toucheFait && dTete < 26) { const lat = Math.abs(new THREE.Vector3(robot.position.x - M.pos.x, 0, robot.position.z - M.pos.z).cross(M.chargeDir).y); M.toucheFait = true;
          if (lat < 24) blesser(0.9); else ticket("Ses serres frôlent la vitre."); }
        const le = (robot.position.x - M.pos.x) * M.chargeDir.x + (robot.position.z - M.pos.z) * M.chargeDir.z;
        if (le < -22 || M.t <= 0) { M.etat = "recul"; M.t = 4.5; M.faible = 4.5 * fam().cou; ticket("Il se pose, sonné, le cou à découvert."); } }
        break;
      case "recul": M.alt = lerp(M.alt, 0, dt * 3); if (dTete > 40) { M.pos.x += versJ.x * 8 * dt; M.pos.z += versJ.z * 8 * dt; } M.cap += clamp(wrapA(capVers - M.cap), -dt, dt); ailes.children.forEach(g => { g.rotation.z = g.userData.sx * 0.35; g.rotation.y = g.userData.sx * 0.6; });
        if (M.t <= 0) { M.etat = "rode"; M.t = 4 + Math.random() * 2; M.ang = Math.atan2(M.pos.z - robot.position.z, M.pos.x - robot.position.x); }
        break;
    }
    monstre.position.set(M.pos.x, M.alt, M.pos.z); monstre.rotation.y = -M.cap + Math.PI;
    queue.forEach((g, i) => g.rotation.x = -0.05);
    pointFaible.material.emissiveIntensity = M.faible > 0 ? 0.55 + Math.sin(performance.now() / 110) * 0.35 : 0;
    return;
  }
  if (M.type === "amphibie" && M.etat !== "mort") {
    if (!M.ajuste) { M.ajuste = true; M.hp = M.hpMax = Math.round(M.hpMax * 0.6); }
    const sous = M.etat === "rode" ? -34 : M.etat === "menace" ? -16 : 0;
    M.alt = lerp(M.alt, sous, dt * (M.etat === "charge" ? 8 : 2.5));
    switch (M.etat) {
      case "rode": M.ang += dt * 0.5 * rapide;
        { const tx = robot.position.x + Math.cos(M.ang) * 150, tz = robot.position.z + Math.sin(M.ang) * 150; M.pos.x = lerp(M.pos.x, tx, dt * 0.9); M.pos.z = lerp(M.pos.z, tz, dt * 0.9); }
        M.cap = capVers; M.sillage = (M.sillage || 0) - dt; if (M.sillage <= 0) { M.sillage = 0.35; poussiere(M.pos); }
        if (M.t <= 0) { M.etat = "menace"; M.t = 1.7 / rapide * fam().menace; M.chargeDir.copy(versJ); Son.cri(); ticket("Le sol bouillonne devant toi."); }
        break;
      case "menace": if (M.t > 0.5) { M.cap = capVers; M.chargeDir.copy(versJ); } else if (!M.fige) { M.fige = true; ticket("Le bouillonnement s'arrête."); }
        if (dist > 115 && M.t > 0.5) { M.pos.x += versJ.x * 70 * dt; M.pos.z += versJ.z * 70 * dt; }
        M.sillage = (M.sillage || 0) - dt; if (M.sillage <= 0) { M.sillage = 0.12; poussiere(M.pos); J.secousse += 0.15; seisPic(25); }
        if (M.t <= 0) { M.etat = "charge"; M.toucheFait = false; M.fige = false; M.t = 1.8; Son.impact(); }
        break;
      case "charge": { const v = Math.min(22, 18 * rapide); M.pos.x += M.chargeDir.x * v * dt; M.pos.z += M.chargeDir.z * v * dt; M.cap = Math.atan2(M.chargeDir.x, -M.chargeDir.z);
        if (!M.toucheFait && dTete < 24) { const lat = Math.abs(new THREE.Vector3(robot.position.x - M.pos.x, 0, robot.position.z - M.pos.z).cross(M.chargeDir).y); M.toucheFait = true;
          if (lat < 18) { blesser(0.9); M.t = 0; } else ticket("La mâchoire claque à côté de la vitre."); }
        if (M.t <= 0) { M.etat = "recul"; M.t = 5; M.faible = 5 * fam().cou; ticket("Il reste échoué, le cou à découvert."); } }
        break;
      case "recul": if (dTete > 40) { M.pos.x += versJ.x * 6 * dt; M.pos.z += versJ.z * 6 * dt; } M.cap += clamp(wrapA(capVers - M.cap), -dt, dt);
        if (M.t <= 0) { M.etat = "rode"; M.t = 3.5 + Math.random() * 2; M.ang = Math.atan2(M.pos.z - robot.position.z, M.pos.x - robot.position.x); ticket("Il replonge."); }
        break;
    }
    if (dTete < 12) { M.pos.x -= versJ.x * (12 - dTete); M.pos.z -= versJ.z * (12 - dTete); }
    monstre.position.set(M.pos.x, M.alt, M.pos.z); monstre.rotation.y = -M.cap + Math.PI;
    corps.rotation.x = M.etat === "charge" ? -0.2 : 0; corps.position.y = 0;
    cou.rotation.x = lerp(cou.rotation.x, M.etat === "charge" ? 0.5 : M.etat === "recul" ? -0.3 : 0, dt * 5);
    machoire.rotation.x = M.etat === "menace" || M.etat === "charge" ? 0.45 : 0.05;
    queue.forEach((g, i) => g.rotation.y = Math.sin(performance.now() / 300 + i) * 0.25);
    pointFaible.material.emissiveIntensity = M.faible > 0 ? 0.55 + Math.sin(performance.now() / 110) * 0.35 : 0;
    return;
  }
  if (M.type === "colosse" && M.etat !== "mort") {
    switch (M.etat) {
      case "rode": vit = dTete > 150 ? 12 : dTete > 50 ? 7 : 0; cible = capVers;
        if (M.t <= 0 && dTete < 120) { M.etat = "menace"; M.t = 3.2 / rapide * fam().menace; Son.cri(); ticket("Il se cabre. Recule."); }
        break;
      case "menace": vit = 0; cible = capVers; corps.rotation.x = lerp(corps.rotation.x, -0.45, dt * 2);
        if (M.t <= 0) { M.etat = "frappe"; M.t = 0.35; }
        break;
      case "frappe": vit = 0; corps.rotation.x = lerp(corps.rotation.x, 0.25, dt * 12);
        if (M.t <= 0) { const dc = Math.hypot(M.pos.x - robot.position.x, M.pos.z - robot.position.z); J.secousse += 3; Son.impact(); seisPic(110); poussiere(M.pos); poussiere(posTete);
          if (fam().saisie && dTete < 80) { M.etat = "saisie"; M.t = 3.2; M.saisieDg = 0; Son.joue("metal" + (Math.random() * 4 | 0), 1); ticket("Il agrippe la cabine. Frappe pour te dégager."); break; }
          if (dTete < 80 || dc < 105) blesser(0.65); else ticket("L'onde de choc s'éteint devant toi.");
          M.etat = "recul"; M.t = 4.5; M.faible = 4.5 * fam().cou; ticket("Le cou s'abaisse, à découvert."); }
        break;
      case "saisie": vit = 0; cible = capVers; corps.rotation.x = lerp(corps.rotation.x, 0.4, dt * 4); J.secousse += dt * 5; M.saisieDg += dt; if (M.saisieDg > 0.8) { M.saisieDg = 0; blesser(0.15); }
        if (M.t <= 0) { M.etat = "recul"; M.t = 4.5; M.faible = 4.5 * fam().cou; ticket("Il lâche prise, le cou à découvert."); }
        break;
      case "recul": vit = 0; cible = capVers; corps.rotation.x = lerp(corps.rotation.x, 0.18, dt * 2);
        if (M.t <= 0) { M.etat = "rode"; M.t = 3 + Math.random() * 2; }
        break;
    }
  } else switch (M.etat) {
    case "rode": {
      /* 1er déc. 2026 : apparition à 250 m et approche au trot (16 m/s) au-delà de 170 m : premier contact en moins de 20 s */
      const tang = capVers + Math.PI / 2; vit = dTete < 95 ? 9 : dTete > 170 ? 16 : 6;
      cible = dTete > 170 ? capVers : dTete < 95 ? capVers + Math.PI : tang;
      /* coup de queue : le joueur qui le contourne et s'approche par le flanc ou l'arrière se fait balayer */
      { const face = Math.abs(wrapA(capVers - M.cap)); if (face > 2.3 && dist < 72 && M.t > 0.4 && !M.queueT) { M.etat = "queue"; M.t = 0.95; M.queueT = 14; Son.joue("tonnerre1", 0.6, 1.4); ticket("La queue se dresse : recule."); break; } }
      if (M.t <= 0 && dTete > 70) { M.etat = "menace"; M.t = 2.6 / rapide * fam().menace; M.feinte = Math.random() < (fam().feinte ?? 0.3) * (nuitN > 1 ? 1 : 0.6); Son.cri(); ticket("Il se ramasse. Charge imminente."); }
      break; }
    case "queue": vit = 0; cible = M.cap;
      queue.forEach((g, i) => g.rotation.y = Math.sin((0.95 - M.t) * 9) * 0.5 * (i + 1) / 3);
      if (M.t <= 0) { const face = Math.abs(wrapA(capVers - M.cap)); if (dist < 80 && face > 1.9) { blesser(0.6); J.eq += 0.35 * (Math.random() < .5 ? -1 : 1); ticket("Coup de queue."); } else ticket("La queue balaie le vide.");
        M.etat = "recul"; M.t = 2.6; M.faible = 2.6 * fam().cou; ticket("Il se retourne, le cou offert."); }
      break;
    case "menace": vit = 0; cible = capVers;
      /* feinte : à partir de la nuit 2, une menace sur trois avorte, puis repart aussitôt — esquiver trop tôt se paie */
      if (M.feinte && M.t < 0.9 / rapide) { M.feinte = false; M.etat = "rode"; M.t = 0.5; ticket("Feinte."); break; }
      if (M.t <= 0) { M.etat = "charge"; M.t = clamp((dist + 18) / Math.min(22, 18 * rapide), 2, 14); M.chargeDir.copy(versJ); M.toucheFait = false; }
      break;
    case "charge": vit = Math.min(22, 18 * rapide); if (nuitN > 1 && !M.toucheFait) { M.chargeDir.lerp(versJ, 1 - Math.exp(-0.12 * (nuitN - 1) * dt)).normalize(); } cible = Math.atan2(M.chargeDir.x, -M.chargeDir.z);
      if (!M.toucheFait && dTete < 22) {
        const lat = Math.abs(new THREE.Vector3(robot.position.x - M.pos.x, 0, robot.position.z - M.pos.z).cross(M.chargeDir).y);
        M.toucheFait = true; if (lat < (M.type === "colonie" ? 17 : 26)) { blesser(M.type === "colonie" ? 0.45 : 1); M.etat = "recul"; M.t = 2.2; M.faible = 1.4 * fam().cou; M.vit = 0; } else ticket("La charge te frôle.");
      }
      { const le = (robot.position.x - M.pos.x) * M.chargeDir.x + (robot.position.z - M.pos.z) * M.chargeDir.z;
        if (M.t <= 0 || (M.toucheFait && le < -4)) { M.etat = "recul"; M.t = 6; M.faible = 6 * fam().cou; ticket("Il s'arrête, essoufflé, le cou à découvert."); } }
      break;
    case "recul": vit = dTete > 30 ? 6 : 0; cible = capVers;
      if (M.t <= 0) { M.etat = "rode"; M.t = 1.6 + Math.random() * 2; }
      break;
    case "mort": vit = 0; monstre.position.y = lerp(monstre.position.y, 0, dt * 2); corps.rotation.z = lerp(corps.rotation.z, 1.3, dt); corps.position.y = lerp(corps.position.y, -14, dt);
      if (M.t <= 0 && mode === "combat") fin(true);
      return;
  }
  M.cap += clamp(wrapA(cible - M.cap), -1.2 * dt, 1.2 * dt);
  if (M.etat === "charge") M.cap = cible;
  if (M.boite) vit *= 0.6;
  M.vit = lerp(M.vit, vit, 1 - Math.exp(-0.6 * dt));
  M.pos.x += Math.sin(M.cap) * M.vit * dt; M.pos.z += -Math.cos(M.cap) * M.vit * dt;
  if (dTete < 12 && (M.etat !== "charge" || M.toucheFait)) { M.pos.x -= versJ.x * (12 - dTete); M.pos.z -= versJ.z * (12 - dTete); }
  const lim = 900 - 40 * monstre.scale.x, rr = Math.hypot(M.pos.x, M.pos.z + 250); if (rr > lim) { M.pos.x *= lim / rr; M.pos.z = (M.pos.z + 250) * lim / rr - 250; }
  /* pose et démarche */
  monstre.position.copy(M.pos); monstre.rotation.y = -M.cap + Math.PI;
  M.gait += dt * (0.12 + M.vit / 45);
  const leve = M.etat === "menace" ? 1 : 0, ampl = clamp(M.vit / 25, 0.15, 0.6);
  corps.position.y = Math.abs(Math.sin(M.gait * Math.PI * 4)) * 1.2 * ampl - leve * 6;
  /* cinématique inverse à deux segments : chaque pied d'appui reste posé, le pied levé avance en arc */
  { const L1 = 21, L2 = 17, S = clamp(M.vit * 0.55, 1.5, 11), H = clamp(M.vit * 0.35, 0, 7), hy = 36 + corps.position.y - 3;
    pattes.forEach(p => { const ph = M.gait * Math.PI * 2 + p.ph, sw = Math.sin(ph) > 0;
      const zt = S * Math.cos(ph), yt = -(hy - (sw ? Math.sin(ph) * H : 0));
      const D = Math.min(Math.hypot(zt, yt), L1 + L2 - 0.05), phi = Math.atan2(zt, -yt);
      const a = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), k = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
      p.hanche.rotation.x = -(phi + a); p.genou.rotation.x = k; }); }
  M.flinch = Math.max(0, (M.flinch || 0) - dt * 2.5); cou.rotation.x = lerp(cou.rotation.x, M.etat === "menace" ? 0.35 : M.etat === "recul" ? -0.25 : 0, dt * 3) - M.flinch * 0.05; if (M.type !== "colosse") corps.rotation.x = -M.flinch * 0.08;
  machoire.rotation.x = M.etat === "menace" || M.etat === "charge" ? 0.35 + Math.sin(performance.now() / 90) * 0.05 : 0.05;
  pointFaible.material.emissiveIntensity = M.faible > 0 ? 0.55 + Math.sin(performance.now() / 110) * 0.35 : 0;
  pointFaible.visible = !modeleVu || M.faible > 0;
  lueurMenace.intensity = M.etat === "menace" ? 9000 * (0.6 + 0.4 * Math.sin(performance.now() / 70)) : 0;
  const pasIdx = Math.floor(M.gait * 2);
  if (pasIdx !== M.dernPas && M.vit > 3) { M.dernPas = pasIdx; { const pf = new THREE.Vector3(); pattes[pasIdx % 4].pied.getWorldPosition(pf); poussiere(pf); } const k = clamp(1 - dist / 600, 0.05, 1); Son.pasMonstre(k); J.secousse += k * 0.5; seisPic(k * (M.etat === "charge" ? 60 : 30)); }
}

/* ================= tableau de bord ================= */
let seisDern = 0;
function seisPic(v) { seis.push((Math.random() < .5 ? -1 : 1) * v); }
/* écran panoramique, symbologie d'avionique : fond noir, B612 (police des cockpits Airbus), blanc / vert / ambre / rouge / cyan.
   Sept zones, de gauche à droite : structure, chaleur et armes, assiette, cible, sismographe, messages, heure et ciel. */
const AV = { f: "#050708", trait: "#1d2328", b: "#e9edf0", v: "#ffe3a0", a: "#ffb21f", r: "#ff4636", c: "#5ccbf2", g: "#aab3ba" };
const etat = v => v < 30 ? AV.r : v < 60 ? AV.a : AV.v;
const ZONES = [[0, 330], [330, 820], [820, 1260], [1260, 1640], [1640, 2060], [2060, 2640], [2640, 3072]];
function police(px, mono) { tg.font = `${px}px ${mono ? "'B612 Mono'" : "'B612'"}, monospace`; }
function cadreZone(x0, x1, alerte) { tg.strokeStyle = alerte ? AV.r : AV.trait; tg.lineWidth = alerte ? 6 : 3; tg.strokeRect(x0 + 8, 10, x1 - x0 - 16, TDB_H - 20); }
function picto(x, y, f, coul = AV.g) { tg.save(); tg.translate(x, y); tg.strokeStyle = tg.fillStyle = coul; tg.lineWidth = 3; tg.lineCap = tg.lineJoin = "round"; tg.beginPath(); f(); tg.restore(); }
const P_FEU = () => { tg.moveTo(0, -13); tg.bezierCurveTo(11, -3, 9, 6, 0, 12); tg.bezierCurveTo(-9, 6, -11, -3, 0, -13); tg.stroke(); };
const P_EAU = () => { tg.moveTo(0, -13); tg.quadraticCurveTo(10, 2, 0, 12); tg.quadraticCurveTo(-10, 2, 0, -13); tg.stroke(); };
const P_LASER = () => { tg.arc(-9, 0, 5, 0, 7); tg.moveTo(-4, 0); tg.lineTo(14, 0); tg.moveTo(9, -5); tg.lineTo(14, 0); tg.lineTo(9, 5); tg.stroke(); };
function pic(k, x, y, t, coul, lw = 5) { if (PIC_C[k] && PIC[k] !== PIC_C[k]) PIC[k] = PIC_C[k]; if (!PIC[k] && PICG[k]) { const p = P2D[k] || (P2D[k] = new Path2D(PICG[k])); tg.save(); tg.translate(x - t / 2, y - t / 2); tg.scale(t / 512, t / 512); if (PICG_ROT[k]) { tg.translate(256, 256); tg.rotate(PICG_ROT[k] * Math.PI / 180); tg.translate(-256, -256); } tg.fillStyle = coul; tg.fill(p); tg.restore(); return; } tg.save(); tg.translate(x - t / 2, y - t / 2); tg.scale(t / 24, t / 24); tg.strokeStyle = coul; tg.lineWidth = lw * 24 / t; tg.lineCap = tg.lineJoin = "round"; tg.stroke(new Path2D(PIC[k])); tg.restore(); }
try { document.fonts.load("28px 'B612'"); document.fonts.load("28px 'B612 Mono'"); } catch (e) {}
function dessineTdb() {
  tg.setTransform(pupK, 0, 0, pupK, 0, 0);
  tg.fillStyle = AV.f; tg.fillRect(0, 0, TDB_W, TDB_H);
  /* fin quadrillage de dalle : on voit que c'est un écran */
  tg.fillStyle = "rgba(255,255,255,0.018)"; for (let y = 0; y < TDB_H; y += 8) tg.fillRect(0, y, TDB_W, 2);
  ZONES.forEach(([a, b], i) => cadreZone(a, b, (i === 4 && J.arret > 0 && (performance.now() / 250 | 0) % 2) || (i === 1 && J.ch > 90)));
  /* 1. structure : silhouette du robot, chaque partie à sa couleur d'état */
  { const x0 = 200, y0 = 62; tg.lineWidth = 10; tg.lineCap = "round";
    const tr = (v, f) => { tg.strokeStyle = etat(v); tg.beginPath(); f(); tg.stroke(); };
    tr(J.cabine, () => tg.rect(x0 - 22, y0, 44, 34)); tr(J.structure, () => tg.rect(x0 - 38, y0 + 46, 76, 90));
    tr(J.bras, () => { tg.moveTo(x0 - 50, y0 + 54); tg.lineTo(x0 - 78, y0 + 128); tg.moveTo(x0 + 50, y0 + 54); tg.lineTo(x0 + 78, y0 + 128); });
    tr(J.jambes, () => { tg.moveTo(x0 - 20, y0 + 150); tg.lineTo(x0 - 28, y0 + 212); tg.moveTo(x0 + 20, y0 + 150); tg.lineTo(x0 + 28, y0 + 212); });
    tg.strokeStyle = AV.g; tg.lineWidth = 2; tg.strokeRect(x0 - 110, 286, 220, 22); tg.fillStyle = etat(J.structure); tg.fillRect(x0 - 108, 288, 216 * clamp(J.structure / 100, 0, 1), 18); }
  /* 2. chaleur (ruban horizontal gradué), laser (charge et recharge), réserve d'eau (huit cases) */
  { const x = 360, w = 420;
    pic("surchauffe", x + 18, 58, 34, J.ch > 90 ? AV.r : AV.g, 4); const k = clamp(J.ch / 100, 0, 1);
    tg.strokeStyle = AV.g; tg.lineWidth = 4; tg.strokeRect(x + 44, 40, w - 44, 36);
    tg.fillStyle = J.ch > 90 ? AV.r : J.ch > 75 ? AV.a : AV.v; tg.fillRect(x + 46, 42, (w - 48) * k, 32);
    tg.fillStyle = AV.r; tg.fillRect(x + 44 + (w - 44) * 0.9, 34, 3, 48);
    for (let i = 0; i <= 10; i++) { tg.fillStyle = AV.g; tg.fillRect(x + 43 + (w - 44) * i / 10, 78, 4, i % 5 ? 12 : 22); }
    pic("laser", x + 18, 170, 34, J.laserT <= 0 && J.laserC <= 0 ? AV.c : AV.g, 4);
    const pret = J.laserT <= 0 ? 1 : 1 - J.laserT / LASER.recharge;
    tg.strokeStyle = AV.g; tg.lineWidth = 4; tg.strokeRect(x + 44, 154, w - 44, 30); tg.fillStyle = J.laserC > 0 ? AV.a : pret >= 1 ? AV.c : "#2b5566"; tg.fillRect(x + 46, 156, (w - 48) * clamp(J.laserC > 0 ? 1 - J.laserC / LASER.charge : pret, 0, 1), 26);
    pic("baril", x + 18, 252, 30, J.eau ? AV.a : AV.r, 4);
    for (let i = 0; i < 8; i++) { tg.strokeStyle = AV.g; tg.strokeRect(x + 44 + i * 47, 236, 38, 32); if (i < J.eau) { tg.fillStyle = "#c8781e"; tg.fillRect(x + 48 + i * 47, 240, 30, 24); tg.fillStyle = "#1a0f06"; tg.fillRect(x + 48 + i * 47, 240, 30, 9); } } }
  /* 3. assiette : horizon artificiel, la maquette penche avec l'équilibre ; barre de relevage en cas de chute */
  { const cx = 1040, cy = 160, R = 120, a = clamp(J.eq, -1, 1) * 0.6 + (J.chute ? 1.1 : 0);
    tg.save(); tg.beginPath(); tg.arc(cx, cy, R, 0, 7); tg.clip();
    tg.translate(cx, cy); tg.rotate(a); tg.fillStyle = "#16324a"; tg.fillRect(-R * 2, -R * 2, R * 4, R * 2); tg.fillStyle = "#3b2a17"; tg.fillRect(-R * 2, 0, R * 4, R * 2);
    tg.strokeStyle = AV.b; tg.lineWidth = 6; tg.beginPath(); tg.moveTo(-R * 2, 0); tg.lineTo(R * 2, 0); for (const d of [-60, -30, 30, 60]) { const l = Math.abs(d) > 40 ? 40 : 26; tg.moveTo(-l, d); tg.lineTo(l, d); } tg.stroke(); tg.restore();
    tg.strokeStyle = Math.abs(J.eq) > .6 ? AV.r : AV.a; tg.lineWidth = 7; tg.beginPath(); tg.moveTo(cx - 70, cy); tg.lineTo(cx - 22, cy); tg.lineTo(cx - 22, cy + 14); tg.moveTo(cx + 70, cy); tg.lineTo(cx + 22, cy); tg.lineTo(cx + 22, cy + 14); tg.stroke();
    tg.fillStyle = AV.a; tg.fillRect(cx - 8, cy - 8, 16, 16);
    tg.strokeStyle = AV.g; tg.lineWidth = 6; tg.beginPath(); tg.arc(cx, cy, R, 0, 7); tg.stroke();
    if (J.chute) { tg.fillStyle = "#222"; tg.fillRect(cx - R, 292, 2 * R, 12); tg.fillStyle = AV.a; tg.fillRect(cx - R, 292, 2 * R * clamp(J.relev / 3, 0, 1), 12); } }
  /* 4. cible : distance en mètres, cap relatif sur une rose ; nuits gagnées en traits */
  { const dx = M.pos.x - robot.position.x, dz = M.pos.z - robot.position.z, d = Math.round(Math.hypot(dx, dz)), rel = wrapA(Math.atan2(dx, -dz) - J.cap), cx = 1450, cy = 126, R = 104;
    tg.strokeStyle = AV.g; tg.lineWidth = 5; tg.beginPath(); tg.arc(cx, cy, R, 0, 7); tg.stroke();
    for (let i = 0; i < 36; i++) { const an = i * Math.PI / 18; tg.beginPath(); tg.moveTo(cx + Math.sin(an) * R, cy - Math.cos(an) * R); tg.lineTo(cx + Math.sin(an) * (R - (i % 9 ? 10 : 26)), cy - Math.cos(an) * (R - (i % 9 ? 10 : 26))); tg.lineWidth = i % 9 ? 3 : 7; tg.stroke(); }
    tg.fillStyle = AV.b; tg.beginPath(); tg.moveTo(cx, cy - 26); tg.lineTo(cx - 15, cy + 16); tg.lineTo(cx + 15, cy + 16); tg.fill();
    const coul = d < PORTEE_POING ? AV.r : d < LASER.portee ? AV.a : AV.c; tg.fillStyle = coul; tg.beginPath(); tg.arc(cx + Math.sin(rel) * (R - 4), cy - Math.cos(rel) * (R - 4), 17, 0, 7); tg.fill();
    { const x0 = 1300, w = 300, y = 252, E = 520, px = v => x0 + w * Math.min(v, E) / E; tg.strokeStyle = AV.g; tg.lineWidth = 4; tg.strokeRect(x0, y - 12, w, 24);
      tg.fillStyle = "rgba(255,70,54,.35)"; tg.fillRect(x0 + 1, y - 11, px(PORTEE_POING) - x0, 22); tg.fillStyle = "rgba(255,167,38,.18)"; tg.fillRect(px(PORTEE_POING), y - 11, px(LASER.portee) - px(PORTEE_POING), 22);
      tg.fillStyle = coul; tg.beginPath(); tg.moveTo(px(d), y - 16); tg.lineTo(px(d) - 11, y - 34); tg.lineTo(px(d) + 11, y - 34); tg.fill(); tg.fillRect(px(d) - 2, y - 12, 4, 24); }
    for (let i = 0; i < Math.min(nuitN, 12); i++) { tg.fillStyle = AV.a; tg.fillRect(1300 + i * 20, 284, 11, 26); } }
  /* 5. vie du monstre (1er déc. 2026) : tête cornue + jauge ; trait au seuil de mutation (35 %) ; puis sismographe raccourci */
  { const x = 1660, k = M.hpMax ? clamp(M.hp / M.hpMax, 0, 1) : 1, coul = k < 0.35 ? AV.r : k < 0.6 ? AV.a : AV.v;
    pic("monstre", x + 40, 70, 76, coul, 6); tg.strokeStyle = AV.g; tg.lineWidth = 3; tg.strokeRect(x + 88, 36, 288, 68);
    tg.fillStyle = coul; tg.fillRect(x + 92, 40, 280 * k, 60); tg.fillStyle = AV.b; tg.fillRect(x + 88 + 288 * 0.35, 26, 4, 88); }
  { const x = 1660, w = 380, y = 130, h = 160; tg.strokeStyle = "#1f3d2b"; tg.lineWidth = 2;
    for (let i = 0; i <= 8; i++) { tg.beginPath(); tg.moveTo(x, y + i * h / 8); tg.lineTo(x + w, y + i * h / 8); tg.stroke(); }
    for (let i = 0; i <= 10; i++) { tg.beginPath(); tg.moveTo(x + i * w / 10, y); tg.lineTo(x + i * w / 10, y + h); tg.stroke(); }
    tg.strokeStyle = M.etat === "charge" ? AV.a : AV.v; tg.lineWidth = 6; tg.beginPath(); seis.forEach((v, i) => { const px = x + i * w / 120, py = y + h / 2 + clamp(v, -110, 110) * h / 240; i ? tg.lineTo(px, py) : tg.moveTo(px, py); }); tg.stroke(); }
  /* 6. messages : le plus récent en blanc, les autres s'éteignent ; ligne trop longue : défilement sur place */
  { const now = performance.now(); signesH.forEach((g, i) => { const age = (now - g.t) / 1000; tg.globalAlpha = Math.max(0.4, 1 - i * 0.2 - Math.max(0, age - 6) * 0.1);
      const t = i ? 92 : 190, x = i ? 2470 : 2220, y = i ? 70 + (i - 1) * 96 : TDB_H / 2; pic(g.k, x, y, t, i ? AV.g : COUL_S[g.c], i ? 5 : 8); }); tg.globalAlpha = 1; }
  /* 7. heure, date, ciel réel du joueur, durée du combat */
  { const now = new Date(), cx = 2715, cy = 160, R = 100, h = now.getHours() % 12 + now.getMinutes() / 60, mi = now.getMinutes() + now.getSeconds() / 60, sec = Math.floor((performance.now() - J.debut) / 1000);
    tg.strokeStyle = AV.g; tg.lineWidth = 5; tg.beginPath(); tg.arc(cx, cy, R, 0, 7); tg.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; tg.lineWidth = i % 3 ? 5 : 10; tg.beginPath(); tg.moveTo(cx + Math.sin(a) * (R - 4), cy - Math.cos(a) * (R - 4)); tg.lineTo(cx + Math.sin(a) * (R - (i % 3 ? 16 : 26)), cy - Math.cos(a) * (R - (i % 3 ? 16 : 26))); tg.stroke(); }
    const aig = (a, l, lw, c) => { tg.strokeStyle = c; tg.lineWidth = lw; tg.beginPath(); tg.moveTo(cx, cy); tg.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); tg.stroke(); };
    aig(h * Math.PI / 6, R * 0.55, 13, AV.b); aig(mi * Math.PI / 30, R * 0.82, 9, AV.b); tg.fillStyle = AV.b; tg.beginPath(); tg.arc(cx, cy, 9, 0, 7); tg.fill();
    tg.strokeStyle = AV.a; tg.lineWidth = 8; tg.beginPath(); tg.arc(cx, cy, R + 14, -Math.PI / 2, -Math.PI / 2 + Math.min(1, sec / 600) * Math.PI * 2); tg.stroke();
    /* calendrier républicain : douze mois en anneau, le mois en cours éclairé, un point pour le jour ; au centre, l'emblème du jour (plante, animal les quintidis, outil les décadis) */
    const rp = repJour(now), rx = 2915, ry = 104, rr = 50;
    for (let m = 0; m < 12; m++) { tg.strokeStyle = m === rp.m ? AV.c : "#46525a"; tg.lineWidth = 14; tg.beginPath(); tg.arc(rx, ry, rr, -Math.PI / 2 + m * Math.PI / 6 + 0.04, -Math.PI / 2 + (m + 1) * Math.PI / 6 - 0.04); tg.stroke(); }
    { const a = -Math.PI / 2 + (rp.m + (rp.j - 0.5) / 30) * Math.PI / 6; tg.fillStyle = AV.b; tg.beginPath(); tg.arc(rx + Math.cos(a) * (rr + 16), ry + Math.sin(a) * (rr + 16), 7, 0, 7); tg.fill(); }
    pic(rp.j % 10 === 0 ? "outil" : rp.j % 5 === 0 ? "animal" : "plante", rx, ry, 52, AV.c, 4);
    pic(METEO.k, 2872, 250, 70, AV.b, 6);
    if (METEO.t !== null) { tg.strokeStyle = AV.g; tg.lineWidth = 4; tg.strokeRect(2915, 236, 60, 28); tg.fillStyle = METEO.t < 0 ? AV.c : METEO.t > 28 ? AV.r : AV.a; tg.fillRect(2918, 239, 54 * clamp((METEO.t + 10) / 50, 0.04, 1), 22); } }
  /* dalle 2D posée sur la vitre du pupitre : paysage d'un tenant ; portrait en deux rangées, zones 1 à 4 en haut, 5 à 7 en bas, centrées, aucune zone écartée */
  const k = pupK; pg2.setTransform(1, 0, 0, 1, 0, 0);
  if (!tdbPortrait) pg2.drawImage(tdb, 0, 0);
  else { pg2.fillStyle = AV.f; pg2.fillRect(0, 0, pup.width, pup.height); pg2.drawImage(tdb, 0, 0, 1640 * k, TDB_H * k, 0, 0, 1640 * k, TDB_H * k); pg2.drawImage(tdb, 1640 * k, 0, 1432 * k, TDB_H * k, 104 * k, TDB_H * k, 1432 * k, TDB_H * k); }
  const lu = pg2.createLinearGradient(0, 0, pup.width * 0.6, pup.height); lu.addColorStop(0, "rgba(255,255,255,0.06)"); lu.addColorStop(0.5, "rgba(255,255,255,0)"); pg2.fillStyle = lu; pg2.fillRect(0, 0, pup.width, pup.height);
  majHud();
}
const hud = $("hud");
function majHud() { if (!hud || !M) return; const pret = J.laserT <= 0 && J.laserC <= 0;
  const pi = k => (PIC_C[k] || !PICG[k]) ? `<svg viewBox="0 0 24 24" width="1.75em" height="1.75em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PIC_C[k] || PIC[k]}"/></svg>` : gSvg(k, "currentColor", ' width="1.75em" height="1.75em"');
  const jg = (k, c) => `<b class="jg"><i style="width:${Math.round(clamp(k, 0, 1) * 100)}%;background:${c}"></i></b>`, pts = (n, max) => `<b class="pt">${"<i></i>".repeat(Math.max(0, n))}${"<i class=v></i>".repeat(Math.max(0, max - n))}</b>`;
  hud.innerHTML = (J.ch > 75 ? `<span class="${J.ch > 90 ? "r" : "a"}">${pi("surchauffe")}${jg(J.ch / 100, J.ch > 90 ? "#ff4636" : "#ffa726")}</span>` : "")
    + `<span class="${pret ? "" : "e"}">${pi("laser")}${pret ? "" : jg(J.laserC > 0 ? 1 - J.laserC / LASER.charge : 1 - J.laserT / LASER.recharge, "#5ccbf2")}</span>`
    + (J.eau ? "" : `<span class="r">${pi("baril")}</span>`)
    + `<span class="${J.mis ? "" : "e"}">${pi("missile")}${J.mis ? pts(J.mis, nbMis()) : jg(1 - J.misT / (12 - 2 * prog.amel.missiles), "#ffe3a0")}</span>`
    + (J.epee > 0 ? `<span class="a">${pi("lame")}${jg(J.epee / (25 + 8 * prog.amel.lame), "#ffa726")}</span>` : J.coups ? `<span class="e">${pi("poing")}${pts(J.coups, 6 - prog.amel.lame)}</span>` : "")
    + (M.faible > 0 ? `<span class="r">${pi("cou")}</span>` : ""); }

/* ================= météo réelle (hors page hébergée) ================= */
const METEO = { k: "nuage", t: null };
let meteoTxt = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop().replace(/_/g, " ");
const CODES = { 0: "clair", 1: "peu nuageux", 2: "nuageux", 3: "couvert", 45: "brouillard", 51: "bruine", 61: "pluie faible", 63: "pluie", 71: "neige", 80: "averses", 95: "orage" };
try { navigator.geolocation.getCurrentPosition(p => fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.coords.latitude.toFixed(2)}&longitude=${p.coords.longitude.toFixed(2)}&current=temperature_2m,weather_code`).then(r => r.json()).then(j => { const c = j.current.weather_code; METEO.t = Math.round(j.current.temperature_2m); METEO.k = c <= 1 ? "soleil" : c <= 3 ? "nuage" : c <= 48 ? "brume" : c >= 95 ? "orage" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "neige" : "pluie"; meteoTxt += ", " + Math.round(j.current.temperature_2m) + " °C, " + (CODES[j.current.weather_code] || "variable"); }).catch(() => {}), () => {}, { timeout: 8000 }); } catch (e) {}

/* ================= écrans ================= */
const carte = $("carte"), ecran = $("ecran");
let tenirClavier = null;
addEventListener("keydown", e => { if ((e.code === "Space" || e.code === "Enter") && !ecran.hidden && tenirClavier && !e.repeat) { e.preventDefault(); tenirClavier[0](); } });
addEventListener("keyup", e => { if ((e.code === "Space" || e.code === "Enter") && tenirClavier) tenirClavier[1](); });
const MOINS = matchMedia("(prefers-reduced-motion: reduce)").matches;
function tenir(bt, fait) {
  let t0 = 0, raf = 0; const barre = bt.querySelector("i");
  const pas = () => { const k = Math.min(1, (performance.now() - t0) / 1100); barre.style.width = k * 100 + "%"; if (k >= 1) { fait(); return; } raf = requestAnimationFrame(pas); };
  bt.addEventListener("pointerdown", e => { e.preventDefault(); Son.init(); Son.relais(); t0 = performance.now(); pas(); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(ev => bt.addEventListener(ev, () => { cancelAnimationFrame(raf); barre.style.width = "0"; }));
  tenirClavier = [() => { if (!raf || barre.style.width === "0px" || barre.style.width === "0") { Son.init(); t0 = performance.now(); pas(); } }, () => { cancelAnimationFrame(raf); raf = 0; barre.style.width = "0"; }];
}
function demarrer() { Son.ton(60, 2, "sawtooth", 0.3, 60); nouveau(); mode = "combat"; ecran.hidden = true; if (!tactile) try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch (e) {} }
/* le catalogue affiche les noms du Lore (Offspring, « Deus Ex Maukie-na »), valables pour toutes les langues */
let LORE = {}; const IDS_LORE = ["lutteur", "colosse", "volant", "amphibie", "colonie", "hydre", "drake", "orang", "griffon", "wyverne", "wyrm", "squelette", "brasier", "pustule", "regenere", "salamandre", "givre"];
/* 29 nov. 2026 (Mauk Tenieb) : à chaque passage au catalogue, les noms du Lore se redistribuent au hasard entre les formes */
function tirerLore() { const o = OFFSPRING.slice().sort(() => Math.random() - 0.5); LORE = {}; IDS_LORE.forEach((id, k) => LORE[id] = o[k % o.length]); }
tirerLore();
/* 1er déc. 2026 (Mauk Tenieb) : dé commun à tous les jeux de l'écosystème — le dé rose translucide de la borne d'Insert Koin, ses trois vues pour le lancer, ses faces dessinées (de.js) */
const DE_PH = ["../insertkoin/de-a.webp", "../insertkoin/de-b.webp", "../insertkoin/de-c.webp"];
function lancerDe(bt, fin) { const im = bt.querySelector(".dimg"); if (!im || matchMedia("(prefers-reduced-motion:reduce)").matches) return fin();
  bt.classList.remove("roule"); void bt.offsetWidth; bt.classList.add("roule"); const t0 = performance.now(); let k = 0;
  [0, 155, 270, 395, 490].forEach((t, i) => setTimeout(() => Son.ton(900 + Math.random() * 500, 0.035, "square", i ? 0.05 / i : 0.07, -200), t));
  const iv = setInterval(() => { const t = performance.now() - t0; if (t < 600) im.src = DE_PH[++k % 3]; else { clearInterval(iv); im.src = DE_PH[Math.floor(Math.random() * 3)]; setTimeout(fin, 420); } }, 90); }
/* 1er déc. 2026 (Mauk Tenieb) : choix du monstre sur un rouleau — tambour vertical à faire glisser, une seule carte de face, comme la roue d'un jeu physique */
let rouIdx = 0;
function montRouleau() { const rou = carte.querySelector(".rouleau"); if (!rou) return; const tb = rou.querySelector(".tambour"), cs = [...tb.children], N = cs.length, A = 360 / N;
  let rot = rouIdx * A, v = 0, glisse = null, bouge = 0, dernCran = Math.round(rot / A), raf = 0;
  const H = () => cs[0].offsetHeight || 160, Rz = () => H() / 2 / Math.tan(Math.PI / N) + 4;
  const pose = () => { rou.style.height = Math.round(H() * 1.95) + "px"; rou.style.setProperty("--hc", H() + "px"); const r = Rz(), cur = ((Math.round(rot / A) % N) + N) % N; tb.style.transform = `translateZ(${-r}px) rotateX(${rot}deg)`;
    cs.forEach((c, i) => { const d = ((i * A - rot) % 360 + 540) % 360 - 180; c.style.transform = `rotateX(${-i * A}deg) translateZ(${r}px)`; c.style.opacity = Math.abs(d) > 70 ? 0 : (1 - Math.abs(d) / 60).toFixed(2); c.style.filter = i === cur ? "" : "brightness(.55)"; c.classList.toggle("face", i === cur); c.tabIndex = i === cur ? 0 : -1; });
    const k = Math.round(rot / A); if (k !== dernCran) { dernCran = k; Son.ton(2400, 0.018, "square", 0.035, 0); try { navigator.vibrate?.(4); } catch {} } rouIdx = cur; };
  const vers = cible => { cancelAnimationFrame(raf); const t0 = performance.now(), r0 = rot; const pas = t => { const k = Math.min(1, (t - t0) / 320), e = 1 - Math.pow(1 - k, 3); rot = r0 + (cible - r0) * e; pose(); if (k < 1) raf = requestAnimationFrame(pas); }; raf = requestAnimationFrame(pas); };
  const lache = () => { cancelAnimationFrame(raf); let t0 = performance.now(); const pas = t => { const k = Math.min(4, (t - t0) / 16.7); t0 = t; if (Math.abs(v) > 0.05) { rot += v * k; v *= Math.pow(0.93, k); pose(); raf = requestAnimationFrame(pas); } else vers(Math.round(rot / A) * A); }; raf = requestAnimationFrame(pas); };
  rou.addEventListener("pointerdown", e => { cancelAnimationFrame(raf); glisse = { y: e.clientY, t: performance.now(), id: e.pointerId }; bouge = 0; v = 0; });
  rou.addEventListener("pointermove", e => { if (!glisse) return; const dy = e.clientY - glisse.y, dt = Math.max(1, performance.now() - glisse.t); bouge += Math.abs(dy); if (bouge > 6 && !glisse.cap) { glisse.cap = 1; try { rou.setPointerCapture(glisse.id); } catch {} } const d = -dy * A / H(); rot += d; v = d * 16 / dt; glisse.y = e.clientY; glisse.t = performance.now(); pose(); });
  const fin = e => { if (!glisse) return; glisse = null; if (bouge > 6) { rou.dataset.glisse = "1"; setTimeout(() => delete rou.dataset.glisse, 50); lache(); } };
  rou.addEventListener("dragstart", e => e.preventDefault()); rou.addEventListener("pointerup", fin); rou.addEventListener("pointercancel", fin);
  rou.addEventListener("wheel", e => { e.preventDefault(); vers((Math.round(rot / A) + Math.sign(e.deltaY)) * A); }, { passive: false });
  rou.addEventListener("keydown", e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); vers((Math.round(rot / A) + (e.key === "ArrowDown" ? 1 : -1)) * A); } });
  cs.forEach((c, i) => c.addEventListener("click", e => { if (rou.dataset.glisse || !c.classList.contains("face")) { e.stopImmediatePropagation(); e.preventDefault(); if (!rou.dataset.glisse) { const k = Math.round(rot / A); let d = ((i - k) % N + N) % N; if (d > N / 2) d -= N; vers((k + d) * A); } } }, true));
  requestAnimationFrame(pose); addEventListener("resize", pose); }
const ENNEMIS = [["lutteur", "Lutteur"], ["colosse", "Colosse"], ["volant", "Volant"], ["amphibie", "Amphibie"], ["colonie", "Colonie"]];
const FORMES = [["hydre", "Hydre", "lutteur"], ["drake", "Drake", "lutteur"], ["orang", "Orang-outan", "colosse"], ["griffon", "Griffon", "volant"], ["wyverne", "Wyverne", "volant"], ["wyrm", "Wyrm", "amphibie"], ["squelette", "Squelette", "lutteur"], ["brasier", "Brasier", "lutteur"], ["pustule", "Pustuleux", "lutteur"], ["regenere", "Régénérant", "lutteur"], ["salamandre", "Salamandre", "amphibie"], ["givre", "Givre", "colosse"]];
/* 1er déc. 2026 : ordre d'affichage du catalogue — les silhouettes proches (théropodes : squelette, brasier, pustuleux, régénérant) alternent avec les autres au lieu de se suivre */
const FORMES_AFF = ["hydre", "squelette", "drake", "brasier", "orang", "pustule", "griffon", "regenere", "wyverne", "salamandre", "wyrm", "givre"].map(id => FORMES.find(f => f[0] === id));
const NOMS = Object.fromEntries([...ENNEMIS, ...FORMES].map(e => [e[0], e[1]]));
let choixForme = null;
let choix = "partie";
/* clavier miniature : la touche à presser s'allume (position physique, valable en AZERTY comme en QWERTY) */
const kb = lit => { let r = ""; [[0, 10], [1.5, 9], [3, 7]].forEach(([o, n], y) => { for (let i = 0; i < n; i++) { const on = lit.includes(y + ":" + i); r += `<rect x="${1 + o + i * 5}" y="${1 + y * 5}" width="4" height="4" rx=".6" fill="${on ? "#ffa726" : "none"}" stroke="${on ? "#ffa726" : "#6d6457"}" stroke-width=".6"/>`; } });
  const on = lit.includes("sp"); return `<svg class="kb" viewBox="0 0 52 21" aria-hidden="true">${r}<rect x="13" y="16" width="22" height="4" rx=".6" fill="${on ? "#ffa726" : "none"}" stroke="${on ? "#ffa726" : "#6d6457"}" stroke-width=".6"/></svg>`; };
/* 1er déc. 2026 : touches dessinées (dessus de touche, comme sur le clavier) au lieu des mini-claviers illisibles ; flèches pour marcher et esquiver (identiques en AZERTY et QWERTY), E, V, R et espace à la même place sur les deux */
const FL = { h: "M12 17V7M8 11l4-4 4 4", g: "M17 12H7M11 8l-4 4 4 4", d: "M7 12h10M13 8l4 4-4 4", b: "M12 7v10M8 13l4 4 4-4" };
const DEMI = { E: [0, 2], R: [0, 3], G: [1, 4], V: [2, 3] };
const demiClavier = k => { const [ly, lx] = DEMI[k]; let r = ""; for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { const on = y === ly && x === lx; r += `<rect x="${1 + y * 5 + x * 11}" y="${1 + y * 10}" width="9" height="8" rx="1.5" fill="${on ? "#ffa726" : "#2a241d"}" stroke="${on ? "#ffa726" : "#6d6457"}" stroke-width="${on ? 1.2 : .8}"/>`; } return `<svg class="kb kc" viewBox="0 0 66 30" aria-hidden="true">${r}</svg>`; };
const kc = (...ks) => { if (ks.length === 1 && DEMI[ks[0]]) return demiClavier(ks[0]); let x = 0, r = ""; ks.forEach(k => { const w = k === "sp" ? 44 : 22; r += `<rect x="${x + 1}" y="1" width="${w - 2}" height="22" rx="3" fill="#2a241d" stroke="#ffa726" stroke-width="1.4"/>` + (FL[k] ? `<path d="${FL[k]}" transform="translate(${x + w / 2 - 12} 0)" fill="none" stroke="#ffe3a0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : k === "sp" ? `<path d="M${x + 12} 13v4h${w - 24}v-4" fill="none" stroke="#ffe3a0" stroke-width="2" stroke-linecap="round"/>` : `<text x="${x + w / 2}" y="17" text-anchor="middle" font-family="'B612 Mono',monospace" font-size="14" font-weight="700" fill="#ffe3a0">${k}</text>`); x += w + 3; }); return `<svg class="kb kc" viewBox="0 0 ${x - 1} 24" aria-hidden="true">${r}</svg>`; };
const souris = clic => `<svg class="kb" viewBox="0 0 24 24" fill="none" stroke="#6d6457" stroke-width="1.4" aria-hidden="true"><path d="M7 7a5 5 0 0 1 10 0v9a5 5 0 0 1-10 0zM12 2v7M7 9h10"/>${clic ? `<path d="M7 9V7a5 5 0 0 1 5-5v7z" fill="#ffa726" stroke="#ffa726"/>` : `<path d="M2 12h3M19 12h3M12 22v-1" stroke="#ffa726"/>`}</svg>`;
const etoiles = (score, nuit) => { const k = Math.round(5 * clamp(score / (1000 * (nuit || 1) + 1100), 0, 1)); return `<b class="et">${svgP("etoile", "#ffa726").replace('fill="none"', 'fill="#ffa726"').repeat(k)}${svgP("etoile", "#4a4036").repeat(5 - k)}</b>`; };
function allumage() {
  mode = "allumage"; ecran.hidden = false; ecran.classList.add("titre");
  const carteE = (id, nom, img) => (nom = LORE[id] ? LORE[id][0] : nom, `<button class="ennemi${img ? "" : " ic"}${choix === id ? " fait" : ""}" data-choix="${id}" aria-label="${nom}">${img ? (VARIANTES[img] ? `<img src="img/c/${img}-0.jpg" alt="" data-v="${VARIANTES[img]}" data-i="0">` : `<img src="img/${img}.jpg" alt="">`) : id === "aleatoire" ? `<img class="dimg" src="${DE_PH[0]}" alt="">` : `<svg viewBox="0 0 24 24" fill="none" stroke="#1d1f1a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M15 5h.01M18 8h.01M19 3h.01"/></svg>`}${img ? `<span>${nom}</span>` : ""}</button>`);
  tirerLore(); tenirClavier = null; carte.innerHTML = `<div class="tete" aria-label="${NOM}">${svgP("cabine", "#ffe3a0", 1.6)}</div><div class="choix rou"><div class="col">${carteE("partie", "Kampaign", null)}${carteE("aleatoire", "⚄", null)}</div><div class="rouleau" tabindex="0" aria-label="Monstres"><div class="tambour">${ENNEMIS.map(([id, n]) => carteE(id, n, id)).join("")}${FORMES_AFF.map(([id, n]) => carteE(id, n, id)).join("")}</div></div></div>
  <div class="touches">${(tactile ? [["cou"], ["esquive"], ["poing"], ["laser"], ["missile"], ["saut"], ["vapeur"]] : [["cou", souris(0)], ["avance", kc("h")], ["esquive", kc("g", "d")], ["recule", kc("b")], ["poing", souris(1)], ["laser", kc("E")], ["missile", kc("sp")], ["saut", kc("V")], ["vapeur", kc("R")]].concat(bouclier() ? [["garde", kc("G")]] : [])).map(([k, t]) => `<div>${svgP(k, k === "laser" ? "#e9a066" : k === "missile" ? "#c98a6a" : "#e3dccb")}${t || ""}</div>`).join("")}</div>
  ${prog.palmares.length ? `<details class="palm"><summary aria-label="Hall of Fame">${svgP("coupe", "#ffe3a0")}<b class="pt">${"<i></i>".repeat(Math.min(prog.victoires, 30))}</b></summary><ol>${prog.palmares.map(x => `<li>${x.forme ? `<img src="${VARIANTES[x.forme] ? `img/c/${x.forme}-0.jpg` : `img/${x.forme}.jpg`}" alt="">` : svgP("robot", "#ffe3a0")}${etoiles(x.score, x.nuit)}<b class="pt">${"<i></i>".repeat(Math.min(x.nuit, 12))}</b></li>`).join("")}</ol></details>` : ""}`;
  /* 29 nov. 2026 (Mauk Tenieb) : zéro bouton d'allumage — un clic sur une carte lance la partie */
  requestAnimationFrame(() => teleprompteur(ecran));
  montRouleau(); carte.querySelectorAll("[data-choix]").forEach(bt => bt.onclick = () => { if (bt.dataset.choix === "aleatoire" && !bt.dataset.lance) { bt.dataset.lance = "1"; Son.init(); return lancerDe(bt, () => bt.click()); } choix = bt.dataset.choix; carte.querySelectorAll("[data-choix]").forEach(x => x.classList.toggle("fait", x === bt)); Son.init(); Son.relais(); const f = FORMES.find(e => e[0] === choix); choixForme = f ? f[0] : null; nuitN = choix === "partie" ? 1 : choix === "aleatoire" ? 1 + Math.floor(Math.random() * 5) : ENNEMIS.findIndex(e => e[0] === (f ? f[2] : choix)) + 1; ecran.classList.remove("titre"); demarrer(); });
}
function fin(gagne) {
  if (mode !== "combat") return; mode = "fin"; videJets(); document.exitPointerLock?.(); ecran.hidden = false;
  const sec = Math.round((performance.now() - J.debut) / 1000), mm = n => Math.floor(n / 60) + " min " + String(n % 60).padStart(2, "0") + " s";
  const nomE = M.nom || NOMS[M.forme] || NOMS[M.type] || "Monstre", score = gagne ? 1000 * nuitN + Math.max(0, 600 - sec) + Math.round(J.structure) * 5 : Math.round((1 - M.hp / M.hpMax) * 500);
  const partie = { d: new Date().toISOString().slice(0, 16).replace("T", " "), mode: choix, ennemi: nomE, forme: M.forme, nuit: nuitN, gagne, sec, structure: Math.round(J.structure), score };
  prog.parties.unshift(partie); prog.parties.length = Math.min(prog.parties.length, 50);
  if (gagne) prog.victoires++;
  /* écosystème Insert Koin (même origine mauktenieb.github.io) : chaque victoire, quel que soit le jeu, rapporte une Koin, plafond 99 */
  if (gagne) try { const k = localStorage.getItem("ik.koins"); localStorage.setItem("ik.koins", String(Math.min(99, (k === null ? 3 : +k || 0) + 1))); } catch {}
  const rang = prog.palmares.filter(x => x.score > score).length, entre = rang < 10;
  sauver();
  const offres = Object.keys(AMEL).filter(k => prog.amel[k] < 3 && prog.victoires >= (AMEL_TARD[k] || 0)).sort(() => Math.random() - 0.5).slice(0, 3);
  const pictoA = k => ({ poing: '<rect x="6" y="9" width="12" height="9" rx="3"/><path d="M8 9V6.5a1.5 1.5 0 0 1 3 0V9M11 9V5.5a1.5 1.5 0 0 1 3 0V9M14 9V6.5a1.5 1.5 0 0 1 3 0V9"/>', blindage: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>', refroid: `<path d="${PIC.givre}"/>`, missiles: `<path d="${PIC.missile}"/>`, laser: `<path d="${PIC.laser}"/>`, lame: `<path d="${PIC.lame}"/>`, pilon: '<path d="M8 2h6v9l5 3v3H8zM4 21h16M3 18l2 1M21 18l-2 1"/>' })[k];
  const ic = (d, c = "#ffe3a0", t = 22) => PIC_C[d] ? gSvg(d, c, ` width="${t}" height="${t}"`) : `<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
    P_ROBOT = "robot", P_CROIX = "abattu", P_DEBOUT = '<path d="M12 3v18M7 8l5-5 5 5"/>',
    P_TEMPS = '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>', P_STRUCT = "garde", P_ETOILE = '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    P_REJOUER = '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/>', P_LUNE = '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', P_MENU = '<path d="M4 6h16M4 12h16M4 18h16"/>', P_COUPE = '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/>',
    stat = (p, v) => `<span class="st">${ic(p, "#ffa726", 18)}${v}</span>`, mmss = n => Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
  const jgF = (k, c) => `<b class="jg"><i style="width:${Math.round(clamp(k, 0, 1) * 100)}%;background:${c}"></i></b>`;
  carte.innerHTML = `<div class="bilan" aria-label="${nomE}">${gagne ? ic(P_CROIX, "#ffa726", 44) : ic(P_ROBOT, "#c9302a", 44)}<h1>${nomE}</h1><img class="vign" src="${VARIANTES[M.forme] ? `img/c/${M.forme}-0.jpg` : `img/${M.forme || M.type}.jpg`}" alt="">${gagne ? "" : ic(P_DEBOUT, "#c9302a", 30)}</div><p class="stats">${stat(P_TEMPS, jgF(sec / 600, "#ffa726"))}${gagne ? stat(P_STRUCT, jgF(J.structure / 100, "#ffe3a0")) : ""}${etoiles(score, nuitN)}</p>`
    + (gagne && prog.victoires === 3 ? `<p class="stats">${stat(P_STRUCT, kc("G"))}</p>` : "")
    + (gagne && offres.length ? `<div class="choix amel">${offres.map(k => `<button class="ennemi" data-amel="${k}" aria-label="${AMEL[k][0]} ${prog.amel[k] + 1}/3">${svgP({ poing: "poing", blindage: "garde", refroid: "givre", missiles: "missile", laser: "laser", lame: "lame", pilon: "pilon" }[k], "#ffa726")}<b class="pt niv">${"<i></i>".repeat(prog.amel[k] + 1)}${"<i class=v></i>".repeat(2 - prog.amel[k])}</b></button>`).join("")}</div>` : "")
    + (entre ? `<div class="row"><button id="inscrire" aria-label="Hall of Fame">${ic(P_COUPE)}<b class="pt">${"<i></i>".repeat(10 - rang)}</b></button></div>` : "")
    + `<button class="tenir" id="re" aria-label="${choix === "partie" && gagne ? "+1" : "↻"}"><i></i>${choix === "partie" && gagne ? ic(P_LUNE, "#ffe3a0", 26) + `<b class="pt">${"<i></i>".repeat(Math.min(nuitN + 1, 12))}</b>` : ic(P_REJOUER, "#ffe3a0", 26)}</button><div class="row"><button id="menu" aria-label="☰">${ic(P_MENU)}</button></div>`;
  let choisi = !(gagne && offres.length);
  carte.querySelectorAll("[data-amel]").forEach(bt => bt.onclick = () => { if (choisi) return; choisi = true; prog.amel[bt.dataset.amel]++; sauver(); carte.querySelectorAll("[data-amel]").forEach(x => x.classList.toggle("fait", x === bt)); Son.relais(); });
  if (entre) $("inscrire").onclick = () => { if ($("inscrire").disabled) return; prog.palmares.push(Object.assign({}, partie)); prog.palmares.sort((a, b) => b.score - a.score); prog.palmares.length = Math.min(prog.palmares.length, 10); sauver(); $("inscrire").disabled = true; $("inscrire").classList.add("fait"); Son.relais(); };
  if (choix === "partie") { if (gagne) nuitN++; else nuitN = 1; }
  $("menu").onclick = () => allumage();
  tenir($("re"), () => { corps.rotation.z = 0; corps.position.y = 0; demarrer(); });
}

/* ================= boucle ================= */
function taille() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; hauteurCab(w / h < 1.25); placeKerema(w / h); plieTdb(w / h < 1.25); renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.fov = w / h < 1.25 ? Math.min(100, 2 * Math.atan(Math.tan((w / h < 0.9 ? 38 : 42) * Math.PI / 180) / (w / h)) * 180 / Math.PI) : 70; camera.updateProjectionMatrix(); placeTdb(); }
new ResizeObserver(taille).observe(canvas);
addEventListener("resize", taille); taille();
let dern = performance.now(), acc = 0, gel = 0, ralenti = 0, rouge = 0;
const flash = $("flash");
nouveau(); allumage();
let moyDt = 1 / 60, dernAjust = 0, modeLeger = false;
function boucle(t) {
  const dtr = Math.min(0.1, (t - dern) / 1000); dern = t;
  /* fluidité : résolution adaptative, vise 55 images par seconde et plus */
  moyDt = moyDt * 0.95 + dtr * 0.05;
  if (t - dernAjust > 1500) { dernAjust = t; const pr = renderer.getPixelRatio(), max = Math.min(matchMedia("(pointer:coarse)").matches ? 1.5 : 2, devicePixelRatio || 1);
    /* budget 16,7 ms : on coupe d'abord l'occlusion ambiante (la passe la plus chère sur puce intégrée), puis on baisse la définition */
    if (moyDt > 1 / 45 && aoPass && aoPass.enabled) { aoPass.enabled = false; moyDt = 1 / 55; }
    /* mode léger, une seule fois : si la définition touche déjà son plancher et que l'image reste lente (carte graphique intégrée), on coupe le halo lumineux et l'ombre de la cabine, et on abaisse le plancher */
    /* 1er déc. 2026 : la définition sous 1 crénelait tout ; le mode léger passe avant, et le plancher remonte à 0,7 */
    else if (moyDt > 1 / 40 && pr <= Math.min(1, max) + 0.01 && !modeLeger) { modeLeger = true; bloom.enabled = false; soleilCab.castShadow = false; soleil.shadow.mapSize.set(512, 512); soleil.shadow.map?.dispose(); soleil.shadow.map = null; moyDt = 1 / 50; }
    const npr = moyDt > 1 / 45 ? Math.max(Math.min(max, modeLeger ? 0.7 : 1), pr - 0.15) : moyDt < 1 / 58 ? Math.min(max, pr + 0.1) : pr; if (Math.abs(npr - pr) > 0.01) { renderer.setPixelRatio(npr); taille(); } }
  if (ralenti > 0) ralenti -= dtr;
  let dt = dtr * (ralenti > 0 ? 0.3 : 1); if (gel > 0) { gel -= dtr; dt = 0; }
  try {
    majManette(dtr);
    if (mode === "combat") { majTampon(dt); majRobot(dt); const n = Math.max(1, Math.ceil(Math.max(M.vit || 0, 30) * dt / 1.5)); for (let i = 0; i < n && mode === "combat"; i++) { majMonstre(dt / n); separer(); } }
    else if (M && M.etat === "mort") majMonstre(dt);
    /* regard, secousses, roulis de la tête */
    J.secousse *= Math.pow(0.05, dt); if (MOINS) J.secousse = Math.min(J.secousse, 0.4); /* skill game-feel, point 6 : mouvement réduit = secousses bridées */
    const sh = J.secousse, tps = t / 1000;
    regard.rotation.set(J.tangage + Math.sin(tps * 31) * sh * 0.006, J.lacet + Math.sin(tps * 27) * sh * 0.006, 0, "YXZ");
    tete.rotation.z = lerp(tete.rotation.z, J.chute ? 1.2 : J.eq * 0.12, 1 - Math.pow(0.02, dt));
    tete.position.y = lerp(tete.position.y, J.chute ? 14 : 55 + Math.abs(Math.sin(J.pasPh * Math.PI)) * 0.6, 1 - Math.pow(0.05, dt));
    /* bras et manettes */
    bras.forEach(b => { const u = b.userData, actif = J.frappeT > 0 && Math.sign(J.frappeCote) === u.sx;
      const e = 0.55 - J.frappeT, ext = actif ? (e < 0.12 ? e / 0.12 : e < 0.32 ? 1 : Math.max(0, 1 - (e - 0.32) / 0.23)) : 0; /* jaillit en 0,12 s, reste tendu 0,2 s, revient */ u.ext = lerp(u.ext, ext, 1 - Math.exp(-60 * dtr)); u.garde = lerp(u.garde, J.garde ? 1 : 0, 1 - Math.exp(-10 * dtr));
      /* au repos sous la vitre ; au coup, le bras monte dans le champ et le poing converge vers la croix, 45 m devant */
      /* le poing suit le cadrage de la souris : il part vers le point visé par la croix, 45 m devant l'œil */
      b.position.set(u.sx * lerp(lerp(8, 3.5, u.garde), 3.4, u.ext), lerp(lerp(-15, -4, u.garde), -3.2, u.ext), -1 - u.ext * 16);
      camera.getWorldPosition(oeilB); camera.getWorldDirection(visB); cibleB.copy(oeilB).addScaledVector(visB, 45); tete.worldToLocal(cibleB); cibleB.sub(b.position);
      const yaw = Math.atan2(-cibleB.x, -cibleB.z), pitch = Math.atan2(cibleB.y, Math.hypot(cibleB.x, cibleB.z));
      { const E = epaules[u.k], S = E.ep.position, C = b.position, dir = C.clone().sub(S), L = dir.length(), qd = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        for (const [m, off, sc] of [[E.haut, 0, 1], [E.verin, 1.6, 0.92], [E.frette, 0, 0]]) { m.quaternion.copy(qd); m.position.copy(S).addScaledVector(dir, 0.5); if (off) m.position.x += -u.sx * off; m.scale.set(1, sc ? L * sc : 1.2, 1); } }
      { const l = b.lame, cible = J.epee > 0 ? 1 : 0; l.scale.z = lerp(l.scale.z, cible + 0.001, 1 - Math.exp(-6 * dtr)); l.visible = l.scale.z > 0.01; }
      b.rotation.order = "YXZ"; b.rotation.y = lerp(-u.sx * u.garde * 0.6, yaw, u.ext); b.rotation.x = lerp(u.garde * 0.5, pitch, u.ext); });
    mancheG.rotation.x = keys.w ? -0.35 : keys.s ? 0.3 : 0; mancheG.rotation.z = keys.q ? 0.3 : keys.d ? -0.3 : 0;
    mancheD.rotation.x = J.frappeT > 0 ? -0.5 : J.garde ? 0.35 : 0;
    const alarme = J.chute || J.arret > 0 || J.ch > 80 || Math.abs(J.eq) > .7 || M.etat === "menace";
    if (J.cabine < 35 && !J.sirene) { J.sirene = true; Son.joue("alarme", 0.45); }
    majViseur();
    voyant.material.emissive.setHex(alarme && Math.floor(t / 300) % 2 ? 0xff2a10 : J && J.laserT <= 0 && J.laserC <= 0 ? 0xff7a20 : 0x000000); /* voyant orange : laser prêt */
    lampeCab.intensity = J.arret > 0 ? 0.15 : 0.9;
    acc += dt; if (acc > 0.08) { acc = 0; if (seis.length > 120) seis.splice(0, seis.length - 120); seis.push((Math.random() - .5) * 4 + (M.etat === "charge" ? (Math.random() - .5) * 40 : 0)); dessineTdb(); }
    for (let i = etins.length - 1; i >= 0; i--) { const sp = etins[i], u = sp.userData; u.t += dtr; sp.position.addScaledVector(u.v, dtr); if (!u.vap) u.v.y -= 40 * dtr; else { const k = u.t / u.d; sp.scale.setScalar((u.s0 || 1.5) * (1 + u.t * (u.g || 2))); u.v.multiplyScalar(Math.pow(0.4, dtr)); u.v.y += 0.6 * dtr; sp.material.rotation += (u.rot || 0) * dtr; } sp.material.opacity = u.vap && u.o0 ? u.o0 * Math.min(1, u.t / 0.12) * Math.pow(Math.max(0, 1 - u.t / u.d), 1.5) : Math.max(0, 1 - u.t / u.d); if (u.t > u.d) { scene.remove(sp); sp.material.dispose(); etins.splice(i, 1); } }
    rouge = Math.max(0, rouge - dtr * 2.5); flash.style.opacity = rouge.toFixed(2);
    queue.forEach((g, i) => { g.rotation.y = Math.sin(t / 700 + i * 0.6) * 0.18; g.rotation.x = -0.12; });
    if (mode === "combat") majPouvoirs(dt); animer(dt, t / 1000);
    for (let i = nuages.length - 1; i >= 0; i--) { const sp = nuages[i]; sp.userData.v += dt; sp.scale.setScalar(8 + sp.userData.v * 22); sp.position.y += dt * 4; sp.material.rotation += dt * 0.15; sp.material.opacity = 0.9 * Math.min(1, sp.userData.v / 0.15) * Math.pow(Math.max(0, 1 - sp.userData.v / 2.2), 1.3); if (sp.userData.v > 2.2) { scene.remove(sp); sp.material.dispose(); nuages.splice(i, 1); } }
    ciel.uniforms.t.value = t / 1000;
    etalon.uniforms.t.value = (t || 0) / 1000 % 100; tete.updateWorldMatrix(true, false); racineCab.matrix.copy(tete.matrixWorld); racineCab.matrixWorldNeedsUpdate = true; { const tp = new THREE.Vector3().setFromMatrixPosition(tete.matrixWorld); soleilCab.target.position.copy(tp); soleilCab.position.copy(tp).addScaledVector(dirSoleil, 20); soleilCab.target.updateMatrixWorld(); } composer.render(); majPupitre();
  } catch (err) { console.error(err); }
  requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);
/* 30 nov. 2026 (Mauk Tenieb) : Baku Boom interrompt KorhoBot et ramène dans la Borne d'Insert Koin, dans la langue du joueur ; la partie interrompue reste hors palmarès */
window.__ikBoom = () => { mode = "interrompu"; try { document.exitPointerLock?.(); Son.ctx?.suspend(); } catch (e) {}
  const R = /github\.io$/.test(location.hostname) ? "https://mauktenieb.github.io/insertkoin/" : "../insertkoin/";
  location.href = R + (lireLang() === "fr" ? "fr.html" : ""); };
window.__cabine = { PETROLE, ticket, surfaceMonstre, plaieVisee, get plaies() { return plaies.length; }, get modeLeger() { return modeLeger; }, composer, bloom, get aoPass() { return aoPass; }, get modeleVu() { return modeleVu; }, get MOD() { return MOD; }, WY, SQ, touche, sauter, VT, trace, get M() { return M; }, set forme(f) { choixForme = f; choix = f || "partie"; }, fin, get prog() { return prog; }, bras, allumage, missiles, get vols() { return vols; }, frappeT: () => J.frappeT, Son, penetration, TETE_SPH, tetM, monstre, zoneMorte, appui, relache, majTampon, get tampon() { return tampon; }, get cou() { const v = new THREE.Vector3(); pointFaible.getWorldPosition(v); return v; }, demarrer, set nuit(n) { nuitN = n; }, get tickets() { return tickets; }, get J() { return J; }, get M() { return M; }, get essaim() { return essaim; }, get mode() { return mode; }, frapper, laser, resoudreFrappe, vannes, camera, scene, renderer, tete, regard, robot, simule(n, dt = 0.05) { for (let i = 0; i < n; i++) { if (mode !== "combat") break; majRobot(dt); if (mode === "combat") { majMonstre(dt); animer(dt, performance.now() / 1000 + i * dt); separer(); } } } };
