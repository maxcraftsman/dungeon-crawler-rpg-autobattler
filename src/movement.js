import {DIR} from './config.js';
export function edgeKey(a,b){return a<b?a+':'+b:b+':'+a;}
export function closedDoor(map,a,b){return map.doors?.find(d=>!d.open&&edgeKey(a,b)===edgeKey(d.a,d.b));}
export function destination(map,p,dir) {
  if(!Number.isInteger(dir)||dir<0||dir>3)return null;
  const [dx,dy]=DIR[dir],x=p%map.width+dx,y=Math.floor(p/map.width)+dy;
  if(x<0||y<0||x>=map.width||y>=map.height)return null;
  const q=y*map.width+x;
  return map.tiles[q]&&!closedDoor(map,p,q)?q:null;
}
export function discoverDoors(map,p) {
  for(const d of map.doors??[])if(d.a===p||d.b===p)d.discovered=true;
}
export function openFacingDoor(map,p,dir) {
  const [dx,dy]=DIR[dir],x=p%map.width+dx,y=Math.floor(p/map.width)+dy;
  if(x<0||y<0||x>=map.width||y>=map.height)return false;
  const d=closedDoor(map,p,y*map.width+x);
  if(!d||!d.discovered)return false;
  d.open=true;return true;
}
