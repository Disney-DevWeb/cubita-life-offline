export const ZONES = [
 {name:"Barrio Alegre", subtitle:"Tu primer vecindario", ground:"#83a977", road:"#c9b68b", accent:"#e7a66c",
  places:[
   {id:"home",name:"Tu casa",desc:"Tu pequeño espacio para descansar.",x:-2,y:1,type:"home",emoji:"🏠"},
   {id:"market",name:"Bodega La Esquina",desc:"Compra alimentos y artículos básicos.",x:3,y:-1,type:"market",emoji:"🏪"},
   {id:"park",name:"Parque Central",desc:"Un lugar para conocer a los vecinos.",x:-4,y:-3,type:"park",emoji:"🌳"},
   {id:"work",name:"Cafetería El Sabor",desc:"Aquí puedes ganarte tus primeros CUP.",x:4,y:3,type:"work",emoji:"☕"}
  ]},
 {name:"Centro del Pueblo",subtitle:"Comercio y movimiento",ground:"#8da879",road:"#cbb88e",accent:"#d98c64",
  places:[
   {id:"clinic",name:"Consultorio",desc:"Cuida tu bienestar y recupera energía.",x:-3,y:0,type:"clinic",emoji:"🏥"},
   {id:"school",name:"Escuela",desc:"Aprende y mejora tus habilidades.",x:2,y:-3,type:"school",emoji:"🏫"},
   {id:"market2",name:"Mercadito",desc:"Un pequeño mercado local.",x:4,y:2,type:"market",emoji:"🛒"}
  ]},
 {name:"Malecón",subtitle:"Brisa, música y descanso",ground:"#78a58c",road:"#d6c49b",accent:"#f0bd7d",
  places:[
   {id:"beach",name:"Paseo del Malecón",desc:"Disfruta la brisa y contempla el mar.",x:-2,y:-2,type:"park",emoji:"🌊"},
   {id:"music",name:"Casa de la Música",desc:"La música nunca falta en el barrio.",x:3,y:1,type:"park",emoji:"🎵"},
   {id:"kiosk",name:"Kiosco",desc:"Compra algo refrescante.",x:0,y:4,type:"market",emoji:"🥤"}
  ]}
];

// Coordenadas de vecinos decorativos. También funcionan como obstáculos.
export const NPC_POSITIONS = [[-5,1],[1,4],[5,-3]];

export function isBlocked(zone, x, y) {
  const places = ZONES[zone]?.places || [];
  // Cada edificio ocupa una pequeña área alrededor de su centro.
  if (places.some(p => Math.hypot(p.x - x, p.y - y) < 1.05)) return true;
  // Evita atravesar a los vecinos que están paseando por el barrio.
  if (NPC_POSITIONS.some(([nx, ny]) => Math.hypot(nx - x, ny - y) < 0.72)) return true;
  return false;
}

