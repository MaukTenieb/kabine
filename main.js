import * as THREE from "three";
import { EffectComposer } from "./jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "./jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "./jsm/postprocessing/OutputPass.js";
import { EXRLoader } from "./jsm/loaders/EXRLoader.js";
import { GTAOPass } from "./jsm/postprocessing/GTAOPass.js";
import { ShaderPass } from "./jsm/postprocessing/ShaderPass.js";

const $ = id => document.getElementById(id);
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
renderer.toneMappingExposure = 0.95;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 4000);
const tactile = matchMedia("(pointer:coarse)").matches;
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), tactile ? 0.5 : 0.65, 0.5, 0.96);
/* occlusion ambiante (GTAO) : contact des pieds au sol, plis de peau, recoins de la cabine — sur ordinateur seulement */
if (!tactile) { const ao = new GTAOPass(scene, camera, innerWidth, innerHeight); ao.updateGtaoMaterial({ radius: 6, distanceExponent: 1.4, thickness: 4, scale: 1.2 }); ao.blendIntensity = 0.85; composer.addPass(ao); }
composer.addPass(bloom); composer.addPass(new OutputPass());
/* étalonnage de pellicule inversible des années 1970 : ombres froides, hautes lumières chaudes, contraste en S,
   saturation retenue, grain animé, aberration chromatique en bord de cadre, vignettage */
const etalon = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, grain: { value: tactile ? 0.035 : 0.05 } },
  vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader: `uniform sampler2D tDiffuse;uniform float t,grain;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t*61.7)*43758.5453);}
  void main(){vec2 d=vUv-0.5;float r=dot(d,d);vec2 ca=d*r*0.012;
    vec3 c=vec3(texture2D(tDiffuse,vUv+ca).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-ca).b);
    float l=dot(c,vec3(0.2126,0.7152,0.0722));
    c=mix(vec3(l),c,0.82);
    c*=mix(vec3(0.93,0.99,1.06),vec3(1.06,1.0,0.9),smoothstep(0.15,0.75,l));
    c=c*c*(3.0-2.0*c)*0.35+c*0.65;
    c=c*0.96+0.025;
    c*=1.0-r*0.9;
    c+=(h(vUv*vec2(1920.0,1080.0))-0.5)*grain;
    gl_FragColor=vec4(c,1.0);}` });
composer.addPass(etalon);

/* lumière et ciel suivent l'heure réelle du joueur */
const heure = new Date().getHours() + new Date().getMinutes() / 60;
const nuit = heure < 6.5 || heure >= 20.5, crepu = !nuit && (heure < 8.5 || heure >= 17.5);
const cielHaut = new THREE.Color(nuit ? 0x0b1220 : crepu ? 0x3f4a63 : 0x7f95a6);
const cielBas = new THREE.Color(nuit ? 0x26303d : crepu ? 0x8f7a6a : 0x7d7f80);
scene.fog = new THREE.FogExp2(cielBas.clone().lerp(new THREE.Color(0x777777), 0.2), nuit ? 0.0028 : 0.0011);
scene.add(new THREE.HemisphereLight(cielHaut, 0x202018, nuit ? 0.3 : 0.5));
const soleil = new THREE.DirectionalLight(crepu ? 0xffb27a : 0xffe2c4, nuit ? 0.25 : crepu ? 1.4 : 1.5);
soleil.position.set(260, crepu ? 160 : 420, 120); soleil.target.position.set(0, 0, -250); scene.add(soleil, soleil.target);
soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024); Object.assign(soleil.shadow.camera, { left: -260, right: 260, top: 260, bottom: -260, near: 50, far: 1200 }); soleil.shadow.bias = -0.0008;

/* éclairage d'environnement : panorama HDR réel (Poly Haven, CC0), choisi selon l'heure du joueur */
{
  const pm = new THREE.PMREMGenerator(renderer);
  import(`./tex/${nuit ? "night" : crepu ? "sunset" : "sky"}.exr.js`).then(m => new EXRLoader().load(m.default, t => { t.mapping = THREE.EquirectangularReflectionMapping; scene.environment = pm.fromEquirectangular(t).texture; t.dispose(); }, undefined, () => {})).catch(() => {});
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
const tTole = tex("tole", [1, 1], repliTole), tPeau = tex("peau", [2, 2], repliPeau), tFacade = tex("facade", [1, 3], repliFacade), tSol = tex("sol", [60, 60], repliSol);

/* ================= ciel ================= */
{
  const geo = new THREE.SphereGeometry(3000, 32, 16);
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, depthWrite: false,
    uniforms: { h: { value: cielHaut }, b: { value: cielBas }, t: { value: 0 }, sd: { value: new THREE.Vector3(260, crepu ? 160 : 420, 120).normalize() }, nuit: { value: nuit ? 1 : 0 } },
    vertexShader: "varying vec3 p;varying vec2 vUv;void main(){p=normalize(position);vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader: "uniform vec3 h;uniform vec3 b;uniform float t;uniform vec3 sd;uniform float nuit;varying vec3 p;float hs(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.0-2.0*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 q){float v=0.0,a=0.5;for(int i=0;i<5;i++){v+=a*ns(q);q*=2.03;a*=0.5;}return v;}void main(){float y=p.y;float k=clamp(y*2.2+0.1,0.0,1.0);vec3 c=mix(b,h,k);float s=max(dot(p,sd),0.0);c+=vec3(1.0,0.75,0.5)*pow(s,40.0)*(1.0-nuit)*0.8+vec3(1.0,0.6,0.35)*pow(s,6.0)*0.25*(1.0-nuit);if(y>0.0){vec2 q=p.xz/(y+0.12)*1.6+vec2(t*0.01,0.0);float n=smoothstep(0.45,0.85,fbm(q));vec3 nc=mix(b*0.9,vec3(1.0,0.85,0.7),0.35*(1.0-nuit));c=mix(c,nc,n*0.75*smoothstep(0.0,0.25,y));}if(nuit>0.5&&y>0.1){float st=step(0.9985,hs(floor(p.xz/(y+0.2)*300.0)));c+=vec3(st)*0.8;}gl_FragColor=vec4(c,1.0);}" });
  const dome = new THREE.Mesh(geo, mat); scene.add(dome); window.__ciel = mat;
  /* jour et crépuscule : panorama photographique (pellicule inversible), répété en miroir pour effacer la couture */
  if (!nuit) loader.load("tex/ciel.jpg", t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(3, 1.7); t.offset.set(0, -0.7);
    dome.material = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false, color: crepu ? 0xffffff : 0xd6dde2 }); });
}
const ciel = window.__ciel;

/* ================= sol et ville ================= */
/* sol : la même dalle tirée à deux échelles et deux angles, mêlées par un masque de grande taille, pour casser la répétition */
const matSol = new THREE.MeshStandardMaterial({ map: tSol, color: 0x8a8884, normalMap: nrm("n_sol", 60), normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.9 });
matSol.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `
  vec2 u2 = mat2(0.8, -0.6, 0.6, 0.8) * vMapUv * 0.43 + 0.17;
  float masque = smoothstep(0.35, 0.65, texture2D(map, vMapUv * 0.037 + 0.5).g);
  vec4 sampledDiffuseColor = mix(texture2D(map, vMapUv), texture2D(map, u2), masque) * (0.85 + 0.3 * texture2D(map, vMapUv * 0.011).r);
  diffuseColor *= sampledDiffuseColor;`); };
{
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), matSol);
  sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  const N = 520, box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  const mat = new THREE.MeshStandardMaterial({ map: tFacade, roughness: 0.9, emissiveMap: nuit ? tFacade : null, emissive: nuit ? new THREE.Color(0x553a12) : new THREE.Color(0) });
  /* façades à l'échelle réelle : un panneau d'image = 36 m de large sur 40 m de haut, quelle que soit la taille de l'immeuble */
  mat.onBeforeCompile = sh => {
    sh.vertexShader = "varying float vHaut, vToit;\n" + sh.vertexShader; sh.fragmentShader = "varying float vHaut, vToit;\n" + sh.fragmentShader;
    /* crasse au pied des immeubles, toits en bitume sombre */
    sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(0.0, 16.0, vHaut)) * (vToit > 0.5 ? 0.32 : 1.0);");
    sh.vertexShader = sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
    vec4 wq = modelMatrix * instanceMatrix * vec4(transformed, 1.0); vec3 nq = normalize(mat3(instanceMatrix) * objectNormal);
    vMapUv = abs(nq.y) > 0.5 ? vec2(0.02, 0.02) : vec2((abs(nq.x) > 0.5 ? wq.z : wq.x) / 36.0, wq.y / 40.0);
    vHaut = wq.y; vToit = nq.y;
    #ifdef USE_EMISSIVEMAP
    vEmissiveMapUv = vMapUv;
    #endif`); };
  const villes = new THREE.InstancedMesh(box, mat, N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  /* toits : édicules en tôle sombre, châteaux d'eau sur pieds */
  const NT = 400, matToit = new THREE.MeshStandardMaterial({ color: 0x3a3833, roughness: 0.85, metalness: 0.2 });
  const toits = new THREE.InstancedMesh(box, matToit, NT), cuveG = new THREE.CylinderGeometry(2.6, 2.6, 4.5, 12); cuveG.translate(0, 2.25, 0);
  const cuves = new THREE.InstancedMesh(cuveG, new THREE.MeshStandardMaterial({ color: 0x4a3c30, roughness: 0.8, metalness: 0.3 }), NT);
  let nToit = 0, nCuve = 0;
  let k = 0, graine = 7; const rnd = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  for (let gx = -14; gx <= 14 && k < N; gx++) for (let gz = -14; gz <= 14 && k < N; gz++) {
    const x = gx * 70 + (rnd() - .5) * 6, z = gz * 70 + (rnd() - .5) * 6;   /* rues droites de 20 à 30 m */
    if (Math.hypot(x, z + 250) < 330) continue;               /* arène dégagée : un terrain vague */
    if (rnd() < 0.3) continue;
    const w = 22 + rnd() * 26, d = 22 + rnd() * 26, h = 18 + Math.pow(rnd(), 2) * 120;
    p.set(x, 0, z); s.set(w, h, d); q.identity();
    const coul = new THREE.Color().setHSL(0.07 + rnd() * 0.08, 0.05 + rnd() * 0.08, 0.26 + rnd() * 0.2);
    m.compose(p, q, s); villes.setMatrixAt(k, m); villes.setColorAt(k++, coul);
    /* gradin en retrait sur un immeuble sur deux, puis édicule technique et château d'eau sur le toit */
    let top = h, tw = w, td = d;
    if (rnd() < 0.5 && k < N) { tw = w * (0.55 + rnd() * 0.25); td = d * (0.55 + rnd() * 0.25); const h2 = h * (0.15 + rnd() * 0.35); p.set(x, h, z); s.set(tw, h2, td); m.compose(p, q, s); villes.setMatrixAt(k, m); villes.setColorAt(k++, coul); top = h + h2; }
    if (nToit < NT) { p.set(x + (rnd() - .5) * tw * 0.4, top, z + (rnd() - .5) * td * 0.4); s.set(4 + rnd() * 5, 2.5 + rnd() * 3, 4 + rnd() * 5); m.compose(p, q, s); toits.setMatrixAt(nToit++, m); }
    if (rnd() < 0.35 && nCuve < NT) { p.set(x + (rnd() - .5) * tw * 0.5, top, z + (rnd() - .5) * td * 0.5); s.set(1, 1, 1); m.compose(p, q, s); cuves.setMatrixAt(nCuve++, m); }
  }
  villes.count = k; scene.add(villes); toits.count = nToit; cuves.count = nCuve; scene.add(toits, cuves);
  villes.castShadow = villes.receiveShadow = toits.castShadow = cuves.castShadow = true;
  /* repères d'échelle humaine : lampadaires de 12 m tous les 20 m, voitures, pylônes de 45 m */
  const nL = 94, mGris = new THREE.MeshStandardMaterial({ color: 0x3a3a38, roughness: 0.7, metalness: 0.4 });
  const lampe = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.3, 12, 6).translate(0, 6, 0), mGris, nL);
  const tetes = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.4, 0.6).translate(0.8, 12, 0), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: nuit || crepu ? 0xffc070 : 0x000000, emissiveIntensity: 2 }), nL);
  for (let i = 0; i < nL; i++) { const a = i / nL * Math.PI * 2; m.compose(new THREE.Vector3(Math.cos(a) * 318, 0, Math.sin(a) * 318 - 250), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a + Math.PI), new THREE.Vector3(1, 1, 1)); lampe.setMatrixAt(i, m); tetes.setMatrixAt(i, m); }
  scene.add(lampe, tetes);
  const voit = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 1.5, 4.5).translate(0, 0.75, 0), new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.3 }), 30);
  for (let i = 0; i < 30; i++) { const a = rnd() * Math.PI * 2, r = 150 + rnd() * 150; m.compose(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r - 250), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6), new THREE.Vector3(1, 1, 1)); voit.setMatrixAt(i, m); voit.setColorAt(i, new THREE.Color().setHSL(rnd(), 0.35, 0.35)); }
  voit.castShadow = true; scene.add(voit);
  for (const [px, pz] of [[-260, -420], [240, -90]]) { const py = new THREE.Group(); py.position.set(px, 0, pz);
    for (const [ax, az] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 46, 4), mGris); l.position.set(ax * 0.6, 23, az * 0.6); l.rotation.set(az * -0.012, 0, ax * 0.012); py.add(l); }
    const bras = new THREE.Mesh(new THREE.BoxGeometry(22, 0.8, 0.8), mGris); bras.position.y = 38; py.add(bras); const b2 = bras.clone(); b2.position.y = 44; b2.scale.x = 0.7; py.add(b2);
    py.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(py); }
}

