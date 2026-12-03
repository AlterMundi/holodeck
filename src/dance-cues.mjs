// Visual timing only. Matching consumes a fresh request from each participant
// in the same authorized room. Locomotion and facing stay with the avatars.
const joinWindow=420;
export const danceLead=550;
const ranges={dance:[0,4.5],shoulders:[0,4.5],highfive:[.68,1.02],kiss:[.9,2.4]};
export const sharedGesture=id=>Object.hasOwn(ranges,id);
export const validDancePosition=position=>Array.isArray(position)&&position.length===3&&
  position.every(value=>Number.isFinite(value)&&Math.abs(value)<100000);

export function gestureCue(peers,actor,position,now,id,connection){
  const [minimum,maximum]=ranges[id];
  let selected;
  for(const cue of peers){
    if(!cue||cue.actor===actor||cue.id!==id||now-cue.at>joinWindow||cue.start-now<60||
      (id==='highfive'&&cue.partner!==undefined))continue;
    const distance=Math.hypot(...cue.position.map((value,index)=>value-position[index]));
    if(distance<minimum||distance>maximum)continue;
    if(!selected||cue.start<selected.start)selected=cue;
  }
  const result={actor,position,at:now,start:selected?.start??now+danceLead,id,connection};
  if(id==='highfive'&&selected){
    result.partner=selected.connection;
    result.side='left';
    selected.partner=connection;
    selected.side='right';
  }
  return result;
}

export const danceCue=(peers,actor,position,now)=>gestureCue(peers,actor,position,now,'dance');
