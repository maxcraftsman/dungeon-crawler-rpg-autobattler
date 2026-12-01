import {DIR} from './config.js';
import {int} from './random.js';
export function maze(c,r) {
  const {width:w,height:h,cellStep:s,corridorWidth:width}=c;
  const tiles=new Uint8Array(w*h),nodes=[];
  for(let y=2;y<h-2;y+=s)for(let x=2;x<w-2;x+=s)nodes.push(y*w+x);
  const allowed=new Set(nodes),seen=new Set(),stack=[],edges=[],links=new Set();
  const start=nodes[int(r,0,nodes.length-1)];
  const key=(a,b)=>a<b?a+':'+b:b+':'+a;
  function paint(p){
    for(let y=0;y<width;y++)for(let x=0;x<width;x++)tiles[p+y*w+x]=1;
  }
  function carve(a,b){
    const dx=Math.sign(b%w-a%w),dy=Math.sign(Math.floor(b/w)-Math.floor(a/w));
    for(let i=0;i<=s;i++)paint(a+i*(dx+dy*w));
    edges.push([a,b]);links.add(key(a,b));
  }
  function neighbors(a){
    const x=a%w,y=Math.floor(a/w);
    return DIR.map(([dx,dy])=>[x+dx*s,y+dy*s])
      .filter(([x,y])=>x>=2&&x<w-2&&y>=2&&y<h-2&&allowed.has(y*w+x))
      .map(([x,y])=>y*w+x);
  }
  seen.add(start);stack.push(start);paint(start);
  while(stack.length){
    const a=stack.at(-1),ns=neighbors(a).filter(b=>!seen.has(b));
    if(!ns.length){stack.pop();continue;}
    const b=ns[int(r,0,ns.length-1)];seen.add(b);stack.push(b);carve(a,b);
  }
  for(const a of nodes)for(const b of neighbors(a))
    if(a<b&&!links.has(key(a,b))&&r()<c.loopChance)carve(a,b);
  return {tiles,edges};
}