/* ================= robot du joueur et cabine ================= */
const robot = new THREE.Group(); scene.add(robot);            /* pieds au sol, avant = -z */
const tete = new THREE.Group(); tete.position.set(0, 55, 0); robot.add(tete);
const regard = new THREE.Group(); tete.add(regard); regard.add(camera); camera.position.set(0, 0.12, -0.5); /* œil avancé : la vitre gagne de la place sur le pupitre */
const matTole = new THREE.MeshStandardMaterial({ map: tTole, normalMap: nrm("n_tole", 1), normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.7, metalness: 0.45 });
const matSombre = new THREE.MeshStandardMaterial({ color: 0x2e3729, roughness: 0.8, metalness: 0.3 });
const cab = new THREE.Group(); tete.add(cab);
/* UV à l'échelle réelle : un panneau de tôle mesure 1,6 m sur chaque face, sans étirement */
const boiteUV = (w, h, d, k = 1.6) => { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / k, uv.getY(i) * dims[f][1] / k); } return g; };
const bloc = (w, h, d, x, y, z, mat = matTole, rx = 0) => { const b = new THREE.Mesh(boiteUV(w, h, d), mat); b.position.set(x, y, z); b.rotation.x = rx; cab.add(b); return b; };
bloc(5.4, 0.5, 4.6, 0, 1.75, -0.9);                    /* toit */
bloc(5.4, 0.6, 0.3, 0, 1.2, -2.65);                     /* traverse haute : haut de vitre à +0,9 m */
bloc(0.35, 3.0, 0.3, -2.62, 0, -2.65); bloc(0.35, 3.0, 0.3, 2.62, 0, -2.65);   /* montants */
bloc(0.3, 4.0, 4.6, -2.8, -0.2, -0.9); bloc(0.3, 4.0, 4.6, 2.8, -0.2, -0.9);    /* flancs */
bloc(5.4, 1.3, 0.4, 0, -1.55, -2.55, matSombre);       /* allège : bas de vitre à -0,9 m */
bloc(4.6, 0.12, 1.4, 0, -1.2, -1.75, matSombre, 0.5);   /* pupitre incliné vers le pilote */
bloc(5.4, 0.3, 4.6, 0, -2.3, -0.9, matSombre);         /* plancher */
/* tableau de bord : une toile dessinée en direct, posée sur le pupitre */
/* cadrans ronds de la toile (x, y, rayon en pixels) : chaleur, télémètre, horloge à secondes */
const CADRANS = [[150, 250, 118], [710, 330, 55], [1310, 300, 78]];
const tdb = document.createElement("canvas"); tdb.width = 2048; tdb.height = 512; const tg = tdb.getContext("2d");
const tTdb = new THREE.CanvasTexture(tdb); tTdb.colorSpace = THREE.SRGBColorSpace; tTdb.anisotropy = 8;
const ecranTdb = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 1.075), new THREE.MeshStandardMaterial({ map: tTdb, color: 0x8e897c, roughness: 0.62, metalness: 0.2, emissiveMap: tTdb, emissive: 0x141412 }));
ecranTdb.position.set(0, -0.98, -1.9); ecranTdb.rotation.set(-0.72, 0, 0); ecranTdb.scale.setScalar(0.82); /* pupitre redressé vers le pilote : lisible d'un coup d'œil */ cab.add(ecranTdb);
/* le pupitre devient un objet : lunettes de laiton et verres bombés posés sur les cadrans de la toile, rebord de tôle */
{ const P = (cx, cy) => new THREE.Vector3((cx / 2048 - 0.5) * 4.3, (0.5 - cy / 512) * 1.075, 0);
  const laiton = new THREE.MeshStandardMaterial({ color: 0xb08d4a, metalness: 1, roughness: 0.32 });
  const verre = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false });
  for (const [cx, cy, r] of CADRANS) { const p = P(cx, cy), R = r / 2048 * 4.3;
    const lun = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.09, 10, 40), laiton); lun.position.copy(p).z = 0.012; ecranTdb.add(lun);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(R * 3.2, 32, 8, 0, Math.PI * 2, 0, Math.asin(1 / 3.2)), verre); dome.rotation.x = Math.PI / 2; dome.position.copy(p).z = 0.012 - R * 3.2 * Math.cos(Math.asin(1 / 3.2)); ecranTdb.add(dome); }
  const levre = new THREE.Mesh(boiteUV(4.42, 0.08, 0.06), matTole); levre.position.set(0, -0.56, 0.02); ecranTdb.add(levre);
  const levre2 = levre.clone(); levre2.position.y = 0.56; ecranTdb.add(levre2); }
/* vitre : verre réel par-dessus les fissures (reflets du ciel), saleté, coulures et arc d'essuie-glace */
{ const sal = toile(1024, 512, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const a = Math.random() * 0.18; g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 2.4, 0, 7); g.fill(); }
    for (let i = 0; i < 70; i++) { const x = Math.random() * w, y0 = h * (0.45 + Math.random() * 0.55), L = 30 + Math.random() * 120; const gr = g.createLinearGradient(x, y0, x, y0 - L); gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x, y0 - L, 1.5 + Math.random() * 2, L); }
    const bas = g.createLinearGradient(0, h, 0, h * 0.55); bas.addColorStop(0, "rgba(255,255,255,0.45)"); bas.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = bas; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "destination-out"; g.lineWidth = 150; g.strokeStyle = "rgba(0,0,0,0.75)"; g.beginPath(); g.arc(w * 0.5, h * 1.02, h * 0.62, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); g.globalCompositeOperation = "source-over"; });
  const tSal = new THREE.CanvasTexture(sal);
  const glace = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.8), new THREE.MeshPhysicalMaterial({ color: 0x8a7c66, roughness: 0.55, metalness: 0, transparent: true, alphaMap: tSal, opacity: 0.9, depthWrite: false }));
  glace.position.set(0, 0, -2.6); cab.add(glace);
  const reflet = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.8), new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.02, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.12, depthWrite: false }));
  reflet.position.set(0, 0, -2.605); cab.add(reflet); }
/* vitre : teinte et fissures */
const fis = document.createElement("canvas"); fis.width = 1024; fis.height = 512; const fg = fis.getContext("2d");
const tFis = new THREE.CanvasTexture(fis); tFis.colorSpace = THREE.SRGBColorSpace;
const vitre = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.8), new THREE.MeshBasicMaterial({ map: tFis, transparent: true, depthWrite: false }));
vitre.position.set(0, 0, -2.62); cab.add(vitre);
/* pense-bêtes collés au bord de la vitre */
function postit(txt, x, y, rot, coul) {
  const c = toile(256, 256, (g, w, h) => { g.fillStyle = coul; g.fillRect(0, 0, w, h); g.strokeStyle = "#2b2a18"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath();
    if (txt === "recul") { g.moveTo(128, 50); g.lineTo(128, 200); g.moveTo(70, 145); g.lineTo(128, 205); g.lineTo(186, 145); g.moveTo(60, 40); g.lineTo(196, 40); }
    else { g.arc(128, 128, 70, 0, 7); g.moveTo(98, 128); g.lineTo(158, 128); }
    g.stroke(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  m.position.set(x, y, -2.34); m.rotation.z = rot; cab.add(m);
}
postit("recul", -1.95, -1.0, -0.05, "#f4e27a"); postit("cou", 1.95, -1.0, 0.06, "#f1b9a6");
/* manettes : elles bougent avec les commandes */
const manche = x => { const g = new THREE.Group(); g.position.set(x, -1.95, -1.05); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.7, 8), matSombre); t.position.y = 0.35; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 10), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 })); p.position.y = 0.75; g.add(t, p); cab.add(g); return g; };
const mancheG = manche(-0.7), mancheD = manche(0.7);
const voyant = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 8), new THREE.MeshStandardMaterial({ color: 0x5a1a14, emissive: 0x000000 }));
voyant.position.set(2.25, -1.0, -1.95); cab.add(voyant);
const lampeCab = new THREE.PointLight(0xffd9a0, 1.6, 7); lampeCab.position.set(0, 1.2, -0.8); cab.add(lampeCab);
/* bras du robot, visibles sous la vitre */
const bras = [];
for (const sx of [-1, 1]) {
  const g = new THREE.Group(); g.position.set(sx * 7, -8, -2); tete.add(g);
  const av = new THREE.Mesh(boiteUV(3.2, 3.2, 16), matTole); av.position.z = -8; g.add(av);
  const poing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.2, 4.2), matSombre); poing.position.z = -17.5; g.add(poing);
  g.userData = { sx, ext: 0, garde: 0 }; bras.push(g);
}

