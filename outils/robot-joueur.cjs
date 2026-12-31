// Robot joueur : node outils/robot-joueur.cjs <port> <monstres,separes> <parties> ; servir le dossier parent (kabine et insertkoin)
const {chromium}=require('playwright');const [,,port,ids,N,nuit,ptab]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:360,height:682},hasTouch:true,isMobile:true});const p=await c.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,200)));let nerr=0;p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load|404/.test(m.text())&&nerr++<4)console.log('ERR',m.text().slice(0,300))});
await p.addInitScript(()=>{let vt=0,on=false,q=[];const now=performance.now.bind(performance),raf=window.requestAnimationFrame.bind(window);performance.now=()=>on?vt:now();
window.requestAnimationFrame=f=>on?(q.push(f),q.length):raf(f);window.__pas=(ms)=>{vt+=ms;const l=q;q=[];l.forEach(f=>f(vt))};window.__virt=()=>{vt=now();on=true};});
await p.goto(`http://127.0.0.1:${port}/kabine/`,{timeout:120000,waitUntil:'domcontentloaded'});await p.waitForSelector('[data-choix=lutteur]',{timeout:120000});await p.waitForTimeout(5000);
await p.evaluate(()=>{const g=window.__cabine;g.composer.render=()=>{};window.__virt()});await p.waitForTimeout(1500);
for(const id of ids.split(',')){const R=[];for(let n=0;n<+N;n++){
const r=await p.evaluate(async({id,nuit})=>{const g=window.__cabine;localStorage.removeItem('cabine-prog');for(const k in g.prog.amel)g.prog.amel[k]=0;
if(nuit>1&&id==='partie'){g.nuit=nuit}
if(g.mode!=='allumage')g.allumage();const bt=document.querySelector(`[data-choix=${id}]`);bt.dataset.lance='1';bt.click();
const V=g.camera.position.constructor;let src={},stA=100,react=0,vu='',t=0,phases={},coups=0,portee=0,deg0;const oeil=new V(),cou=new V();
while(g.mode==='combat'&&t<420){const J=g.J,M=g.M;t+=1/30;
 g.camera.getWorldPosition(oeil);cou.copy(M.type==='colonie'||1?g.cou:cou);const dx=cou.x-oeil.x,dy=cou.y-oeil.y,dz=cou.z-oeil.z,d=Math.hypot(dx,dy,dz);
 let cap=Math.atan2(dx,-dz)-J.cap;while(cap>Math.PI)cap-=2*Math.PI;while(cap<-Math.PI)cap+=2*Math.PI;
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v));const vl=cl(-cap,-1.25,1.25),vt=cl(Math.atan2(dy,Math.hypot(dx,dz))-(J.incl||0),-0.9,0.5);
 J.lacet+=cl(vl-J.lacet,-0.06,0.06);J.tangage+=cl(vt-J.tangage,-0.05,0.05);J.regardT=performance.now();
 if(M.etat!==vu){vu=M.etat;react=0.35;phases[M.etat]=(phases[M.etat]||0)+1}react-=1/30;
 const mt=Math.hypot(M.pos.x-J.x||0,0);
 const pr=(k,on)=>on?g.appui(k):g.relache(k);
 const esq=react<=0&&(M.etat==='charge'||(M.etat==='menace'&&M.type==='colosse'))&&d<110&&J.esq<=0;
 pr('q',esq&&M.type!=='colosse');pr('s',esq&&M.type==='colosse'||('saut'==='s'&&M.etat==='queue'&&react<=0));pr('saut','saut'==='saut'&&M.etat==='queue'&&react<=0);
 pr('w',!esq&&d>80&&M.etat!=='charge'&&M.etat!=='menace');
 pr('frappe',d<88&&J.ch<70&&J.frappeT<=0&&react<=0&&Math.floor(t*30)%2===0);if(d<88)portee+=1/30;
 pr('laser',d>=88&&J.ch<45&&J.laserT<=0&&react<=0&&Math.floor(t*30)%2===0);
 pr('missile',J.mis>0&&J.ch<60&&(M.faible>0)&&Math.floor(t*30)%2===0);
 pr('vannes',J.ch>78&&J.eau>0&&Math.floor(t*30)%2===0);
 const pe=M.etat,pv=!!M.vol,la=Math.abs((g.robot.position.x-M.pos.x)*M.chargeDir.z-(g.robot.position.z-M.pos.z)*M.chargeDir.x),bl=J.chute?'à terre':J.arret>0?'surchauffe':J.esq>0?'en esquive '+(2-J.esq).toFixed(0)+'s':'libre';window.__pas(1000/30);{const a=g.J.structure;if(a<stA-0.01){const k=(pv?'bond':pe)+' ['+bl+(pe==='charge'&&!pv?' écart '+Math.round(la/5)*5:'')+']';src[k]=(src[k]||0)+1;stA=a}}if((t*30|0)%60===0)await new Promise(r=>setTimeout(r,0));}
for(const k of ['q','s','saut','w','frappe','laser','missile','vannes'])g.relache(k);
const M=g.M,J=g.J;return {t:Math.round(t),gagne:M.etat==='mort',mode:g.mode,hp:Math.round(100*M.hp/M.hpMax),st:Math.round(J.structure),cab:Math.round(J.cabine),portee:Math.round(100*portee/t),nom:M.forme,phases,src}},{id,nuit:+nuit||1});R.push(r)}
const g=R.filter(x=>x.gagne),m=a=>a.length?a.slice().sort((x,y)=>x-y)[a.length>>1]:'-';
console.log(id.padEnd(10),'gagnées',g.length+'/'+R.length,'| durée méd.',m(R.map(x=>x.t)),'s | structure fin',m(R.map(x=>x.st)),'| monstre restant %',m(R.map(x=>x.hp)),'| temps à portée du poing %',m(R.map(x=>x.portee)),'| coups reçus '+(()=>{const o={};R.forEach(x=>{for(const k in x.src)o[k]=(o[k]||0)+x.src[k]/R.length});return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,8).map(e=>e[0]+' ×'+e[1].toFixed(1)).join(', ')})(),R.some(x=>x.mode==='combat')?'| INACHEVÉE '+R.filter(x=>x.mode==='combat').length:'')}
await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)});
