import {loadState,saveState,resetState} from "./state.js";
import {ZONES,drawWorld,worldPoint,isBlocked} from "./world.js";

const $=id=>document.getElementById(id);
const canvas=$("world"),ctx=canvas.getContext("2d");
let state=loadState(),activePlace=null,moveTimer=null,toastTimer=null,animationFrame=null;
const dirs={up:[-1,0],down:[1,0],left:[0,-1],right:[0,1]};
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1900);}
function updateHUD(){
 $("money").textContent=state.player.money.toLocaleString("es-CU");
 $("energy").textContent=state.player.energy;
 $("zone-name").textContent=ZONES[state.zone].name;
 $("zone-count").textContent=`${state.zone+1} / ${ZONES.length}`;
 $("day-label").textContent=`DÍA ${state.day} · ${String(state.hour).padStart(2,"0")}:00`;
}
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);render();}
function render(){const w=canvas.clientWidth,h=canvas.clientHeight;drawWorld(ctx,w,h,state.zone,state.player,performance.now());detectNearby();}
function animate(){render();if(state.player.walkingUntil&&performance.now()<state.player.walkingUntil){animationFrame=requestAnimationFrame(animate);}else{state.player.walkingUntil=0;animationFrame=null;render();}}
function startWalkAnimation(){state.player.walkingUntil=performance.now()+260;if(animationFrame===null)animationFrame=requestAnimationFrame(animate);}
function detectNearby(){
 const zone=ZONES[state.zone];let best=null,dist=999;
 zone.places.forEach(p=>{const d=Math.hypot(p.x-state.player.x,p.y-state.player.y);if(d<dist){dist=d;best=p;}});
 if(best&&dist<2.15){activePlace=best;$("interaction-title").textContent=best.name;$("interaction-desc").textContent=best.desc;$("interaction").classList.add("show");}
 else{activePlace=null;$("interaction").classList.remove("show");}
}
function move(dir){
 const d=dirs[dir];if(!d)return;
 const nx=Math.max(-7,Math.min(7,state.player.x+d[0]));
 const ny=Math.max(-7,Math.min(7,state.player.y+d[1]));
 if(nx===state.player.x&&ny===state.player.y)return;
 if(isBlocked(state.zone,nx,ny)){toast("Hay un obstáculo. Busca otro camino.");return;}
 state.player.x=nx;state.player.y=ny;state.player.facing=dir;state.player.energy=Math.max(0,state.player.energy-1);
 state.hour++;if(state.hour>=24){state.hour=0;state.day++;}
 saveState(state);updateHUD();startWalkAnimation();render();
}
function stopMoving(){clearInterval(moveTimer);moveTimer=null;}
document.querySelectorAll("[data-dir]").forEach(btn=>{
 const start=e=>{e.preventDefault();stopMoving();move(btn.dataset.dir);moveTimer=setInterval(()=>move(btn.dataset.dir),180);};
 btn.addEventListener("pointerdown",start);btn.addEventListener("pointerup",stopMoving);btn.addEventListener("pointerleave",stopMoving);btn.addEventListener("pointercancel",stopMoving);
});
window.addEventListener("keydown",e=>{const map={ArrowUp:"up",w:"up",ArrowDown:"down",s:"down",ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right"};if(map[e.key]){e.preventDefault();move(map[e.key]);}});
window.addEventListener("keyup",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","w","a","s","d"].includes(e.key))stopMoving();});
function changeZone(n){stopMoving();state.zone=(n+ZONES.length)%ZONES.length;state.player.x=0;state.player.y=0;saveState(state);updateHUD();render();toast(`Has llegado a ${ZONES[state.zone].name}`);}
$("prev-zone").onclick=()=>changeZone(state.zone-1);$("next-zone").onclick=()=>changeZone(state.zone+1);
$("interact-btn").onclick=()=>{if(activePlace)interact(activePlace);};
function interact(p){
 const content=$("modal-content");let html=`<h2>${p.emoji} ${p.name}</h2><p>${p.desc}</p>`;
 if(p.type==="work")html+=`<div class="modal-card"><strong>Turno de trabajo</strong><p>Ayuda en la cafetería durante unas horas. Recibirás 120 CUP, pero gastarás energía.</p></div><button class="action-btn" id="work-action">Trabajar · +120 CUP</button>`;
 else if(p.type==="market")html+=`<div class="modal-card"><strong>Productos disponibles</strong><p>Pan — 25 CUP<br>Agua — 20 CUP<br>Recupera provisiones para tu día.</p></div><button class="action-btn" id="buy-bread">Comprar pan · 25 CUP</button><button class="secondary-btn" id="buy-water">Comprar agua · 20 CUP</button>`;
 else if(p.type==="home")html+=`<div class="modal-card"><strong>Tu hogar</strong><p>Un lugar tranquilo para recuperar fuerzas y organizar tu día.</p></div><button class="action-btn" id="rest-action">Descansar y recuperar energía</button>`;
 else if(p.type==="clinic")html+=`<div class="modal-card"><strong>Bienestar</strong><p>Una visita de cortesía para recuperar energía.</p></div><button class="action-btn" id="clinic-action">Recuperar energía</button>`;
 else html+=`<div class="modal-card"><strong>Un momento para ti</strong><p>Disfruta de este lugar y conoce un poco más tu ciudad.</p></div><button class="action-btn" id="relax-action">Disfrutar · +5 experiencia</button>`;
 openModal(html);
 $("work-action")?.addEventListener("click",()=>{if(state.player.energy<15)return toast("Necesitas descansar antes de trabajar.");state.player.money+=120;state.player.energy-=15;state.player.experience+=20;advance(3);finish("¡Buen trabajo! Ganaste 120 CUP.");});
 $("buy-bread")?.addEventListener("click",()=>buy("Pan",25));$("buy-water")?.addEventListener("click",()=>buy("Agua",20));
 $("rest-action")?.addEventListener("click",()=>{state.player.energy=100;advance(7);finish("Has descansado. Energía al máximo.");});
 $("clinic-action")?.addEventListener("click",()=>{state.player.energy=Math.min(100,state.player.energy+35);advance(1);finish("Te sientes mucho mejor.");});
 $("relax-action")?.addEventListener("click",()=>{state.player.experience+=5;advance(1);finish("Has disfrutado el momento. +5 experiencia.");});
}
function buy(name,cost){if(state.player.money<cost)return toast("No tienes suficiente dinero.");state.player.money-=cost;const item=state.inventory.find(i=>i.name===name);if(item)item.amount++;else state.inventory.push({name,amount:1});finish(`Has comprado ${name}.`);}
function advance(hours){state.hour+=hours;while(state.hour>=24){state.hour-=24;state.day++;}}
function finish(msg){saveState(state);updateHUD();closeModal();toast(msg);}
function openModal(html){$("modal-content").innerHTML=html;$("modal-backdrop").classList.add("open");}
function closeModal(){$("modal-backdrop").classList.remove("open");}
$("modal-close").onclick=closeModal;$("modal-backdrop").addEventListener("click",e=>{if(e.target.id==="modal-backdrop")closeModal();});
function panel(which){
 if(which==="home"){closeModal();return;}
 let html="";
 if(which==="character")html=`<h2>◉ Tu personaje</h2><p>Esta es tu vida en Cubita Life. Cada decisión construye tu historia.</p><div class="modal-card"><strong>${state.player.name}</strong><p>Nivel ${state.player.level} · ${state.player.experience} XP<br>Hogar: ${state.player.home}<br>Energía: ${state.player.energy}%</p></div><button class="action-btn" id="rename">Cambiar nombre</button>`;
 if(which==="inventory")html=`<h2>▤ Inventario</h2><p>Lo que llevas contigo.</p>${state.inventory.map(i=>`<div class="modal-card"><strong>${i.name}</strong><p>Cantidad: ${i.amount}</p></div>`).join("")||"<p>Tu inventario está vacío.</p>"}`;
 if(which==="tasks")html=`<h2>☆ Primeros pasos</h2><p>Pequeñas metas para comenzar tu nueva vida.</p><div class="modal-card"><strong>1. Conoce tu barrio</strong><p>Visita la bodega, el parque y la cafetería.</p></div><div class="modal-card"><strong>2. Gana tus primeros CUP</strong><p>Trabaja en la cafetería El Sabor.</p></div><div class="modal-card"><strong>3. Cuida tu energía</strong><p>Regresa a casa para descansar.</p></div><div class="modal-card"><strong>Progreso</strong><p>${state.completed.length}/3 objetivos completados (misiones ampliables en próximas versiones).</p></div>`;
 openModal(html);$("rename")?.addEventListener("click",()=>{const n=prompt("¿Cómo quieres llamarte?",state.player.name);if(n&&n.trim()){state.player.name=n.trim().slice(0,18);saveState(state);panel("character");}});
}
document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>{document.querySelectorAll(".nav-item").forEach(x=>x.classList.remove("active"));b.classList.add("active");panel(b.dataset.panel);});
$("menu-btn").onclick=()=>openModal(`<h2>Menú del juego</h2><p>Tu partida se guarda en este dispositivo.</p><div class="modal-card"><strong>Guardado local</strong><p>Último guardado: ${new Date(state.lastSaved).toLocaleString()}</p></div><button class="action-btn" id="save-now">Guardar partida ahora</button><button class="secondary-btn" id="reset-game">Reiniciar partida</button>`);
document.addEventListener("click",e=>{
 if(e.target.id==="save-now"){saveState(state);closeModal();toast("Partida guardada en este dispositivo.");}
 if(e.target.id==="reset-game"){if(confirm("¿Seguro que quieres borrar tu progreso?")){state=resetState();updateHUD();render();closeModal();toast("Nueva partida creada.");}}
});
canvas.addEventListener("pointerdown",e=>{
 const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 const p=ZONES[state.zone].places.find(v=>{const pt=worldPoint(r.width,r.height,state.zone,v.x,v.y);return Math.hypot(pt.x-x,pt.y-y)<34;});
 if(p){activePlace=p;interact(p);}
});
window.addEventListener("resize",resize);
if("serviceWorker" in navigator&&location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
updateHUD();resize();
