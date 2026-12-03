// Visual timing only. The position is the participant's own reported avatar
// pose. Matching does not transfer control or trigger another actor's action.
const nearby=4.5;
const joinWindow=420;
export const danceLead=550;
export const validDancePosition=position=>Array.isArray(position)&&position.length===3&&
  position.every(value=>Number.isFinite(value)&&Math.abs(value)<100000);

export function danceCue(peers,actor,position,now){
  let start=now+danceLead;
  for(const cue of peers){
    if(!cue||cue.actor===actor||now-cue.at>joinWindow||cue.start-now<60)continue;
    if(Math.hypot(...cue.position.map((value,index)=>value-position[index]))<=nearby)
      start=Math.min(start,cue.start);
  }
  return {actor,position,at:now,start};
}
