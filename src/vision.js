import {closedDoor} from './movement.js';
export const UNEXPLORED=0,EXPLORED=1,VISIBLE=2;
// Supercover grid ray: corner crossings cannot see through opaque corners.
export function lineOfSight(map,from,to) {
  const w=map.width,x0=from%w,y0=Math.floor(from/w),x1=to%w,y1=Math.floor(to/w);
  let x=x0,y=y0,ix=0,iy=0;
  const nx=Math.abs(x1-x0),ny=Math.abs(y1-y0),sx=Math.sign(x1-x0),sy=Math.sign(y1-y0);
  const pass=(a,b)=>map.tiles[b]&&!closedDoor(map,a,b);
  while(ix<nx||iy<ny){
    const p=y*w+x,decision=(1+2*ix)*ny-(1+2*iy)*nx;
    if(decision===0){
      const a=p+sx,b=p+sy*w,q=p+sx+sy*w;
      if(!pass(p,a)||!pass(p,b)||closedDoor(map,a,q)||closedDoor(map,b,q))return false;
      x+=sx;y+=sy;ix++;iy++;
    }else if(decision<0){x+=sx;ix++;}else{y+=sy;iy++;}
    const q=y*w+x;
    if(closedDoor(map,p,q))return false;
    if(q===to)return true;
    if(!map.tiles[q])return false;
  }
  return true;
}
export function roomAt(map,p) {
  const x=p%map.width,y=Math.floor(p/map.width);
  return map.rooms?.find(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)??null;
}
export function reveal(map,fog,p,radius) {
  for(let i=0;i<fog.length;i++)if(fog[i]===VISIBLE)fog[i]=EXPLORED;
  const w=map.width,x=p%w,y=Math.floor(p/w);
  for(let yy=Math.max(0,y-radius);yy<=Math.min(map.height-1,y+radius);yy++)
    for(let xx=Math.max(0,x-radius);xx<=Math.min(w-1,x+radius);xx++){
      const q=yy*w+xx;
      if(Math.abs(x-xx)+Math.abs(y-yy)<=radius&&lineOfSight(map,p,q))fog[q]=VISIBLE;
    }
  const room=roomAt(map,p);
  if(room)for(let y=room.y;y<room.y+room.h;y++)
    for(let x=room.x;x<room.x+room.w;x++)fog[y*w+x]=VISIBLE;
  return fog;
}
