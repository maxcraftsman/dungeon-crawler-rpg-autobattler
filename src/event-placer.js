import {generate} from './generator.js';
import {rng,int,shuffle,weighted} from './random.js';
import {GAME} from './game-config.js';
import {destination} from './movement.js';
import {encounterCreatures} from './creatures.js';
import {distances} from './validator.js';
export function reachable(map) {
  const seen=new Set([map.start]),q=[map.start];
  for(let i=0;i<q.length;i++)for(let d=0;d<4;d++){
    const p=destination(map,q[i],d);
    if(p!==null&&!seen.has(p)){seen.add(p);q.push(p);}
  }
  return seen;
}
function roomCells(map,room) {
  const cells=[];
  for(let y=room.y;y<room.y+room.h;y++)for(let x=room.x;x<room.x+room.w;x++)cells.push(y*map.width+x);
  return cells;
}
export function scrapMultiplier(floor,rules=GAME) {
  if(!Number.isSafeInteger(floor)||floor<1)throw Error('Invalid floor');
  return 1+(floor-1)*rules.scrapGrowthPerFloor;
}
export function createFloor(seed,config={},owned=[],rules=GAME,floor=1) {
  const rewardMultiplier=scrapMultiplier(floor,rules);
  return generate(config,seed,map=>populate(map,owned,rules,floor,rewardMultiplier));
}
function populate(map,owned,rules,floor,rewardMultiplier){
  const r=rng(map.attemptSeed^0x7f4a7c15);
  map.doors=[];
  map.floor=floor;
  map.rewardMultiplier=rewardMultiplier;
  const roomByCell=new Map();
  const d=distances(map.tiles,map.width,map.height,map.start);
  const routeLength=Math.max(1,d[map.exit]);
  const boss=rules.bossFloors?.includes(floor)
    ? map.rooms.filter(q=>!['START','EXIT'].includes(q.type)).sort((a,b)=>d[b.center]-d[a.center])[0]
    : null;
  for(const room of map.rooms){
    if(!['START','EXIT'].includes(room.type)){
      const weights={...rules.roomWeights};
      if(room.entrances.length!==1)delete weights.SECRET;
      if(weights.REST)weights.REST*=0.5+Math.min(1,d[room.center]/routeLength);
      room.type=room===boss?'BOSS':weighted(r,weights);
      if(room.type==='SECRET'){
        const e=room.entrances[0];
        map.doors.push({a:e.inside,b:e.outside,open:false,discovered:false,secret:true});
      }
    }
    for(const p of roomCells(map,room))roomByCell.set(p,room);
  }
  const known=new Set(owned.map(a=>typeof a==='string'?a:a.id));
  const candidates=shuffle(Array.from(roomByCell.keys()).filter(p=>map.tiles[p]===2&&p!==map.start&&p!==map.exit&&roomByCell.get(p).type!=='START'),r);
  const objects=[];
  for(const p of candidates.slice(0,Math.round(candidates.length*rules.objectDensity))){
    const room=roomByCell.get(p),weights={...(rules.roomLoot[room?.type]??rules.weights)};
    const available=rules.artifacts.filter(a=>!known.has(a.id));
    if(!available.length)delete weights.ARTIFACT;
    const type=weighted(r,weights),obj={id:map.seed+':'+p,pos:p,type,collected:false};
    if(type==='FUEL')obj.amount=int(r,...rules.fuelAmount);
    if(type==='SCRAP')obj.amount=Math.round(int(r,...rules.scrapAmount)*rewardMultiplier);
    if(type==='ARTIFACT'){obj.artifact=available[int(r,0,available.length-1)];known.add(obj.artifact.id);}
    if(type==='MONSTER'){obj.creatures=encounterCreatures(map.attemptSeed,p,floor);obj.creature=obj.creatures[0];}
    objects.push(obj);
  }
  map.objects=objects;
  const seen=reachable(map);
  const secretCells=new Set(map.rooms.filter(r=>r.type==='SECRET').flatMap(r=>roomCells(map,r)));
  const errors=[];
  if(!seen.has(map.exit))errors.push('Exit blocked');
  for(let p=0;p<map.tiles.length;p++)if(map.tiles[p]&&!seen.has(p)&&!secretCells.has(p))errors.push('Mandatory tile blocked: '+p);
  const positions=new Set();
  for(const o of objects){if(map.tiles[o.pos]!==2||!roomByCell.has(o.pos)||positions.has(o.pos)||o.pos===map.start||o.pos===map.exit)errors.push('Invalid object: '+o.id);positions.add(o.pos);}
  for(const d of map.doors){const dx=Math.abs(d.a%map.width-d.b%map.width),dy=Math.abs(Math.floor(d.a/map.width)-Math.floor(d.b/map.width));if(dx+dy!==1||!map.tiles[d.a]||!map.tiles[d.b])errors.push('Invalid door');}
  return errors;
}