/* ================= le lutteur quadrupède ================= */
const matPeau = new THREE.MeshStandardMaterial({ map: tPeau, normalMap: nrm("n_peau", 2), normalScale: new THREE.Vector2(1.8, 1.8), roughness: 0.55, metalness: 0.05, color: 0xf4f0e4 });
matPeau.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', 'float rim = pow(1.0 - abs(dot(normalize(vNormal), vec3(0.0,0.0,1.0))), 3.0); gl_FragColor.rgb += rim * vec3(0.12,0.10,0.08);\n#include <dithering_fragment>'); };
const monstre = new THREE.Group(); scene.add(monstre);
const corps = new THREE.Group(); monstre.add(corps);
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
  const m = new THREE.Mesh(g, matPeau); m.position.set(0, 41, -1); corps.add(m);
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
const corne = (x) => { let par = tetM, r = 2.2; const g0 = new THREE.Group(); g0.position.set(x, 5, 1); g0.rotation.set(-0.5, 0, x * 0.05); tetM.add(g0); par = g0;
  for (let i = 0; i < 3; i++) { const L = 5.5 - i, c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r, L, 10).translate(0, L / 2, 0), matOs); c.castShadow = true; par.add(c); const nx = new THREE.Group(); nx.position.y = L; nx.rotation.x = -0.45; c.add(nx); par = nx; r *= 0.62; }
  const pt = new THREE.Mesh(new THREE.ConeGeometry(r, 3, 10).translate(0, 1.5, 0), matOs); par.add(pt); };
corne(-4); corne(4);
/* dents en os le long de la mâchoire, visibles quand elle s'ouvre */
for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.6, 6), matOs); d.position.set(sx * (4.6 - i * 0.55), 0.6, 1 + i * 2.2); machoire.add(d); }

const oeil = x => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd8b04a, emissive: 0xffb030, emissiveIntensity: 3 })); o.position.set(x, 2, 11); tetM.add(o); };
oeil(-4.5); oeil(4.5);
const plaques = []; for (let i = 0; i < 7; i++) { const hh = 8 - Math.abs(i - 3) * 1.1, c = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 3, hh, 10), matOs); c.scale.set(1, 1, 0.8); c.castShadow = true; c.position.set(0, 55 - Math.abs(i - 3) * 0.8, 20 - i * 7); corps.add(c); plaques.push(c); }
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
const pointFaible = new THREE.Mesh(new THREE.SphereGeometry(3.4, 20, 12), new THREE.MeshStandardMaterial({ color: 0x5a2a20, emissive: 0xff9a30, emissiveIntensity: 0, roughness: 0.4 }));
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
/* poussière sous les pas */
const srgb = t => { t.colorSpace = THREE.SRGBColorSpace; return t; };
const tPous = srgb(new THREE.CanvasTexture(toile(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(120,105,88,0.5)'); r.addColorStop(1, 'rgba(120,105,88,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })));
const nuages = [];
const tEtin = srgb(new THREE.CanvasTexture(toile(32, 32, g => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,230,160,1)'); r.addColorStop(0.4, 'rgba(255,150,40,0.8)'); r.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); })));
const tVap = srgb(new THREE.CanvasTexture(toile(64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(235,235,230,0.55)'); r.addColorStop(1, 'rgba(235,235,230,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })));
const etins = [];
function etincelles(pos, n = 18) { for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tEtin, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffffff })); sp.position.copy(pos); sp.scale.setScalar(2.5 + Math.random() * 2); sp.userData = { v: new THREE.Vector3((Math.random() - .5) * 40, Math.random() * 30, (Math.random() - .5) * 40), t: 0, d: 0.7 + Math.random() * 0.5 }; scene.add(sp); etins.push(sp); } }
let vapT = 0;
function vapeur() { vapT -= 1 / 60; if (vapT > 0) return; vapT = 0.06; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tVap, transparent: true, depthWrite: false })); const p = new THREE.Vector3((Math.random() - .5) * 4, -1.5, -3.4); tete.localToWorld(p); sp.position.copy(p); sp.scale.setScalar(1.5); sp.userData = { v: new THREE.Vector3((Math.random() - .5) * 2, 3 + Math.random() * 2, 0), t: 0, d: 1.6, vap: true }; scene.add(sp); etins.push(sp); }
function poussiere(pos) { for (let i = 0; i < 3; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tPous, transparent: true, depthWrite: false, fog: true })); sp.position.set(pos.x + (Math.random() - .5) * 8, 3, pos.z + (Math.random() - .5) * 8); sp.scale.setScalar(8); sp.userData.v = 0; scene.add(sp); nuages.push(sp); } }
/* ================= son ================= */
const Son = {
  ctx: null, g: null, vol: 0.6,
  init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.maitre = this.ctx.createGain(); this.maitre.gain.value = this.vol; const lim = this.ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.15; this.maitre.connect(lim); lim.connect(this.ctx.destination);
    /* bus séparés (skill audio-design) : effets, ambiance ; l'ambiance baisse sous les impacts (ducking), un limiteur garde la crête sous -1 dBTP */
    this.g = this.ctx.createGain(); this.g.gain.value = 0.5; this.g.connect(this.maitre); this.amb = this.ctx.createGain(); this.amb.gain.value = 0.6; this.amb.connect(this.maitre); this.ronron(); this.charger(); } catch (e) { this.ctx = null; } },
  /* échantillons réels, domaine public, Internet Archive (son/SOURCES.txt) ; la synthèse reste en secours */
  buf: {}, NOMS: ["laser", "charge", "tonnerre0", "tonnerre1", "tonnerre2", "metal0", "metal1", "metal2", "metal3", "cabine", "cri", "vapeur", "alarme", "effondrement"],
  charger() { this.NOMS.forEach(n => fetch(`son/${n}.mp3`).then(r => r.arrayBuffer()).then(a => this.ctx.decodeAudioData(a)).then(b => { this.buf[n] = b; if (n === "cabine") this.joue("cabine", 0.5, 1, true, this.amb); }).catch(() => {})); },
  joue(n, g = 1, rate = 1, boucle = false, bus = null) { const b = this.buf[n]; if (!this.ctx || !b) return false; const s = this.ctx.createBufferSource(), a = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; s.loop = boucle; a.gain.value = g; s.connect(a); a.connect(bus || this.g);
    if (!bus && g > 0.7 && this.amb) { const t = this.ctx.currentTime; this.amb.gain.cancelScheduledValues(t); this.amb.gain.setTargetAtTime(0.25, t, 0.03); this.amb.gain.setTargetAtTime(0.6, t + 0.6, 0.4); }
    s.start(); return true; },
  un(base, n, g, rate) { return this.joue(base + Math.floor(Math.random() * n), g, rate * (0.92 + Math.random() * 0.16)); },
  ton(f, d, type = "sine", g = 0.4, gl = 0) { if (!this.ctx) return; const t = this.ctx.currentTime, o = this.ctx.createOscillator(), a = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (gl) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + gl), t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(this.g); o.start(t); o.stop(t + d + .05); },
  bruit(d, fr, g = 0.3, q = 1) { if (!this.ctx) return; const n = Math.floor(this.ctx.sampleRate * d), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), a = this.ctx.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = fr; f.Q.value = q; a.gain.value = g; s.connect(f); f.connect(a); a.connect(this.g); s.start(); },
  ronron() { if (!this.ctx) return; const o = this.ctx.createOscillator(), a = this.ctx.createGain(); o.type = "sawtooth"; o.frequency.value = 38; a.gain.value = 0.035; const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 120; o.connect(f); f.connect(a); a.connect(this.g); o.start(); },
  pas() { this.ton(48, 0.7, "sine", 0.8, -18); this.bruit(0.5, 180, 0.5, 0.7); this.bruit(0.15, 2500, 0.05); },
  pasMonstre(k) { if (!this.un("tonnerre", 3, 0.9 * k, 0.75)) { this.ton(36, 0.9, "sine", 0.6 * k, -10); this.bruit(0.4, 120, 0.4 * k, 0.6); } },
  vanne() { if (!this.joue("vapeur", 0.8)) this.bruit(1.2, 2600, 0.35, 0.8); },
  relais() { this.bruit(0.05, 3200, 0.35, 2); },
  coup() { this.ton(70, 0.5, "triangle", 0.5, -35); if (!this.un("metal", 4, 1, 0.7)) this.bruit(0.35, 700, 0.6, 0.8); },
  impact() { this.ton(40, 1.1, "sawtooth", 0.4, -12); if (!(this.un("metal", 4, 1, 0.55) && this.un("tonnerre", 3, 0.8, 1.1))) { this.bruit(0.9, 380, 0.7, 0.6); this.bruit(0.3, 4000, 0.1); } },
  cri() { if (!this.joue("cri", 1, 0.9 + Math.random() * 0.2)) { [130, 137, 196].forEach((f, i) => this.ton(f, 1.8, "sawtooth", 0.18, -80 - i * 10)); this.bruit(1.6, 600, 0.25, 0.5); } },
  bip() { this.ton(880, 0.12, "square", 0.1); },
  charge() { if (!this.joue("charge", 0.9)) { this.ton(160, 0.45, "sawtooth", 0.16, 1400); this.ton(320, 0.45, "sine", 0.1, 1800); } },
  laser() { if (this.joue("laser", 1)) return; this.ton(118, 0.8, "square", 0.22, -30); this.ton(236, 0.8, "sawtooth", 0.08, -60); this.bruit(0.8, 3200, 0.25, 0.9); this.bruit(0.25, 300, 0.5, 0.7); }
};

