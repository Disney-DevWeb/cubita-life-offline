const KEY = "cubita-life-offline-save-v1";

export const defaultState = () => ({
  player: { name: "Alex", x: 0, y: 0, facing: "down", money: 250, energy: 85, level: 1, experience: 0, home: "Habitación alquilada" },
  inventory: [{name:"Pan",amount:2},{name:"Agua",amount:1}],
  day: 1, hour: 8, zone: 0, completed: [], lastSaved: Date.now()
});

export function loadState(){
  try {
    const base=defaultState();
    const raw=localStorage.getItem(KEY);
    if(!raw)return base;
    const parsed=JSON.parse(raw);
    const merged={...base,...parsed,player:{...base.player,...(parsed.player||{})}};
    merged.zone=Math.max(0,Math.min(2,Number(merged.zone)||0));
    merged.player.x=Math.max(-7,Math.min(7,Number(merged.player.x)||0));
    merged.player.y=Math.max(-7,Math.min(7,Number(merged.player.y)||0));
    merged.player.energy=Math.max(0,Math.min(100,Number(merged.player.energy)||0));
    if(!["up","down","left","right"].includes(merged.player.facing))merged.player.facing="down";
    if(!Array.isArray(merged.inventory))merged.inventory=[];
    if(!Array.isArray(merged.completed))merged.completed=[];
    return merged;
  } catch { return defaultState(); }
}
export function saveState(state){
  state.lastSaved=Date.now();
  try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch{return false;}
}
export function resetState(){localStorage.removeItem(KEY);return defaultState();}
