const KEY = "cubita-life-offline-save-v1";

export const defaultState = () => ({
  player: { name: "Alex", x: 0, y: 0, money: 250, energy: 85, level: 1, experience: 0, home: "Habitación alquilada" },
  inventory: [{name:"Pan",amount:2},{name:"Agua",amount:1}],
  day: 1, hour: 8, zone: 0, completed: [], lastSaved: Date.now()
});

export function loadState(){
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return {...defaultState(), ...parsed, player:{...defaultState().player,...parsed.player}};
  } catch { return defaultState(); }
}
export function saveState(state){
  state.lastSaved = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}
export function resetState(){ localStorage.removeItem(KEY); return defaultState(); }