/* ================= état du jeu ================= */
const keys = {};
let nuitN = 1;
let mode = "allumage", J, M, tickets = [], seis = [], fissures = [];
function nouveau() {
  robot.position.set(0, 0, 0); robot.rotation.y = 0; corps.rotation.set(0, 0, 0); corps.position.y = 0;
  J = { cap: 0, lacet: 0, tangage: -0.13, ch: 15, eq: 0, structure: 100, cabine: 100, bras: 100, jambes: 100, ancre: false, garde: false, chute: false, relev: 0,
        pasT: 0, pasPh: 0, esq: 0, esqDir: new THREE.Vector3(), frappeT: 0, frappeCote: 1, arret: 0, eau: 8, secousse: 0, dernFrappe: 0, laserC: 0, laserT: 0, laserR: 0 };
  const type = ["lutteur", "colosse", "volant", "amphibie", "colonie"][(nuitN - 1) % 5], colosse = type === "colosse", volant = type === "volant";
  monstre.scale.setScalar(colosse ? 1.6 : type === "colonie" ? 0.75 : 1); monstre.position.y = 0; matPeau.color.setHex(colosse ? 0x9fa8b0 : volant ? 0xb8a490 : type === "amphibie" ? 0x7f9c84 : type === "colonie" ? 0xc4ab78 : 0x9c988a);
  ailes.visible = volant; pattes.forEach(p => { p.hanche.visible = !volant; p.hanche.userData.peau.visible = !volant; }); queue[0].visible = true; corps.scale.set(volant ? 0.55 : 1, volant ? 0.5 : 1, volant ? 0.85 : 1);
  M = { type, alt: volant ? 90 : 0, ang: 0, pos: new THREE.Vector3(0, 0, -520), cap: 0, hp: 2400 + (nuitN - 1) * 700, hpMax: 2400 + (nuitN - 1) * 700, etat: "rode", t: 4, faible: 0, phase: 1, chargeDir: new THREE.Vector3(), vit: 0, gait: 0, dernPas: 0, cri: 0 };
  essaim.forEach(e => e.g.visible = false);
  if (type === "colonie") { if (!essaim.length) for (let i = 0; i < 4; i++) { const g = monstre.clone(true); g.traverse(o => { if (o.isSkinnedMesh) o.bind(new THREE.Skeleton(o.skeleton.bones.map(b => g.getObjectByName(b.name)), o.skeleton.boneInverses.map(x => x.clone())), o.bindMatrix); }); g.scale.setScalar(0.42); scene.add(g); essaim.push({ g }); }
    essaim.forEach((e, i) => Object.assign(e, { ang: i * 1.57 + 0.8, etat: "rode", t: 8 + i * 3, pos: new THREE.Vector3(Math.cos(i * 1.57) * 200, 0, -300 + Math.sin(i * 1.57) * 120), dir: new THREE.Vector3(), cap: 0, y: 0 })) && essaim.forEach(e => e.g.visible = true); }
  fissures = []; dessinFissures(); seis = []; tickets = []; J.debut = performance.now();
  ticket(nuitN === 1 ? "QG : lutteur quadrupède signalé au nord, terrain vague devant toi." : type === "colosse" ? "QG : nuit " + nuitN + ". Un colosse, deux fois plus haut. Recule quand il se cabre." : type === "volant" ? "QG : nuit " + nuitN + ". Un volant. Il pique sur la vitre : pas de côté." : type === "colonie" ? "QG : nuit " + nuitN + ". Une colonie : quatre ouvrières et leur reine. Abats la reine : sonnée, elle fige ses ouvrières." : type === "amphibie" ? "QG : nuit " + nuitN + ". Un amphibie sous la nappe. Le sol bouillonne avant la morsure : pas de côté." : "QG : nuit " + nuitN + ". Un lutteur plus lourd, plus rapide.");
}

/* ================= messages ================= */
function ticket(t) { const d = new Date(); tickets.unshift(String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + " " + t); tickets.length = Math.min(tickets.length, 5); }

/* ================= collisions cabine / monstre =================
   méthode du skill physics-tuning : sphères de collision, séparation à chaque pas, test sans affichage qui échoue en cas de traversée.
   La tête du robot (cabine) et son torse sont deux sphères ; le monstre en a une par partie qui peut atteindre la vitre. */
const CAB = [{ dy: 0, r: 5.5 }, { dy: -18, r: 10 }];
const pW = new THREE.Vector3(), cW = new THREE.Vector3();
function spheresMonstre() {
  monstre.updateMatrixWorld(true); const e = monstre.scale.x, out = [];
  const add = (o, r, dy = 0) => { if (!o.visible && o !== corps) return; o.getWorldPosition(pW); pW.y += dy; out.push([pW.clone(), r]); };
  add(tetM, 8 * e, 0); add(cou, 8 * e); add(corps, 18 * e * (M.type === "volant" ? 0.6 : 1), 41 * e * (M.type === "volant" ? 0.5 : 1));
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
function separer() {
  if (!M || M.etat === "mort") return; separerEssaim(); tete.getWorldPosition(cW);
  for (let it = 0; it < 6; it++) { let push = null, best = 0;
    for (const [p, r] of spheresMonstre()) for (const c of CAB) { const cy = cW.y + c.dy, dx = p.x - cW.x, dy = p.y - cy, dz = p.z - cW.z, d = Math.hypot(dx, dy, dz), pen = r + c.r - d;
      if (pen > best) { best = pen; const h = Math.hypot(dx, dz) || 1; push = M.type === "volant" ? new THREE.Vector3(dx, Math.max(0, dy), dz).normalize().multiplyScalar(pen + 0.2) : new THREE.Vector3(dx / h * pen, 0, dz / h * pen); } }
    if (!push) break; M.pos.x += push.x; M.pos.z += push.z; monstre.position.x += push.x; monstre.position.z += push.z;
    if (push.y) { M.alt = (M.alt || 0) + push.y; monstre.position.y += push.y; } }
}
/* ================= viseur =================
   croix au centre = là où partent le poing et le laser ; crochets = cou du monstre, suivis à l'écran.
   gris : hors de portée ; orange : à portée du laser ; blanc : à portée du poing ; rouge battant : cou découvert et aligné */
const viseur = document.createElement("div"), crochet = document.createElement("div");
viseur.className = "viseur"; crochet.className = "crochet"; document.querySelector(".jeu").append(viseur, crochet);
function majViseur() {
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
function frapper() {
  if (!peut() || J.frappeT > 0 || J.garde) return;
  J.frappeT = 0.9; J.frappeCote = -J.frappeCote; J.ch = Math.min(100, J.ch + 13); Son.bruit(0.6, 500, 0.3, 0.7);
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
  if (dist > 62) { ticket("Frappe dans le vide : trop loin."); J.eq += 0.2 * (J.ancre ? .3 : 1); return; }
  let dg = 95 * (J.bras / 100);
  if (angle < 18 && M.faible > 0) { dg *= 3.6; ticket("Impact sur le cou."); M.etat = "recul"; M.t = Math.max(M.t, 0.6); gel = 0.11; J.secousse += 1.4; M.flinch = 1; etincelles(cible); Son.ton(55, 0.9, "square", 0.25, -25); }
  else if (angle < 30) { etincelles(cible, 5); ticket("Impact sur le corps."); }
  else { ticket("Coup de biais, il glisse sur la peau."); dg *= 0.3; }
  M.hp -= dg; J.eq += 0.1 * (J.ancre ? .3 : 1);
  if (M.hp <= M.hpMax * 0.35 && M.phase === 1) { M.phase = 3; Son.cri(); ticket("Il mute : plus rapide, plus lourd."); }
  if (M.hp <= 0) { M.hp = 0; M.etat = "mort"; M.t = 3; ralenti = 2.2; Son.cri(); Son.joue("effondrement", 1); ticket({ lutteur: "Le lutteur", colosse: "Le colosse", volant: "Le volant", amphibie: "L'amphibie", colonie: "La reine" }[M.type] + " s'effondre."); }
}
/* ================= laser frontal =================
   portée 420 m, 0,45 s de charge visible et audible, 0,7 s de tir, 4 s de recharge, +30 de chaleur :
   l'arme des cibles hors de portée du poing (volant en altitude, ouvrières), payée en chaleur */
const LASER = { portee: 420, charge: 0.45, tir: 0.7, recharge: 4, chaleur: 30 };
const rayon = new THREE.Group(); scene.add(rayon); rayon.visible = false;
const matCoeur = new THREE.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const matHalo = new THREE.MeshBasicMaterial({ color: 0xff8a3c, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const coeur = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1, 10, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2), matCoeur);
const halo = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 1, 12, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2), matHalo);
rayon.add(coeur, halo);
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
  J.laserR = LASER.tir; J.laserT = LASER.recharge; J.ch = Math.min(100, J.ch + LASER.chaleur); J.laserTouche = false;
  Son.laser(); J.secousse += 0.6; rouge = Math.max(rouge, 0.25);
}
/* le faisceau touche tant qu'il dure : balayer la cible pendant 0,7 s compte */
function testeLaser(dernier) {
  const { oeil, vise } = viseLaser();
  const angleVers = p => { const v = p.clone().sub(oeil); return [Math.acos(clamp(vise.dot(v.clone().normalize()), -1, 1)) * 180 / Math.PI, v.length()]; };
  /* ouvrières d'abord : un tir les abat */
  for (const e of essaim) if (e.g.visible && e.etat !== "abattue" && M.etat !== "mort") { const c = e.g.position.clone(); c.y += 9; const [a, d] = angleVers(c);
    if (a < Math.atan(9 / d) * 57.3 + 1.5 && d < LASER.portee) { e.etat = "abattue"; laserA.copy(c); etincelles(c, 14); poussiere(e.g.position); ticket("Ouvrière abattue."); return true; } }
  if (M.etat === "mort") return false;
  /* tailles angulaires réelles : cou de 5 m de rayon, corps de 16 m (mis à l'échelle du monstre) */
  const ech = monstre.scale.x * (M.type === "volant" ? 0.7 : 1);
  const cible = new THREE.Vector3(); pointFaible.getWorldPosition(cible); const [a, d] = angleVers(cible);
  const centre = new THREE.Vector3(); corps.getWorldPosition(centre); centre.y += 36 * ech; const [ac, dc] = angleVers(centre);
  let dg = 0;
  if (d < LASER.portee && a < Math.atan(5 * ech / d) * 57.3 + 1) { dg = M.faible > 0 ? 320 : 120; if (M.faible > 0) { gel = 0.08; M.flinch = 1; } ticket(M.faible > 0 ? "Laser au cou." : "Laser sur la gorge : il encaisse."); }
  else if (dc < LASER.portee && ac < Math.atan(16 * ech / dc) * 57.3) { dg = 60; cible.copy(centre); ticket("Laser sur le corps."); }
  if (!dg) { if (dernier) ticket(d > LASER.portee ? "Le faisceau se perd." : "Le faisceau le manque."); return false; }
  laserA.copy(cible); etincelles(cible, 12); M.hp -= dg;
  if (M.type === "volant" && M.etat === "rode" && a < 14) { M.etat = "recul"; M.t = 4; M.faible = 4; ticket("Touché en vol : il tombe, sonné."); }
  if (M.hp <= M.hpMax * 0.35 && M.phase === 1) { M.phase = 3; Son.cri(); ticket("Il mute : plus rapide, plus lourd."); }
  if (M.hp <= 0) { M.hp = 0; M.etat = "mort"; M.t = 3; ralenti = 2.2; Son.cri(); Son.joue("effondrement", 1); ticket({ lutteur: "Le lutteur", colosse: "Le colosse", volant: "Le volant", amphibie: "L'amphibie", colonie: "La reine" }[M.type] + " s'effondre."); }
  return true;
}
function majLaser(dt) {
  if (J.laserT > 0) { J.laserT -= dt; if (J.laserT <= 0) { Son.bip(); document.querySelector('[data-k="laser"]')?.classList.remove("vide"); } }
  if (J.laserC > 0) { J.laserC -= dt; if (J.laserC <= 0) { tirLaser(); document.querySelector('[data-k="laser"]')?.classList.add("vide"); } }
  if (J.laserR > 0) { J.laserR -= dt; if (!J.laserTouche) J.laserTouche = testeLaser(J.laserR <= 0); }
  const on = J.laserR > 0; rayon.visible = on;
  if (on) { const L = laserDe.distanceTo(laserA), k = J.laserR / LASER.tir, f = 0.8 + Math.random() * 0.4;
    rayon.position.copy(laserDe); rayon.lookAt(laserA); coeur.scale.set(f * (0.5 + k), f * (0.5 + k), L); halo.scale.set(f * (0.6 + k), f * (0.6 + k), L); matHalo.opacity = 0.55 * k + 0.1;
    lueurImpact.position.copy(laserA); lueurImpact.intensity = 900 * k; if (Math.random() < dt * 20) etincelles(laserA, 1); }
  else lueurImpact.intensity = 0;
}
function vannes() { if (mode !== "combat" || J.chute) return; if (J.eau <= 0) { ticket("Réserve d'eau vide."); Son.bip(); return; } J.eau--; J.ch = Math.max(0, J.ch - 20); Son.vanne(); ticket("Vannes ouvertes."); }
function esquive(dir) {
  if (!peut() || J.ancre || J.esq > 0) return;
  const f = new THREE.Vector3(Math.sin(J.cap), 0, -Math.cos(J.cap)), r = new THREE.Vector3(Math.cos(J.cap), 0, Math.sin(J.cap));
  J.esqDir.copy(dir === "s" ? f.multiplyScalar(-1) : r.multiplyScalar(dir === "q" ? -1 : 1)); J.esq = 1.0;
  J.ch = Math.min(100, J.ch + 5); J.eq += (Math.random() - .5) * .3; Son.pas(); J.secousse += 0.5;
}
const UNE_FOIS = { frappe: frapper, laser: laser, q: () => esquive("q"), d: () => esquive("d"), s: () => esquive("s") };
/* entrées (skill input-systems) : actions nommées par intention, clavier lu par position physique (AZERTY et QWERTY identiques),
   manette avec zone morte radiale, appuis mémorisés 0,15 s de temps de jeu quand l'action est encore indisponible */
