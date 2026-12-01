import {distances} from './validator.js';
const COLORS={wall:'#111d2a',corridor:'#3a5368',room:'#547d86',entrance:'#b4d7cd',start:'#59d6c6',exit:'#ffbf69'};
export function render(canvas,map,mode='normal'){
  const {width:w,height:h,tiles,rooms,maze,edges,start,exit}=map;
  const s=Math.max(12,Math.floor(800/Math.max(w,h)));
  canvas.width=w*s;canvas.height=h*s;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  const d=mode==='walkable'?distances(tiles,w,h,start):null;
  const pos=p=>[(p%w)*s,Math.floor(p/w)*s];
  function tile(p,color,inset=0){const [x,y]=pos(p);ctx.fillStyle=color;ctx.fillRect(x+inset,y+inset,s-2*inset,s-2*inset);}
  for(let p=0;p<tiles.length;p++){
    let t=mode==='maze'?maze[p]:tiles[p],color=t===2?COLORS.room:t===1?COLORS.corridor:COLORS.wall;
    if(mode==='rooms'&&t!==2)color=COLORS.wall;
    if(d&&t)color=d[p]>=0?'#26665c':'#a52d41';
    tile(p,'#080e15');tile(p,color,0.5);
    if(mode==='coords'){const [x,y]=pos(p);ctx.fillStyle=t?'#f0f8ff':'#708399';ctx.font=Math.max(5,Math.min(10,s/3))+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText((p%w)+','+Math.floor(p/w),x+s/2,y+s/2);}
  }
  if(mode==='graph'){
    ctx.lineWidth=Math.max(1,s/10);ctx.strokeStyle='#e3ba70';ctx.beginPath();
    for(const [a,b] of edges){const [x,y]=pos(a),[xx,yy]=pos(b);ctx.moveTo(x+s/2,y+s/2);ctx.lineTo(xx+s/2,yy+s/2);}ctx.stroke();
  }
  if(!['maze','coords','walkable'].includes(mode))for(const room of rooms){
    for(const e of room.entrances){const [x,y]=pos(e.inside),[xx,yy]=pos(e.outside);ctx.strokeStyle=COLORS.entrance;ctx.lineWidth=Math.max(2,s/6);ctx.beginPath();ctx.moveTo(x+s/2,y+s/2);ctx.lineTo(xx+s/2,yy+s/2);ctx.stroke();}
    const [x,y]=pos(room.center);ctx.font='bold '+Math.max(9,s*.6)+'px monospace';ctx.fillStyle='#d9e8e8';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(room.id+1),x+s/2,y+s/2);
  }
  if(mode!=='maze'){for(const [p,color,label] of [[start,COLORS.start,'S'],[exit,COLORS.exit,'E']]){tile(p,color,1);const [x,y]=pos(p);ctx.font='bold '+Math.max(9,s*.65)+'px monospace';ctx.fillStyle='#102027';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x+s/2,y+s/2);}}
}
