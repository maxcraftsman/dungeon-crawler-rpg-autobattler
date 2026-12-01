export function collect(exp) {
  for(const o of exp.map.objects){
    if(o.pos!==exp.position||o.collected||o.type==='MONSTER')continue;
    o.collected=true;
    if(o.type==='FUEL'){
      exp.fuelFound+=o.amount;
      // Fuel capacity is the starting reserve, not a pickup limit.
      exp.fuel+=o.amount;
    }else if(o.type==='SCRAP')exp.scrap+=o.amount;
    else if(o.type==='ARTIFACT'&&!exp.artifacts.some(a=>a.id===o.artifact.id))exp.artifacts.push(o.artifact);
  }
}