const TAMPON = 0.15, tampon = {};
function appui(k) { Son.init(); if (keys[k]) return; keys[k] = true; if (mode === "combat" && UNE_FOIS[k]) { if (!essaieAction(k)) tampon[k] = TAMPON; } }
function essaieAction(k) { const av = { frappeT: J.frappeT, esq: J.esq, laserC: J.laserC }; UNE_FOIS[k](); return J.frappeT !== av.frappeT || J.esq !== av.esq || J.laserC !== av.laserC; }
function majTampon(dt) { for (const k in tampon) { tampon[k] -= dt; if (tampon[k] <= 0) delete tampon[k]; else if (mode === "combat" && essaieAction(k)) delete tampon[k]; } }
function relache(k) { keys[k] = false; }
const CARTE = { ArrowUp: "w", KeyW: "w", ArrowLeft: "q", KeyA: "q", ArrowRight: "d", KeyD: "d", ArrowDown: "s", KeyS: "s", Space: "frappe", KeyE: "laser", KeyF: "laser", ShiftLeft: "laser", ShiftRight: "laser" };
addEventListener("keydown", e => { const m = CARTE[e.code]; if (m) { e.preventDefault(); dernierAppareil = "clavier"; appui(m); } });
addEventListener("keyup", e => { const m = CARTE[e.code]; if (m) relache(m); });
/* manette standard : stick gauche marche et esquives, stick droit regard, gâchette droite poing, gâchette gauche laser */
let dernierAppareil = "clavier"; const padAvant = {};
const zoneMorte = (x, y, z = 0.18) => { const m = Math.hypot(x, y); if (m < z) return [0, 0]; const k = Math.min(1, (m - z) / (1 - z)) ** 1.6 / m; return [x * k, y * k]; };
function majManette(dt) {
  const p = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected); if (!p || !J) return;
  const b = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5));
  const [lx, ly] = zoneMorte(p.axes[0] || 0, p.axes[1] || 0), [rx, ry] = zoneMorte(p.axes[2] || 0, p.axes[3] || 0);
  const etat = { frappe: b(7) || b(0), laser: b(6) || b(2), w: ly < -0.5 || b(12), s: ly > 0.7 || b(13) || b(1), q: lx < -0.7 || b(4) || b(14), d: lx > 0.7 || b(5) || b(15) };
  for (const k in etat) { if (etat[k] && !padAvant[k]) { dernierAppareil = "manette"; appui(k); } else if (!etat[k] && padAvant[k]) relache(k); padAvant[k] = etat[k]; }
  if (rx || ry) { dernierAppareil = "manette"; J.lacet = clamp(J.lacet - rx * 2.4 * dt, -1.25, 1.25); J.tangage = clamp(J.tangage - ry * 1.8 * dt, -0.9, 0.5); }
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
  J.lacet = clamp(J.lacet, -1.25, 1.25); J.tangage = clamp(J.tangage, -0.9, 0.5);
});
document.querySelectorAll(".pad button").forEach(b => {
  const k = b.dataset.k;
  b.addEventListener("pointerdown", e => { e.preventDefault(); b.classList.add("on"); appui(k); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => { b.classList.remove("on"); relache(k); }));
});

/* ================= simulation : robot ================= */
const avant = () => new THREE.Vector3(Math.sin(J.cap), 0, -Math.cos(J.cap));
function majRobot(dt) {
  J.ch = Math.max(10, J.ch - dt * (J.arret > 0 ? 14 : 3));
  J.eq *= Math.pow(J.ancre ? 0.2 : 0.55, dt);
  J.garde = (!!keys.garde) && peut();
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
    if (keys.w) { J.pasPh += dt / 2.2; if (J.pasT <= 0) { J.pasT = 1.1; Son.pas(); J.secousse += 0.35; J.ch = Math.min(100, J.ch + 0.8); } robot.position.addScaledVector(avant(), 9 * (J.jambes / 100 * 0.6 + 0.4) * dt); }
  }
  if (J.esq > 0) { const v = 32 * dt; robot.position.addScaledVector(J.esqDir, v); J.esq -= dt; }
  const r = Math.hypot(robot.position.x, robot.position.z + 250); if (r > 310) { robot.position.x *= 310 / r; robot.position.z = (robot.position.z + 250) * 310 / r - 250; }
  robot.rotation.y = -J.cap;
  majLaser(dt);
  if (J.frappeT > 0) { const avantT = J.frappeT; J.frappeT -= dt; if (avantT > 0.45 && J.frappeT <= 0.45) resoudreFrappe(); }
  if (J.cabine <= 0 || J.structure <= 0) fin(false);
}
function blesser(f) {
  let dg = (6 + 2.5 * (nuitN - 1)) * f * (M.phase === 3 ? 1.3 : 1); if (J.garde) dg *= 0.35;
  J.structure -= dg; const zone = J.garde ? "bras" : ["cabine", "bras", "jambes", "structure"][Math.floor(Math.random() * 4)];
  if (zone !== "structure") J[zone] = Math.max(0, J[zone] - dg * 1.5);
  J.eq += (0.45 + dg / 40) * (J.ancre ? 0.3 : 1) * (Math.random() < .5 ? -1 : 1);
  J.secousse += 2.2; Son.impact(); rouge = 1; gel = 0.07; if (zone === "cabine") fissurer();
  ticket(J.garde ? "Choc encaissé en garde." : "Impact : " + zone + ".");
}

