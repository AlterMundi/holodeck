// Entry to a house bound to a Home derives from that Home's own DAC decision.
// Holodeck's guest lists and owner audiences stay as surface filters: they can
// only narrow who Home already authorizes, never admit someone Home refuses.
const STALE_MS=15000, RETRY_MS=2000, LIMIT=4096, HOUSES=8;
const reference=value=>typeof value==='string'&&value.length>0&&value.length<=256&&
  !/[\u0000-\u001f\u007f]/.test(value)&&value!=='.'&&value!=='..';
const key=(actor,house)=>actor.id+'\n'+house.id;

export class HouseHomeAccess{
  constructor({resolveHome,houses,clock=Date.now,timeoutMs=4000,onRevoked}){
    this.resolveHome=resolveHome;
    this.houses=houses;
    this.clock=clock;
    this.timeoutMs=timeoutMs;
    this.onRevoked=onRevoked;
    this.decisions=new Map();
    this.pending=new Map();
  }

  bound(house){
    return Boolean(this.resolveHome&&house&&
      (!this.resolveHome.supportsOwner||this.resolveHome.supportsOwner(house.owner)));
  }

  // null: Home does not govern this house. Otherwise only Home's last answer
  // admits; an actor not yet checked is refused (fail closed).
  decision(actor,house){
    if(!this.bound(house))return null;
    return Boolean(actor?.id)&&this.decisions.get(key(actor,house))?.allowed===true;
  }

  // Ask Home for every bound house whose decision is missing or stale. A first
  // decision is awaited; a known one is renewed without delaying the request.
  async refresh({actor,cookie}){
    if(!this.resolveHome||!actor?.id)return;
    const waits=[];
    for(const house of this.houses().filter(house=>this.bound(house)).slice(0,HOUSES)){
      const id=key(actor,house),known=this.decisions.get(id);
      if(known&&this.clock()<known.until)continue;
      let check=this.pending.get(id);
      if(!check){
        check=this.check(actor,cookie,house).finally(()=>this.pending.delete(id));
        this.pending.set(id,check);
      }
      if(known)check.catch(()=>{});
      else waits.push(check);
    }
    await Promise.all(waits);
  }

  async check(actor,cookie,house){
    const id=key(actor,house),before=this.decisions.get(id);
    let allowed,until=this.clock()+STALE_MS;
    try{
      const signal=AbortSignal.timeout(this.timeoutMs);
      const home=await this.resolveHome({owner:house.owner,actor,cookie,signal});
      if(!home||home.owner!==house.owner||!reference(home.resource)||typeof home.request!=='function')allowed=false;
      else{
        // Any DAC v0 app: an authorized viewer can read the mounted resource.
        const response=await home.request('resources/'+encodeURIComponent(home.resource),{signal});
        await response.body?.cancel().catch(()=>{});
        if(response.ok)allowed=true;
        else if([401,403,404].includes(response.status))allowed=false;
        else throw Error('Home unavailable');
      }
    }catch{
      // An unavailable Home keeps its last answer briefly; it never grants a new one.
      allowed=before?.allowed===true;
      until=this.clock()+RETRY_MS;
    }
    this.decisions.delete(id);
    this.decisions.set(id,{allowed,until});
    if(this.decisions.size>LIMIT)this.decisions.delete(this.decisions.keys().next().value);
    if(before?.allowed===true&&!allowed)this.onRevoked?.(actor);
    return allowed;
  }
}
