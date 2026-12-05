// Lets the visitor keep the world's saved artwork on this device. The asset
// worker stores it; a persistent grant asks the browser not to clear it when
// space runs low. Asking is always the visitor's choice from Ajustes.
const MB=1024*1024;
export const STORAGE_NUDGE_KEY='holodeck.storage-nudge.v1';

export function describeUsage(bytes){
  if(!Number.isFinite(bytes)||bytes<=0)return '';
  const value=bytes<10*MB?(bytes/MB).toFixed(1):String(Math.round(bytes/MB));
  return 'El mundo ocupa '+value.replace('.',',')+' MB en este dispositivo.';
}

export function bindWorldStorage({document,navigator}){
  const button=document.getElementById('world-storage');
  const status=document.getElementById('world-storage-status');
  const storage=navigator?.storage;
  const state={persisted:false,supported:Boolean(storage?.persist&&storage?.persisted)};
  if(!button||!status)return {state,refresh:async()=>state,offer:()=>false};
  button.hidden=!state.supported;
  let note='';
  async function refresh(){
    try{
      if(state.supported)state.persisted=await storage.persisted();
      const usage=storage?.estimate?(await storage.estimate()).usage:0;
      status.textContent=[describeUsage(usage),note].filter(Boolean).join(' ');
    }catch{status.textContent=note;}
    button.textContent=state.persisted?'Guardado en este dispositivo':'Guardar el mundo en este dispositivo';
    button.setAttribute('aria-pressed',String(state.persisted));
    button.disabled=state.persisted;
    return state;
  }
  button.addEventListener('click',async()=>{
    if(!state.supported||state.persisted)return;
    try{
      const granted=await storage.persist();
      note=granted?'Las próximas visitas abren desde aquí.':
        'Este navegador decide cuándo liberar espacio; mientras haya lugar, el mundo queda guardado.';
    }catch{note='No pude guardarlo ahora. Podés volver a intentarlo.';}
    await refresh();
  });
  void refresh();
  // A single suggestion after the visitor's first action, never repeated.
  function offer(local){
    if(!state.supported||state.persisted)return false;
    try{
      if(local?.getItem(STORAGE_NUDGE_KEY))return false;
      local?.setItem(STORAGE_NUDGE_KEY,'1');
    }catch{return false;}
    return true;
  }
  return {state,refresh,offer};
}