/* ================= simulation : monstre ================= */
const posTete = new THREE.Vector3(), essaim = [];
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
  const rapide = (M.phase === 3 ? 1.35 : 1) * (1 + (nuitN - 1) * 0.15);
  M.t -= dt; M.faible = Math.max(0, M.faible - dt); if (M.queueT) M.queueT = Math.max(0, M.queueT - dt);
  let cible = capVers, vit = 0;
  if (M.type === "volant" && M.etat !== "mort") {
    if (!M.ajuste) { M.ajuste = true; M.hp = M.hpMax = Math.round(M.hpMax * 0.65); }
    const ailesBat = (v) => ailes.children.forEach(g => { g.rotation.y = 0; g.rotation.z = g.userData.sx * Math.sin(performance.now() / (v ? 260 : 700)) * (v ? 0.55 : 0.15); });
    switch (M.etat) {
      case "rode": M.ang += dt * 0.35 * rapide; M.alt = lerp(M.alt, 90, dt);
        { const tx = robot.position.x + Math.cos(M.ang) * 220, tz = robot.position.z + Math.sin(M.ang) * 220; M.pos.x = lerp(M.pos.x, tx, dt * 0.8); M.pos.z = lerp(M.pos.z, tz, dt * 0.8); }
        M.cap = capVers + Math.PI / 2; ailesBat(true);
        if (M.t <= 0) { M.etat = "menace"; M.t = 1.5 / rapide; Son.cri(); ticket("Il replie les ailes : il pique."); }
        break;
      case "menace": M.alt = lerp(M.alt, 110, dt * 2); M.cap = capVers; ailesBat(false);
        if (M.t <= 0) { M.etat = "charge"; M.toucheFait = false; M.chargeDir.copy(versJ); M.t = 6; }
        break;
      case "charge": { const v = 62 * rapide; M.pos.x += M.chargeDir.x * v * dt; M.pos.z += M.chargeDir.z * v * dt; M.cap = Math.atan2(M.chargeDir.x, -M.chargeDir.z);
        const dh = Math.hypot(robot.position.x - M.pos.x, robot.position.z - M.pos.z); M.alt = clamp(dh * 0.45, 8, 110); ailesBat(false);
        if (!M.toucheFait && dTete < 26) { const lat = Math.abs(new THREE.Vector3(robot.position.x - M.pos.x, 0, robot.position.z - M.pos.z).cross(M.chargeDir).y); M.toucheFait = true;
          if (lat < 24) blesser(0.9); else ticket("Ses serres frôlent la vitre."); }
        const le = (robot.position.x - M.pos.x) * M.chargeDir.x + (robot.position.z - M.pos.z) * M.chargeDir.z;
        if (le < -22 || M.t <= 0) { M.etat = "recul"; M.t = 4.5; M.faible = 4.5; ticket("Il se pose, sonné, le cou à découvert."); } }
        break;
      case "recul": M.alt = lerp(M.alt, 0, dt * 3); if (dTete > 40) { M.pos.x += versJ.x * 8 * dt; M.pos.z += versJ.z * 8 * dt; } M.cap += clamp(wrapA(capVers - M.cap), -dt, dt); ailes.children.forEach(g => { g.rotation.z = g.userData.sx * 0.35; g.rotation.y = g.userData.sx * 0.6; });
        if (M.t <= 0) { M.etat = "rode"; M.t = 4 + Math.random() * 2; M.ang = Math.atan2(M.pos.z - robot.position.z, M.pos.x - robot.position.x); }
        break;
    }
    monstre.position.set(M.pos.x, M.alt, M.pos.z); monstre.rotation.y = -M.cap + Math.PI;
    queue.forEach((g, i) => g.rotation.x = -0.05);
    pointFaible.material.emissiveIntensity = M.faible > 0 ? 1.6 + Math.sin(performance.now() / 110) * 0.9 : 0;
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
        if (M.t <= 0) { M.etat = "menace"; M.t = 1.7 / rapide; M.chargeDir.copy(versJ); Son.cri(); ticket("Le sol bouillonne devant toi."); }
        break;
      case "menace": if (M.t > 0.5) { M.cap = capVers; M.chargeDir.copy(versJ); } else if (!M.fige) { M.fige = true; ticket("Le bouillonnement s'arrête."); }
        if (dist > 115 && M.t > 0.5) { M.pos.x += versJ.x * 70 * dt; M.pos.z += versJ.z * 70 * dt; }
        M.sillage = (M.sillage || 0) - dt; if (M.sillage <= 0) { M.sillage = 0.12; poussiere(M.pos); J.secousse += 0.15; seisPic(25); }
        if (M.t <= 0) { M.etat = "charge"; M.toucheFait = false; M.fige = false; M.t = 1.8; Son.impact(); }
        break;
      case "charge": { const v = 60 * rapide; M.pos.x += M.chargeDir.x * v * dt; M.pos.z += M.chargeDir.z * v * dt; M.cap = Math.atan2(M.chargeDir.x, -M.chargeDir.z);
        if (!M.toucheFait && dTete < 24) { const lat = Math.abs(new THREE.Vector3(robot.position.x - M.pos.x, 0, robot.position.z - M.pos.z).cross(M.chargeDir).y); M.toucheFait = true;
          if (lat < 18) { blesser(0.9); M.t = 0; } else ticket("La mâchoire claque à côté de la vitre."); }
        if (M.t <= 0) { M.etat = "recul"; M.t = 5; M.faible = 5; ticket("Il reste échoué, le cou à découvert."); } }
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
    pointFaible.material.emissiveIntensity = M.faible > 0 ? 1.6 + Math.sin(performance.now() / 110) * 0.9 : 0;
    return;
  }
  if (M.type === "colosse" && M.etat !== "mort") {
    switch (M.etat) {
      case "rode": vit = dTete > 75 ? 6 : 0; cible = capVers;
        if (M.t <= 0 && dTete < 120) { M.etat = "menace"; M.t = 2.4 / rapide; Son.cri(); ticket("Il se cabre. Recule."); }
        break;
      case "menace": vit = 0; cible = capVers; corps.rotation.x = lerp(corps.rotation.x, -0.45, dt * 2);
        if (M.t <= 0) { M.etat = "frappe"; M.t = 0.35; }
        break;
      case "frappe": vit = 0; corps.rotation.x = lerp(corps.rotation.x, 0.25, dt * 12);
        if (M.t <= 0) { const dc = Math.hypot(M.pos.x - robot.position.x, M.pos.z - robot.position.z); J.secousse += 3; Son.impact(); seisPic(110); poussiere(M.pos); poussiere(posTete);
          if (dc < 150) blesser(1.7); else ticket("L'onde de choc s'éteint devant toi.");
          M.etat = "recul"; M.t = 4.5; M.faible = 4.5; ticket("Le cou s'abaisse, à découvert."); }
        break;
      case "recul": vit = 0; cible = capVers; corps.rotation.x = lerp(corps.rotation.x, 0.18, dt * 2);
        if (M.t <= 0) { M.etat = "rode"; M.t = 3 + Math.random() * 2; }
        break;
    }
  } else switch (M.etat) {
    case "rode": {
      const tang = capVers + Math.PI / 2; vit = 10;
      cible = dTete > 230 ? capVers : dTete < 130 ? capVers + Math.PI : tang;
      /* coup de queue : le joueur qui le contourne et s'approche par le flanc ou l'arrière se fait balayer */
      { const face = Math.abs(wrapA(capVers - M.cap)); if (face > 2.3 && dist < 72 && M.t > 0.4 && !M.queueT) { M.etat = "queue"; M.t = 0.95; M.queueT = 14; Son.joue("tonnerre1", 0.6, 1.4); ticket("La queue se dresse : recule."); break; } }
      if (M.t <= 0 && dTete > 110) { M.etat = "menace"; M.t = 1.9 / rapide; M.feinte = nuitN > 1 && Math.random() < 0.3; Son.cri(); ticket("Il se ramasse. Charge imminente."); }
      break; }
    case "queue": vit = 0; cible = M.cap;
      queue.forEach((g, i) => g.rotation.y = Math.sin((0.95 - M.t) * 9) * 0.5 * (i + 1) / 3);
      if (M.t <= 0) { const face = Math.abs(wrapA(capVers - M.cap)); if (dist < 80 && face > 1.9) { blesser(0.6); J.eq += 0.35 * (Math.random() < .5 ? -1 : 1); ticket("Coup de queue."); } else ticket("La queue balaie le vide.");
        M.etat = "recul"; M.t = 2.6; M.faible = 2.6; ticket("Il se retourne, le cou offert."); }
      break;
    case "menace": vit = 0; cible = capVers;
      /* feinte : à partir de la nuit 2, une menace sur trois avorte, puis repart aussitôt — esquiver trop tôt se paie */
      if (M.feinte && M.t < 0.9 / rapide) { M.feinte = false; M.etat = "rode"; M.t = 0.5; ticket("Feinte."); break; }
      if (M.t <= 0) { M.etat = "charge"; M.t = clamp((dist + 18) / 38, 1.2, 6); M.chargeDir.copy(versJ); M.toucheFait = false; }
      break;
    case "charge": vit = 38 * rapide; cible = Math.atan2(M.chargeDir.x, -M.chargeDir.z);
      if (!M.toucheFait && dTete < 22) {
        const lat = Math.abs(new THREE.Vector3(robot.position.x - M.pos.x, 0, robot.position.z - M.pos.z).cross(M.chargeDir).y);
        M.toucheFait = true; if (lat < (M.type === "colonie" ? 17 : 26)) { blesser(M.type === "colonie" ? 0.45 : 1); M.etat = "recul"; M.t = 2.2; M.faible = 1.4; M.vit = 0; } else ticket("La charge te frôle.");
      }
      { const le = (robot.position.x - M.pos.x) * M.chargeDir.x + (robot.position.z - M.pos.z) * M.chargeDir.z;
        if (M.t <= 0 || (M.toucheFait && le < -14)) { M.etat = "recul"; M.t = 4.2; M.faible = 4.2; ticket("Il s'arrête, essoufflé, le cou à découvert."); } }
      break;
    case "recul": vit = dTete > 30 ? 6 : 0; cible = capVers;
      if (M.t <= 0) { M.etat = "rode"; M.t = 2.5 + Math.random() * 2.5; }
      break;
    case "mort": vit = 0; monstre.position.y = lerp(monstre.position.y, 0, dt * 2); corps.rotation.z = lerp(corps.rotation.z, 1.3, dt); corps.position.y = lerp(corps.position.y, -14, dt);
      if (M.t <= 0 && mode === "combat") fin(true);
      return;
  }
  M.cap += clamp(wrapA(cible - M.cap), -1.2 * dt, 1.2 * dt);
  if (M.etat === "charge") M.cap = cible;
  M.vit = lerp(M.vit, vit, 1 - Math.pow(0.1, dt));
  M.pos.x += Math.sin(M.cap) * M.vit * dt; M.pos.z += -Math.cos(M.cap) * M.vit * dt;
  if (dTete < 12 && (M.etat !== "charge" || M.toucheFait)) { M.pos.x -= versJ.x * (12 - dTete); M.pos.z -= versJ.z * (12 - dTete); }
  const rr = Math.hypot(M.pos.x, M.pos.z + 250); if (rr > 330) { M.pos.x *= 330 / rr; M.pos.z = (M.pos.z + 250) * 330 / rr - 250; }
  /* pose et démarche */
  monstre.position.copy(M.pos); monstre.rotation.y = -M.cap + Math.PI;
  M.gait += dt * (0.25 + M.vit / 14);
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
  pointFaible.material.emissiveIntensity = M.faible > 0 ? 1.6 + Math.sin(performance.now() / 110) * 0.9 : 0;
  const pasIdx = Math.floor(M.gait * 2);
  if (pasIdx !== M.dernPas && M.vit > 3) { M.dernPas = pasIdx; { const pf = new THREE.Vector3(); pattes[pasIdx % 4].pied.getWorldPosition(pf); poussiere(pf); } const k = clamp(1 - dist / 600, 0.05, 1); Son.pasMonstre(k); J.secousse += k * 0.5; seisPic(k * (M.etat === "charge" ? 60 : 30)); }
}

/* ================= tableau de bord ================= */
let seisDern = 0;
function seisPic(v) { seis.push((Math.random() < .5 ? -1 : 1) * v); }
/* plaque de laiton gravée d'un pictogramme : zéro mot sur le pupitre, sauf les messages */
function plaque(x, y, picto) { const gr = tg.createLinearGradient(x, y, x, y + 46); gr.addColorStop(0, "#d6b36a"); gr.addColorStop(1, "#8a6a2e"); tg.fillStyle = gr; tg.beginPath(); tg.roundRect(x, y, 70, 46, 6); tg.fill();
  tg.fillStyle = "#4a3a1a"; [[x + 7, y + 23], [x + 63, y + 23]].forEach(([a, b]) => { tg.beginPath(); tg.arc(a, b, 3, 0, 7); tg.fill(); });
  tg.save(); tg.translate(x + 35, y + 23); tg.strokeStyle = "#2a2010"; tg.fillStyle = "#2a2010"; tg.lineWidth = 3.5; tg.lineCap = "round"; tg.lineJoin = "round"; tg.beginPath(); picto(); tg.restore(); }
