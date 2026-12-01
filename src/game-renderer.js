import {VISIBLE,EXPLORED,roomAt} from './vision.js';
export const TILE=48,VIEW=16;
const COLORS={
  wall:'#0b1220',wallAccent:'#16263a',
  corridor:'#5f8fb3',corridorBorder:'#8bb7d6',
  room:'#79b8b0',roomBorder:'#b7e3de',
  exploredOverlay:'#08101966',
  exitVisible:'#68e0ca',exitExplored:'#3f7b73',
  FUEL:'#e8bc66',SCRAP:'#d7dde2',ARTIFACT:'#cfa5ff',MONSTER:'#d36d79',TRAP:'#ffa45c'
};
const THEMES=[{corridor:'#567d9d',room:'#568f9c',roomBorder:'#a2d9df'},{corridor:'#597e63',room:'#74a86d',roomBorder:'#bcdb99'},{corridor:'#93715f',room:'#a98064',roomBorder:'#e2ba90'},{corridor:'#7c70a1',room:'#a193bc',roomBorder:'#d8c6f2'},{corridor:'#714c66',room:'#a36b7c',roomBorder:'#efadac'}];
const palette=m=>({...COLORS,...(THEMES[m.campaignStage]??{})});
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
export function visibleMonsterAt(e,px,py){
  if(px<0||py<0||px>=VIEW*TILE||py>=VIEW*TILE)return null;
  const origin=cameraOrigin(e.map,e.position);
  const x=Math.floor(origin.x+px/TILE),y=Math.floor(origin.y+py/TILE);
  if(x<0||y<0||x>=e.map.width||y>=e.map.height)return null;
  const p=y*e.map.width+x;
  if(e.fog[p]!==VISIBLE)return null;
  return e.map.objects.find(o=>o.pos===p&&o.type==='MONSTER'&&!o.collected)??null;
}
export function drawField(canvas,e,animation=null){
  const ctx=canvas.getContext('2d'),m=e.map,now=pos(e.position,m.width),colors=palette(m);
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
      if(!m.tiles[p]){
        ctx.fillStyle=COLORS.wall;
        ctx.fillRect(xx,yy,TILE,TILE);
        ctx.fillStyle=COLORS.wallAccent;
        ctx.fillRect(xx+2,yy+2,TILE-4,6);
        ctx.fillRect(xx+2,yy+TILE-8,TILE-4,4);
      }else{
        const isRoom=m.tiles[p]===2;
        ctx.fillStyle=isRoom?colors.room:colors.corridor;
        ctx.fillRect(xx+1,yy+1,TILE-2,TILE-2);
        ctx.strokeStyle=isRoom?colors.roomBorder:colors.corridorBorder;
        ctx.lineWidth=2;
        ctx.strokeRect(xx+2,yy+2,TILE-4,TILE-4);
        ctx.fillStyle='rgba(255,255,255,0.05)';
        ctx.fillRect(xx+4,yy+4,TILE-8,TILE-8);
      }
      if(f===EXPLORED){ctx.fillStyle=COLORS.exploredOverlay;ctx.fillRect(xx,yy,TILE,TILE);}
    }
  if(e.fog[m.exit]){const [x,y]=at(m.exit);ctx.fillStyle='#102b32';ctx.fillRect(x+8,y+8,TILE-16,TILE-16);ctx.strokeStyle=e.fog[m.exit]===VISIBLE?COLORS.exitVisible:COLORS.exitExplored;ctx.lineWidth=3;ctx.strokeRect(x+8,y+8,TILE-16,TILE-16);ctx.font='bold 14px monospace';ctx.fillStyle=ctx.strokeStyle;ctx.textAlign='center';ctx.fillText('E',x+TILE/2,y+TILE/2+5);}
  for(const d of m.doors??[]){if(!d.discovered||(!e.fog[d.a]&&!e.fog[d.b]))continue;const [x,y]=at(d.a),[xx,yy]=at(d.b),mx=(x+xx+TILE)/2,my=(y+yy+TILE)/2;ctx.strokeStyle=d.open?'#406c64':'#cfa5ff';ctx.lineWidth=4;ctx.beginPath();if(x===xx){ctx.moveTo(mx-15,my);ctx.lineTo(mx+15,my);}else{ctx.moveTo(mx,my-15);ctx.lineTo(mx,my+15);}ctx.stroke();}
  for(const o of m.objects){if(o.collected||e.fog[o.pos]!==VISIBLE)continue;const [x,y]=at(o.pos);ctx.save();ctx.translate(x+TILE/2,y+TILE/2);ctx.fillStyle=o.boss?'#ffd36a':o.training?'#68e0ca':COLORS[o.type];ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=2;if(o.type==='FUEL'){ctx.fillRect(-8,-11,16,22);ctx.fillRect(1,-15,6,5);ctx.fillStyle='#694b2c';ctx.fillRect(-4,-6,8,12);}else if(o.type==='TRAP'){ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(13,11);ctx.lineTo(-13,11);ctx.closePath();ctx.fill();ctx.fillStyle='#37241a';ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.fillText('!',0,8);}else if(o.type==='SCRAP'){ctx.fillRect(-11,-5,18,8);ctx.rotate(-.5);ctx.fillRect(-8,-7,15,7);}else if(o.type==='ARTIFACT'){ctx.rotate(Math.PI/4);ctx.fillRect(-8,-8,16,16);ctx.strokeRect(-11,-11,22,22);}else{ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#432b3a';ctx.fillRect(-6,-3,4,4);ctx.fillRect(2,-3,4,4);const count=o.creatures?.length??1;if(count>1){ctx.fillStyle='#101b27';ctx.fillRect(6,5,14,14);ctx.fillStyle='#fff';ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillText(String(count),13,16);}}ctx.restore();}
  ctx.save();ctx.translate((px+.5-ox)*TILE,(py+.5-oy)*TILE);ctx.rotate(e.dir*Math.PI/2);
  ctx.fillStyle='#070b0e';for(const x of [-15,10])for(const y of [-15,9])ctx.fillRect(x,y,5,9);
  ctx.fillStyle='#b9bb85';ctx.beginPath();ctx.roundRect(-12,-19,24,38,5);ctx.fill();
  ctx.fillStyle='#2a5963';ctx.fillRect(-9,-12,18,8);ctx.fillStyle='#596b57';ctx.fillRect(-8,0,16,14);
  ctx.fillStyle='#ffdd94';ctx.fillRect(-9,-17,5,3);ctx.fillRect(4,-17,5,3);ctx.restore();
}
export function drawMinimap(canvas,e){
  const m=e.map,ctx=canvas.getContext('2d'),s=Math.max(2,Math.floor(200/Math.max(m.width,m.height))),colors=palette(m);
  canvas.width=m.width*s;canvas.height=m.height*s;
  ctx.fillStyle='#080d14';ctx.fillRect(0,0,canvas.width,canvas.height);
  for(let p=0;p<m.tiles.length;p++)if(e.fog[p]&&m.tiles[p]){
    ctx.fillStyle=p===m.exit?COLORS.exitVisible:m.tiles[p]===2?colors.room:colors.corridor;
    const {x,y}=pos(p,m.width);ctx.fillRect(x*s,y*s,s,s);
    if(e.fog[p]===EXPLORED){ctx.fillStyle=COLORS.exploredOverlay;ctx.fillRect(x*s,y*s,s,s);}
  }
  for(const d of m.doors??[])if(d.discovered){const p=e.fog[d.a]?d.a:d.b;if(e.fog[p]){const {x,y}=pos(p,m.width);ctx.fillStyle='#cfa5ff';ctx.fillRect(x*s,y*s,s,s);}}
  const {x,y}=pos(e.position,m.width);ctx.fillStyle='#ffe19b';ctx.fillRect(x*s,y*s,s,s);
}
