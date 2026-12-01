import {VISIBLE,EXPLORED,roomAt} from './vision.js';
const TILE=48,VIEW=16;
const COLORS={FUEL:'#e8bc66',SCRAP:'#b3c5ce',ARTIFACT:'#cfa5ff',MONSTER:'#d36d79'};
const pos=(p,w)=>({x:p%w,y:Math.floor(p/w)});
export function cameraOrigin(map,p,view=VIEW){
  const {x,y}=pos(p,map.width),room=roomAt(map,p);
  let ox=x+.5-view/2,oy=y+.5-view/2;
  if(room){
    // Shift camera just enough to fit the whole room, including a one-tile margin when possible.
    const margin=Math.max(0,Math.min(1,(view-Math.max(room.w,room.h))/2));
    if(room.w<=view)ox=Math.min(room.x-margin,Math.max(room.x+room.w+margin-view,ox));
    if(room.h<=view)oy=Math.min(room.y-margin,Math.max(room.y+room.h+margin-view,oy));
  }
  return {x:ox,y:oy};
}
export function drawField(canvas,e,animation=null){
  const ctx=canvas.getContext('2d'),m=e.map,now=pos(e.position,m.width);
  const a=animation?pos(animation.from,m.width):now;
  const t=animation?animation.t:1,px=a.x+(now.x-a.x)*t,py=a.y+(now.y-a.y)*t;
  const before=cameraOrigin(m,animation?animation.from:e.position),after=cameraOrigin(m,e.position);
  const ox=before.x+(after.x-before.x)*t,oy=before.y+(after.y-before.y)*t;
  canvas.width=VIEW*TILE;canvas.height=VIEW*TILE;
  ctx.fillStyle='#080d14';ctx.fillRect(0,0,canvas.width,canvas.height);
  const at=p=>{const {x,y}=pos(p,m.width);return [(x-ox)*TILE,(y-oy)*TILE];};
  for(let y=Math.max(0,Math.floor(oy));y<Math.min(m.height,Math.ceil(oy+VIEW));y++)
    for(let x=Math.max(0,Math.floor(ox));x<Math.min(m.width,Math.ceil(ox+VIEW));x++){
      const p=y*m.width+x,f=e.fog[p];if(!f)continue;
      const [xx,yy]=at(p);
      ctx.fillStyle=m.tiles[p]?(m.tiles[p]===2?'#314c50':'#263d4c'):'#162432';
      ctx.fillRect(xx+.7,yy+.7,TILE-1.4,TILE-1.4);
      if(!m.tiles[p]){ctx.fillStyle='#1f3140';ctx.fillRect(xx+2,yy+2,TILE-4,5);}
      if(f===EXPLORED){ctx.fillStyle='#080d14bb';ctx.fillRect(xx,yy,TILE,TILE);}
    }
  if(e.fog[m.exit]){const [x,y]=at(m.exit);ctx.strokeStyle=e.fog[m.exit]===VISIBLE?'#68e0ca':'#375b55';ctx.lineWidth=2;ctx.strokeRect(x+8,y+8,TILE-16,TILE-16);ctx.font='bold 14px monospace';ctx.fillStyle=ctx.strokeStyle;ctx.textAlign='center';ctx.fillText('E',x+TILE/2,y+TILE/2+5);}
  for(const d of m.doors??[]){if(!d.discovered||(!e.fog[d.a]&&!e.fog[d.b]))continue;const [x,y]=at(d.a),[xx,yy]=at(d.b),mx=(x+xx+TILE)/2,my=(y+yy+TILE)/2;ctx.strokeStyle=d.open?'#406c64':'#cfa5ff';ctx.lineWidth=4;ctx.beginPath();if(x===xx){ctx.moveTo(mx-15,my);ctx.lineTo(mx+15,my);}else{ctx.moveTo(mx,my-15);ctx.lineTo(mx,my+15);}ctx.stroke();}
  for(const o of m.objects){if(o.collected||e.fog[o.pos]!==VISIBLE)continue;const [x,y]=at(o.pos);ctx.save();ctx.translate(x+TILE/2,y+TILE/2);ctx.fillStyle=COLORS[o.type];ctx.strokeStyle=COLORS[o.type];ctx.lineWidth=2;if(o.type==='FUEL'){ctx.fillRect(-8,-11,16,22);ctx.fillRect(1,-15,6,5);ctx.fillStyle='#694b2c';ctx.fillRect(-4,-6,8,12);}else if(o.type==='SCRAP'){ctx.fillRect(-11,-5,18,8);ctx.rotate(-.5);ctx.fillRect(-8,-7,15,7);}else if(o.type==='ARTIFACT'){ctx.rotate(Math.PI/4);ctx.fillRect(-8,-8,16,16);ctx.strokeRect(-11,-11,22,22);}else{ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#432b3a';ctx.fillRect(-6,-3,4,4);ctx.fillRect(2,-3,4,4);}ctx.restore();}
  ctx.save();ctx.translate((px+.5-ox)*TILE,(py+.5-oy)*TILE);ctx.rotate(e.dir*Math.PI/2);
  ctx.fillStyle='#070b0e';for(const x of [-15,10])for(const y of [-15,9])ctx.fillRect(x,y,5,9);
  ctx.fillStyle='#b9bb85';ctx.beginPath();ctx.roundRect(-12,-19,24,38,5);ctx.fill();
  ctx.fillStyle='#2a5963';ctx.fillRect(-9,-12,18,8);ctx.fillStyle='#596b57';ctx.fillRect(-8,0,16,14);
  ctx.fillStyle='#ffdd94';ctx.fillRect(-9,-17,5,3);ctx.fillRect(4,-17,5,3);ctx.restore();
}
export function drawMinimap(canvas,e){
  const m=e.map,ctx=canvas.getContext('2d'),s=Math.max(2,Math.floor(200/Math.max(m.width,m.height)));
  canvas.width=m.width*s;canvas.height=m.height*s;
  ctx.fillStyle='#080d14';ctx.fillRect(0,0,canvas.width,canvas.height);
  for(let p=0;p<m.tiles.length;p++)if(e.fog[p]&&m.tiles[p]){
    ctx.fillStyle=p===m.exit?'#68e0ca':e.fog[p]===VISIBLE?'#6a9299':'#344e5a';const {x,y}=pos(p,m.width);ctx.fillRect(x*s,y*s,s,s);
  }
  for(const d of m.doors??[])if(d.discovered){const p=e.fog[d.a]?d.a:d.b;if(e.fog[p]){const {x,y}=pos(p,m.width);ctx.fillStyle='#cfa5ff';ctx.fillRect(x*s,y*s,s,s);}}
  const {x,y}=pos(e.position,m.width);ctx.fillStyle='#ffe19b';ctx.fillRect(x*s,y*s,s,s);
}