const PICTO = {
  chaleur: () => { tg.moveTo(0, -15); tg.bezierCurveTo(12, -4, 10, 6, 0, 14); tg.bezierCurveTo(-10, 6, -12, -4, 0, -15); tg.stroke(); },
  robot: () => { tg.strokeRect(-6, -16, 12, 9); tg.strokeRect(-9, -5, 18, 13); tg.moveTo(-5, 9); tg.lineTo(-6, 16); tg.moveTo(5, 9); tg.lineTo(6, 16); tg.stroke(); },
  niveau: () => { tg.beginPath(); tg.roundRect(-20, -8, 40, 16, 8); tg.stroke(); tg.beginPath(); tg.arc(0, 0, 4, 0, 7); tg.fill(); },
  onde: () => { tg.moveTo(-22, 0); for (let i = -22; i <= 22; i += 4) tg.lineTo(i, Math.sin(i * 0.7) * (10 - Math.abs(i) * 0.35)); tg.stroke(); },
  cible: () => { tg.arc(0, 0, 12, 0, 7); tg.moveTo(-18, 0); tg.lineTo(18, 0); tg.moveTo(0, -18); tg.lineTo(0, 18); tg.stroke(); },
  papier: () => { tg.strokeRect(-11, -15, 22, 30); tg.moveTo(-6, -7); tg.lineTo(6, -7); tg.moveTo(-6, 0); tg.lineTo(6, 0); tg.moveTo(-6, 7); tg.lineTo(3, 7); tg.stroke(); }
};
/* boîtier encastré : bakélite noire, quatre vis */
function boitier(x, y, w, h) { tg.fillStyle = "rgba(0,0,0,0.45)"; tg.fillRect(x + 6, y + 8, w, h); const gr = tg.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, "#26241f"); gr.addColorStop(1, "#141310"); tg.fillStyle = gr; tg.fillRect(x, y, w, h);
  tg.strokeStyle = "#3a382f"; tg.lineWidth = 3; tg.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); tg.fillStyle = "#6b6656"; [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]].forEach(([a, b]) => { tg.beginPath(); tg.arc(a, b, 5, 0, 7); tg.fill(); }); }
/* cadran rond : fond crème vieilli, graduations, zone rouge, aiguille */
function cadran(cx, cy, r, v, rouge, coul = "#1a1712") { const gr = tg.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r); gr.addColorStop(0, "#d9cfb0"); gr.addColorStop(1, "#a99b74"); tg.fillStyle = gr; tg.beginPath(); tg.arc(cx, cy, r, 0, 7); tg.fill();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25; tg.strokeStyle = "#b8352a"; tg.lineWidth = r * 0.09; tg.beginPath(); tg.arc(cx, cy, r * 0.8, a0 + (a1 - a0) * rouge, a1); tg.stroke();
  tg.strokeStyle = "#1a1712"; for (let i = 0; i <= 20; i++) { const a = a0 + (a1 - a0) * i / 20, L = i % 5 ? 0.08 : 0.16; tg.lineWidth = i % 5 ? 2 : 4; tg.beginPath(); tg.moveTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); tg.lineTo(cx + Math.cos(a) * r * (0.9 - L), cy + Math.sin(a) * r * (0.9 - L)); tg.stroke(); }
  const a = a0 + (a1 - a0) * clamp(v, 0, 1); tg.strokeStyle = coul; tg.lineWidth = r * 0.06; tg.beginPath(); tg.moveTo(cx - Math.cos(a) * r * 0.15, cy - Math.sin(a) * r * 0.15); tg.lineTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82); tg.stroke();
  tg.fillStyle = "#2a2620"; tg.beginPath(); tg.arc(cx, cy, r * 0.09, 0, 7); tg.fill(); }
function fondTole() { const im = tTole.image; tg.fillStyle = "#3d4634"; tg.fillRect(0, 0, 2048, 512);
  if (im && im.width) { tg.globalAlpha = 0.85; for (let x = 0; x < 2048; x += 400) for (let y = 0; y < 512; y += 400) tg.drawImage(im, x, y, 400, 400); tg.globalAlpha = 1; tg.fillStyle = "rgba(20,24,16,0.35)"; tg.fillRect(0, 0, 2048, 512); } }
function dessineTdb() {
  fondTole();
  /* chaleur : cadran rond */
  boitier(18, 110, 264, 282); plaque(115, 52, PICTO.chaleur); cadran(150, 250, 118, (J.ch - 10) / 90, 0.85, J.ch > 90 ? "#b8352a" : "#1a1712");
  /* robot : silhouette rétroéclairée */
  boitier(300, 110, 200, 282); plaque(365, 52, PICTO.robot);
  { const c = v => v < 30 ? "#ff5a3a" : v < 60 ? "#f0a840" : "#9ccf7a", x0 = 400, y0 = 140; tg.lineWidth = 12; tg.lineCap = "round"; tg.shadowBlur = 14;
    const trait = (v, f) => { tg.strokeStyle = tg.shadowColor = c(v); tg.beginPath(); f(); tg.stroke(); };
    trait(J.cabine, () => tg.rect(x0 - 24, y0, 48, 38)); trait(J.structure, () => tg.rect(x0 - 40, y0 + 52, 80, 95));
    trait(J.bras, () => { tg.moveTo(x0 - 52, y0 + 60); tg.lineTo(x0 - 82, y0 + 140); tg.moveTo(x0 + 52, y0 + 60); tg.lineTo(x0 + 82, y0 + 140); });
    trait(J.jambes, () => { tg.moveTo(x0 - 22, y0 + 158); tg.lineTo(x0 - 30, y0 + 230); tg.moveTo(x0 + 22, y0 + 158); tg.lineTo(x0 + 30, y0 + 230); }); tg.shadowBlur = 0; }
  /* équilibre : niveau à bulle en verre, puis télémètre rond */
  boitier(520, 110, 380, 282); plaque(560, 52, PICTO.niveau); plaque(780, 52, PICTO.cible);
  { const gr = tg.createLinearGradient(0, 130, 0, 190); gr.addColorStop(0, "#e8f0c8"); gr.addColorStop(1, "#a9b67c"); tg.fillStyle = gr; tg.beginPath(); tg.roundRect(560, 130, 300, 56, 28); tg.fill(); tg.strokeStyle = "#1a1712"; tg.lineWidth = 3; tg.stroke();
    tg.beginPath(); tg.moveTo(685, 130); tg.lineTo(685, 186); tg.moveTo(735, 130); tg.lineTo(735, 186); tg.stroke();
    tg.fillStyle = Math.abs(J.eq) > .6 ? "rgba(200,60,40,0.85)" : "rgba(255,255,240,0.9)"; tg.beginPath(); tg.ellipse(710 + clamp(J.eq, -1, 1) * 130, 158, 24, 17, 0, 0, 7); tg.fill(); }
  if (J.chute) { tg.fillStyle = "#1c1f1a"; tg.fillRect(560, 200, 300, 16); tg.fillStyle = "#e9a53a"; tg.fillRect(560, 200, 300 * clamp(J.relev / 3, 0, 1), 16); }
  const d = Math.round(Math.hypot(M.pos.x - robot.position.x, M.pos.z - robot.position.z));
  cadran(710, 330, 55, clamp(1 - d / 600, 0, 1), 0.8);
  for (let i = 0; i < nuitN; i++) { tg.fillStyle = "#e9dfc0"; tg.fillRect(800 + i * 14, 290, 7, 34); }
  /* sismographe : rouleau de papier jauni sous verre */
  boitier(920, 110, 330, 282); plaque(1050, 52, PICTO.onde);
  { const gr = tg.createLinearGradient(940, 0, 1230, 0); gr.addColorStop(0, "#c9bd98"); gr.addColorStop(0.1, "#d8cdac"); gr.addColorStop(0.9, "#d8cdac"); gr.addColorStop(1, "#c9bd98"); tg.fillStyle = gr; tg.fillRect(940, 130, 290, 240);
    tg.strokeStyle = "rgba(150,120,90,0.4)"; tg.lineWidth = 1; for (let y = 130; y < 370; y += 20) { tg.beginPath(); tg.moveTo(940, y); tg.lineTo(1230, y); tg.stroke(); }
    tg.strokeStyle = "#6d1810"; tg.lineWidth = 2.5; tg.beginPath(); seis.forEach((v, i) => { const x = 940 + i * 2.4, y = 250 + clamp(v, -110, 110); i ? tg.lineTo(x, y) : tg.moveTo(x, y); }); tg.stroke(); }
  if (J.arret > 0) { tg.fillStyle = (performance.now() / 250 | 0) % 2 ? "#ff4a2a" : "#5a1a10"; tg.beginPath(); tg.arc(1085, 410, 16, 0, 7); tg.fill(); }
  /* horloge à secondes */
  boitier(1262, 110, 200, 282); cadran(1310, 300, 78, (new Date().getSeconds()) / 60, 1); 
  /* messages : bande de téléscripteur */
  boitier(1480, 110, 550, 282); plaque(1720, 52, PICTO.papier);
  tg.fillStyle = "#cfc4a4"; tg.fillRect(1500, 130, 510, 160); tg.fillStyle = "#1c1a16"; tg.font = "600 25px 'Courier New',monospace";
  /* ligne trop longue : elle défile sur place, en téléprompteur, sans coupure */
  tg.save(); tg.beginPath(); tg.rect(1505, 130, 500, 160); tg.clip();
  tickets.slice(0, 5).forEach((t, i) => { tg.globalAlpha = 1 - i * 0.15; const w = tg.measureText(t).width, y = 160 + i * 30;
    if (w <= 490) tg.fillText(t, 1510, y); else { const L = w + 80, o = (performance.now() / 1000 * 70) % L; tg.fillText(t, 1510 - o, y); tg.fillText(t, 1510 - o + L, y); } });
  tg.restore(); tg.globalAlpha = 1;
  const now = new Date(), hh = String(now.getHours()).padStart(2, "0") + String(now.getMinutes()).padStart(2, "0");
  [...hh].forEach((c, i) => { const x = 1500 + i * 54; const gr = tg.createLinearGradient(0, 305, 0, 381); gr.addColorStop(0, "#2a2a28"); gr.addColorStop(0.5, "#141414"); gr.addColorStop(0.51, "#050505"); gr.addColorStop(1, "#1c1c1a"); tg.fillStyle = gr; tg.fillRect(x, 305, 48, 76);
    tg.fillStyle = "#efe9d8"; tg.font = "700 60px 'Barlow Condensed',sans-serif"; tg.fillText(c, x + 10, 364); tg.fillStyle = "#000"; tg.fillRect(x, 342, 48, 2); });
  const jours = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."], mois = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  tg.fillStyle = "#cfc4a4"; tg.fillRect(1730, 305, 280, 76); tg.fillStyle = "#b8352a"; tg.font = "700 44px 'Barlow Condensed',sans-serif"; tg.fillText(now.getDate(), 1742, 358);
  tg.fillStyle = "#1c1a16"; tg.font = "600 26px 'Barlow Condensed',sans-serif"; tg.fillText(jours[now.getDay()] + " " + mois[now.getMonth()] + " " + now.getFullYear(), 1796, 352);
  tg.fillStyle = "#e9dfc0"; tg.font = "600 26px 'Barlow Condensed',sans-serif"; tg.fillText(meteoTxt + "   " + String(Math.floor((performance.now() - J.debut) / 60000)).padStart(2, "0") + ":" + String(Math.floor((performance.now() - J.debut) / 1000) % 60).padStart(2, "0"), 1500, 430);
  tTdb.needsUpdate = true;
}

