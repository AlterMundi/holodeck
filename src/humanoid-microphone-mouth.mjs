export function bindHumanoidMicrophoneMouth(mesh){
  const targets=[];
  for(const face of mesh.getObjectsByProperty('isSkinnedMesh',true)){
    const jaw=face.morphTargetDictionary?.jawOpen;
    const weights=face.morphTargetInfluences;
    if(!Number.isInteger(jaw)||jaw<0||!weights||jaw>=weights.length)continue;
    // This authored face starts open at zero jaw weight. Its negative jaw
    // travel closes the lips and covers the teeth on the approved rig.
    const explorer=face.parent?.name==='Explorer_face'&&Number.isInteger(face.morphTargetDictionary.smile);
    targets.push({weights,jaw,explorer,stock:undefined});
  }
  if(!targets.length)return null;

  let aperture=0;
  function restore(){
    for(const target of targets){
      if(target.stock===undefined)continue;
      target.weights[target.jaw]=target.stock;
      target.stock=undefined;
    }
  }
  return {
    restore,
    reset(){restore();aperture=0;},
    // A miniature face needs a wider aperture to read. The shape stays bounded.
    apply(level,step,gain=1){
      const target=Math.min(1,.78*level*gain);
      aperture+=(target-aperture)*(1-Math.exp(-step/(target>aperture?.045:.085)));
      if(aperture<.001)aperture=0;
      for(const face of targets){
        if(!face.explorer&&!aperture)continue;
        face.stock=face.weights[face.jaw];
        face.weights[face.jaw]=face.explorer
          ?Math.min(1,face.stock-.60+1.42*(aperture/.78)**.72)
          :Math.max(face.stock,aperture);
      }
    },
  };
}
