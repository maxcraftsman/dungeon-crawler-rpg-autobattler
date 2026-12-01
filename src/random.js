export function rng(seed){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}
export function int(r,a,b){return a+Math.floor(r()*(b-a+1))}
export function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=int(r,0,i);[a[i],a[j]]=[a[j],a[i]]}return a}

export function newSeed() {
  let seed = 0;
  while (!seed) seed = globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
  return seed;
}
export function weighted(r, weights) {
  const entries = Object.entries(weights).filter(([,v]) => v > 0);
  const sum = entries.reduce((n,[,v]) => n+v,0);
  if (!sum) throw Error('Empty weight table');
  let value = r()*sum;
  for (const [k,v] of entries) { value -= v; if (value < 0) return k; }
  return entries.at(-1)[0];
}