/* ================= météo réelle (hors page hébergée) ================= */
let meteoTxt = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop().replace(/_/g, " ");
const CODES = { 0: "clair", 1: "peu nuageux", 2: "nuageux", 3: "couvert", 45: "brouillard", 51: "bruine", 61: "pluie faible", 63: "pluie", 71: "neige", 80: "averses", 95: "orage" };
try { navigator.geolocation.getCurrentPosition(p => fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.coords.latitude.toFixed(2)}&longitude=${p.coords.longitude.toFixed(2)}&current=temperature_2m,weather_code`).then(r => r.json()).then(j => { meteoTxt += ", " + Math.round(j.current.temperature_2m) + " °C, " + (CODES[j.current.weather_code] || "variable"); }).catch(() => {}), () => {}, { timeout: 8000 }); } catch (e) {}

/* ================= écrans ================= */
const carte = $("carte"), ecran = $("ecran");
function tenir(bt, fait) {
  let t0 = 0, raf = 0; const barre = bt.querySelector("i");
  const pas = () => { const k = Math.min(1, (performance.now() - t0) / 1100); barre.style.width = k * 100 + "%"; if (k >= 1) { fait(); return; } raf = requestAnimationFrame(pas); };
  bt.addEventListener("pointerdown", e => { e.preventDefault(); Son.init(); Son.relais(); t0 = performance.now(); pas(); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(ev => bt.addEventListener(ev, () => { cancelAnimationFrame(raf); barre.style.width = "0"; }));
}
function demarrer() { Son.ton(60, 2, "sawtooth", 0.3, 60); nouveau(); mode = "combat"; ecran.hidden = true; if (!tactile) canvas.requestPointerLock?.(); }
function allumage() {
  mode = "allumage"; ecran.hidden = false;
  carte.innerHTML = `<h1>Cabine</h1><p>Un lutteur de 70 m sur le terrain vague. Toi, dans la tête du robot, à 55 m du sol.</p>
  <div class="touches"><div><svg viewBox="0 0 24 24" fill="none" stroke="#e3dccb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>${tactile ? "glisser" : "souris"}</div><div><svg viewBox="0 0 24 24" fill="none" stroke="#e3dccb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M6 11l6-6 6 6"/></svg>${tactile ? "flèche" : "Z ou W"}</div><div><svg viewBox="0 0 24 24" fill="none" stroke="#e3dccb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/></svg>${tactile ? "flèches" : "Q D S"}</div><div><svg viewBox="0 0 24 24" fill="none" stroke="#e3dccb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="9" width="12" height="9" rx="3"/><path d="M8 9V6.5a1.5 1.5 0 0 1 3 0V9M11 9V5.5a1.5 1.5 0 0 1 3 0V9M14 9V6.5a1.5 1.5 0 0 1 3 0V9"/></svg>${tactile ? "poing" : "clic"}</div><div><svg viewBox="0 0 24 24" fill="none" stroke="#e9a066" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="3"/><path d="M9 12h12M17 8l4 4-4 4"/></svg>${tactile ? "laser" : "E · clic droit"}</div></div>
  <p>Esquive la charge. Frappe le cou quand il brille. Le laser porte loin et chauffe.</p>
  <button class="tenir" id="go"><i></i>Maintenir pour allumer</button>`;
  tenir($("go"), demarrer);
}
function fin(gagne) {
  if (mode !== "combat") return; mode = "fin"; document.exitPointerLock?.(); ecran.hidden = false;
  const sec = Math.round((performance.now() - J.debut) / 1000), mm = n => Math.floor(n / 60) + " min " + String(n % 60).padStart(2, "0") + " s";
  let rec = null; try { rec = +localStorage.getItem("cabine-record") || null; if (gagne && (!rec || sec < rec)) { localStorage.setItem("cabine-record", sec); rec = sec; } } catch (e) {}
  carte.innerHTML = (gagne ? `<h1>Lutteur abattu</h1><p>${mm(sec)}. Structure ${Math.round(J.structure)} %.</p>` : `<h1>Robot à terre</h1><p>Le lutteur reste debout. ${mm(sec)}.</p>`)
    + (rec ? `<p>Record : ${mm(rec)}.</p>` : "") + `<button class="tenir" id="re"><i></i>${gagne ? "Maintenir : nuit " + (nuitN + 1) : "Maintenir pour rallumer"}</button>`;
  if (gagne) nuitN++; else nuitN = 1;
  tenir($("re"), () => { corps.rotation.z = 0; corps.position.y = 0; demarrer(); });
}

/* ================= boucle ================= */
function taille() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.fov = w / h < 1.25 ? Math.min(100, 2 * Math.atan(Math.tan((w / h < 0.9 ? 38 : 50) * Math.PI / 180) / (w / h)) * 180 / Math.PI) : 70; camera.updateProjectionMatrix(); }
new ResizeObserver(taille).observe(canvas);
addEventListener("resize", taille); taille();
let dern = performance.now(), acc = 0, gel = 0, ralenti = 0, rouge = 0;
const flash = $("flash");
nouveau(); allumage();
let moyDt = 1 / 60, dernAjust = 0;
function boucle(t) {
  const dtr = Math.min(0.1, (t - dern) / 1000); dern = t;
  /* fluidité : résolution adaptative, vise 55 images par seconde et plus */
  moyDt = moyDt * 0.95 + dtr * 0.05;
  if (t - dernAjust > 1500) { dernAjust = t; const pr = renderer.getPixelRatio(), max = Math.min(matchMedia("(pointer:coarse)").matches ? 1.5 : 2, devicePixelRatio || 1);
    const npr = moyDt > 1 / 45 ? Math.max(0.6, pr - 0.15) : moyDt < 1 / 58 ? Math.min(max, pr + 0.1) : pr; if (Math.abs(npr - pr) > 0.01) { renderer.setPixelRatio(npr); taille(); } }
  if (ralenti > 0) ralenti -= dtr;
  let dt = dtr * (ralenti > 0 ? 0.3 : 1); if (gel > 0) { gel -= dtr; dt = 0; }
  try {
    majManette(dtr);
    if (mode === "combat") { majTampon(dt); majRobot(dt); if (mode === "combat") { majMonstre(dt); separer(); } }
    else if (M && M.etat === "mort") majMonstre(dt);
    /* regard, secousses, roulis de la tête */
    J.secousse *= Math.pow(0.05, dt);
    const sh = J.secousse, tps = t / 1000;
    regard.rotation.set(J.tangage + Math.sin(tps * 31) * sh * 0.006, J.lacet + Math.sin(tps * 27) * sh * 0.006, 0, "YXZ");
    tete.rotation.z = lerp(tete.rotation.z, J.chute ? 1.2 : J.eq * 0.12, 1 - Math.pow(0.02, dt));
    tete.position.y = lerp(tete.position.y, J.chute ? 14 : 55 + Math.abs(Math.sin(J.pasPh * Math.PI)) * 0.6, 1 - Math.pow(0.05, dt));
    /* bras et manettes */
    bras.forEach(b => { const u = b.userData, actif = J.frappeT > 0 && Math.sign(J.frappeCote) === u.sx;
      const ext = actif ? Math.sin(clamp((0.9 - J.frappeT) / 0.9, 0, 1) * Math.PI) : 0; u.ext = lerp(u.ext, ext, 0.5); u.garde = lerp(u.garde, J.garde ? 1 : 0, 0.15);
      b.position.set(u.sx * lerp(7, 3.5, u.garde), lerp(-12, -3, Math.max(u.garde, u.ext)) + u.ext * 3, -2 - u.ext * 26); b.rotation.x = u.garde * 0.5 - u.ext * 0.08;
      b.rotation.y = -u.sx * (u.garde * 0.6 + u.ext * 0.12) + J.lacet * u.ext * 0.8; });
    mancheG.rotation.x = keys.w ? -0.35 : keys.s ? 0.3 : 0; mancheG.rotation.z = keys.a ? 0.3 : keys.d ? -0.3 : 0;
    mancheD.rotation.x = J.frappeT > 0 ? -0.5 : J.garde ? 0.35 : 0;
    const alarme = J.chute || J.arret > 0 || J.ch > 80 || Math.abs(J.eq) > .7 || M.etat === "menace";
    if (J.cabine < 35 && !J.sirene) { J.sirene = true; Son.joue("alarme", 0.45); }
    majViseur();
    voyant.material.emissive.setHex(alarme && Math.floor(t / 300) % 2 ? 0xff2a10 : J && J.laserT <= 0 && J.laserC <= 0 ? 0xff7a20 : 0x000000); /* voyant orange : laser prêt */
    lampeCab.intensity = J.arret > 0 ? 0.15 : 0.9;
    acc += dt; if (acc > 0.08) { acc = 0; if (seis.length > 120) seis.splice(0, seis.length - 120); seis.push((Math.random() - .5) * 4 + (M.etat === "charge" ? (Math.random() - .5) * 40 : 0)); dessineTdb(); }
    for (let i = etins.length - 1; i >= 0; i--) { const sp = etins[i], u = sp.userData; u.t += dtr; sp.position.addScaledVector(u.v, dtr); if (!u.vap) u.v.y -= 40 * dtr; else sp.scale.setScalar(1.5 + u.t * 3); sp.material.opacity = Math.max(0, 1 - u.t / u.d); if (u.t > u.d) { scene.remove(sp); sp.material.dispose(); etins.splice(i, 1); } }
    rouge = Math.max(0, rouge - dtr * 2.5); flash.style.opacity = rouge.toFixed(2);
    queue.forEach((g, i) => { g.rotation.y = Math.sin(t / 700 + i * 0.6) * 0.18; g.rotation.x = -0.12; });
    for (let i = nuages.length - 1; i >= 0; i--) { const sp = nuages[i]; sp.userData.v += dt; sp.scale.setScalar(8 + sp.userData.v * 22); sp.position.y += dt * 4; sp.material.opacity = Math.max(0, 1 - sp.userData.v / 2.2); if (sp.userData.v > 2.2) { scene.remove(sp); sp.material.dispose(); nuages.splice(i, 1); } }
    ciel.uniforms.t.value = t / 1000;
    etalon.uniforms.t.value = (t || 0) / 1000 % 100; composer.render();
  } catch (err) { console.error(err); }
  requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);
window.__cabine = { Son, penetration, zoneMorte, appui, relache, majTampon, get tampon() { return tampon; }, get cou() { const v = new THREE.Vector3(); pointFaible.getWorldPosition(v); return v; }, demarrer, set nuit(n) { nuitN = n; }, get tickets() { return tickets; }, get J() { return J; }, get M() { return M; }, get essaim() { return essaim; }, get mode() { return mode; }, frapper, laser, resoudreFrappe, vannes, camera, scene, renderer, tete, regard, robot, simule(n, dt = 0.05) { for (let i = 0; i < n; i++) { if (mode !== "combat") break; majRobot(dt); if (mode === "combat") { majMonstre(dt); separer(); } } } };
