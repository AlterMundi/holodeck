// Which way the explorer's body faces. While it moves it turns toward the view, so
// a sideways input sidesteps and a backward input backs away instead of
// turning around; the animation then resolves the gait from the actual
// displacement. Standing still, it keeps its last heading so orbiting the
// camera around a resting body does not spin it.
export function presentedYaw({moving=false,flying=false,aiming=false,cameraYaw,travelYaw,restingYaw,turnStep}={}){
  if(flying||aiming||moving){
    const target=Number.isFinite(cameraYaw)?cameraYaw:travelYaw;
    if(!Number.isFinite(turnStep)||!Number.isFinite(restingYaw))return target;
    const delta=Math.atan2(Math.sin(target-restingYaw),Math.cos(target-restingYaw));
    // A long frame should never spend an entire turn budget at once.
    const maxTurn=10*Math.max(0,Math.min(turnStep,.05));
    return restingYaw+Math.max(-maxTurn,Math.min(maxTurn,delta));
  }
  return Number.isFinite(restingYaw)?restingYaw:travelYaw;
}