export function drawWorld(ctx, w, h, zone, player, time = 0){
  const z=ZONES[zone], cx=w/2, cy=h/2+4, tw=Math.min(w/9,48), th=tw*.5;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle=z.ground;ctx.fillRect(0,0,w,h);
  for(let i=0;i<28;i++){let x=(i*97+31)%w,y=(i*67+19)%h;ctx.fillStyle=i%2?"#ffffff0b":"#284d3420";ctx.beginPath();ctx.ellipse(x,y,22,9,0,0,Math.PI*2);ctx.fill();}
  for(let yy=-9;yy<=9;yy++)for(let xx=-12;xx<=12;xx++){
    const px=cx+(xx-yy)*tw, py=cy+(xx+yy)*th;
    if(px<-tw||px>w+tw||py<-th||py>h+th)continue;
    ctx.beginPath();ctx.moveTo(px,py-th);ctx.lineTo(px+tw,py);ctx.lineTo(px,py+th);ctx.lineTo(px-tw,py);ctx.closePath();
    ctx.fillStyle=(xx+yy)%2===0?"#ffffff0b":"#183d2c0b";ctx.fill();
    ctx.strokeStyle="#ffffff13";ctx.lineWidth=.7;ctx.stroke();
  }
  ctx.fillStyle=z.road;ctx.beginPath();ctx.moveTo(cx-2*tw,cy-7*th);ctx.lineTo(cx+1*tw,cy-7*th);ctx.lineTo(cx+7*tw,cy+5*th);ctx.lineTo(cx+5*tw,cy+7*th);ctx.lineTo(cx-1*tw,cy-4*th);ctx.lineTo(cx-5*tw,cy-4*th);ctx.closePath();ctx.fill();
  ctx.globalAlpha=.2;ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1;
  for(let i=0;i<8;i++){const x=(i*139+40)%w,y=(i*83+70)%h;drawTree(ctx,x,y,tw*.36);}
  for(const p of z.places){const x=cx+(p.x-p.y)*tw,y=cy+(p.x+p.y)*th;drawBuilding(ctx,x,y,tw,th,p);}
  NPC_POSITIONS.forEach((v,i)=>{const x=cx+(v[0]-v[1])*tw,y=cy+(v[0]+v[1])*th;drawPerson(ctx,x,y,tw*.25,["#e7b28c","#d5d7a0","#b7c9e8"][i],false,"down",0);});
  const px=cx+(player.x-player.y)*tw, py=cy+(player.x+player.y)*th;
  const walking=player.walkingUntil && time<player.walkingUntil;
  const frame=walking?Math.floor(time/95)%4:0;
  drawPerson(ctx,px,py,tw*.31,"#f0c879",true,player.facing||"down",frame);
  const g=ctx.createRadialGradient(cx,cy,20,cx,cy,Math.max(w,h)*.7);g.addColorStop(0,"#ffffff00");g.addColorStop(1,"#07170d45");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
}
function drawTree(c,x,y,s){c.fillStyle="#59452e";c.fillRect(x-s*.12,y-s*.1,s*.24,s*.65);c.fillStyle="#286947";c.beginPath();c.arc(x,y-s*.3,s*.65,0,7);c.fill();c.fillStyle="#4f9a60";c.beginPath();c.arc(x-s*.2,y-s*.48,s*.38,0,7);c.fill();}
function drawBuilding(c,x,y,tw,th,p){
 const bw=tw*.9,bh=th*2.5, colors={home:"#e8c69a",market:"#d98f67",work:"#e7b96e",park:"#70a56d",clinic:"#e7e8d9",school:"#d6a878"};
 c.fillStyle="#00000030";c.beginPath();c.ellipse(x,y+th*.2,tw*.8,th*.45,0,0,7);c.fill();
 c.fillStyle="#b87854";c.beginPath();c.moveTo(x-bw,y-bh*.3);c.lineTo(x,y-bh*.75);c.lineTo(x+bw,y-bh*.3);c.lineTo(x,y+bh*.1);c.closePath();c.fill();
 c.fillStyle=colors[p.type]||"#dfb98c";c.beginPath();c.moveTo(x-bw,y-bh*.3);c.lineTo(x,y+bh*.1);c.lineTo(x,y+bh*.9);c.lineTo(x-bw,y+bh*.45);c.closePath();c.fill();
 c.fillStyle="#9a684b";c.beginPath();c.moveTo(x,y+bh*.1);c.lineTo(x+bw,y-bh*.3);c.lineTo(x+bw,y+bh*.45);c.lineTo(x,y+bh*.9);c.closePath();c.fill();
 c.fillStyle="#684b39";c.fillRect(x-bw*.16,y+bh*.25,bw*.23,bh*.52);
 c.fillStyle="#b7e1d1";c.fillRect(x-bw*.72,y+bh*.03,bw*.2,bh*.17);
 c.fillStyle="#f5ead5";c.font=`${Math.max(9,tw*.28)}px system-ui`;c.textAlign="center";c.fillText(p.emoji,x,y-bh*.88);
 c.fillStyle="#153126";c.font=`bold ${Math.max(8,tw*.22)}px system-ui`;c.fillText(p.name,x,y+bh*1.16);
}
function drawPerson(c,x,y,s,color,isPlayer,direction="down",frame=0){
 const moving=frame!==0, step=moving?Math.sin(frame*Math.PI/2)*s*.13:0;
 const side=direction==="left"?-1:direction==="right"?1:0;
 const front=direction==="down";
 c.fillStyle="#00000035";c.beginPath();c.ellipse(x,y+s*.65,s*.62,s*.25,0,0,7);c.fill();
 // Piernas animadas en cuatro tiempos.
 c.strokeStyle="#34443b";c.lineWidth=Math.max(2,s*.22);c.lineCap="round";
 c.beginPath();c.moveTo(x-s*.16,y+s*.35);c.lineTo(x-s*.17-step,y+s*.72);c.moveTo(x+s*.16,y+s*.35);c.lineTo(x+s*.17+step,y+s*.72);c.stroke();
 // Torso y brazos.
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,s*.48,s*.58,0,0,7);c.fill();
 c.strokeStyle=color;c.lineWidth=Math.max(2,s*.18);c.beginPath();c.moveTo(x-s*.35,y-s*.05);c.lineTo(x-s*.48-step,y+s*.27);c.moveTo(x+s*.35,y-s*.05);c.lineTo(x+s*.48+step,y+s*.27);c.stroke();
 c.fillStyle="#e9b58e";c.beginPath();c.arc(x,y-s*.63,s*.36,0,7);c.fill();
 c.fillStyle="#302b28";c.beginPath();
 if(side){c.ellipse(x-side*s*.08,y-s*.79,s*.38,s*.2,0,Math.PI,Math.PI*2);}else{c.arc(x,y-s*.78,s*.37,Math.PI,Math.PI*2);}
 c.fill();
 if(front){c.fillStyle="#302b28";c.beginPath();c.arc(x-s*.12,y-s*.62,s*.035,0,7);c.arc(x+s*.12,y-s*.62,s*.035,0,7);c.fill();}
 if(isPlayer){c.strokeStyle="#fff2c7";c.lineWidth=2;c.beginPath();c.arc(x,y-s*.1,s*.85,0,7);c.stroke();}
}
export function worldPoint(w,h,zone,x,y){const tw=Math.min(w/9,48),th=tw*.5,cx=w/2,cy=h/2+4;return{x:cx+(x-y)*tw,y:cy+(x+y)*th};}
