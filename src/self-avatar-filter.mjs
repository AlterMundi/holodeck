// A browser renders its own actor through its local connection. Another tab's
// connection for the same actor is still live, but is not a second body here.
export function createSelfAvatarFilter(getProfile){
  let suppressed=new Set();
  return state=>{
    const local=state.localCharacterId;
    const self=local==null?null:getProfile(local)?.userId;
    const next=new Set();
    if(self)for(const id of state.characters.keys()){
      if(id!==local&&getProfile(id)?.userId===self)next.add(id);
    }
    const previous=suppressed;
    suppressed=next;
    if(!next.size)return state;
    const characters=new Map(state.characters);
    const removed=new Set(state.removedConnectionIds);
    for(const id of next){
      characters.delete(id);
      if(!previous.has(id))removed.add(id);
    }
    return {...state,characters,removedConnectionIds:[...removed]};
  };
}
