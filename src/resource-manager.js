export function collect(exp) {
  for(const o of exp.map.objects){
    if(o.pos!==exp.position||o.collected||o.type==='MONSTER')continue;
    o.collected=true;
    if(o.type==='FUEL'){
      exp.fuelFound+=o.amount;
      exp.fuel=Math.min(exp.fuelCapacity,exp.fuel+o.amount);
    }else if(o.type==='SCRAP')exp.scrap+=o.amount;
    else if(o.type==='ARTIFACT'&&!exp.artifacts.some(a=>a.id===o.artifact.id))exp.artifacts.push(o.artifact);
  }
}
