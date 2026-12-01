export const DEPLETED='expedition_fuel_depleted';
export function consumeStep(exp){if(exp.fuel<=0)return false;exp.fuel--;return true;}
export function checkFuel(exp,emit){if(exp.fuel<=0)emit(DEPLETED);}
