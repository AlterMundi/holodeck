import {FrontSide,Matrix4,ShaderMaterial} from 'three';

// Display treatments for the two authored optical materials.
// The MML model cache shares source materials between scene instances.
const opticalMaterials=new Set(['Clear archive glazing','Clear laminate, service windows']);

export function useLightweightMatterGlazing(group){
  const alternatives=new Map();
  const originals=new Map();
  const replace=material=>{
    if(!opticalMaterials.has(material?.name)||!(material.transmission>0))return material;
    if(!alternatives.has(material)){
      const glaze=material.clone();
      glaze.transmission=0;
      glaze.transparent=true;
      glaze.opacity=.24;
      glaze.depthWrite=false;
      glaze.forceSinglePass=true;
      alternatives.set(material,glaze);
    }
    return alternatives.get(material);
  };
  group.traverse(object=>{
    if(!object.isMesh)return;
    const original=object.material;
    const candidate=Array.isArray(original)?original.map(replace):replace(original);
    if(Array.isArray(original)?candidate.some((material,index)=>material!==original[index]):candidate!==original){
      originals.set(object,original);
      object.material=candidate;
    }
  });
  return ()=>{
    for(const [object,original] of originals)object.material=original;
    for(const material of alternatives.values())material.dispose();
  };
}

function orbitalPane(name,roomFromWorld){
  const service=name==='Clear laminate, service windows';
  return new ShaderMaterial({
    name,side:FrontSide,transparent:true,depthWrite:false,premultipliedAlpha:true,
    uniforms:{servicePane:{value:service},roomFromWorld:{value:roomFromWorld}},
    vertexShader:`
      #include <common>
      #include <batching_pars_vertex>
      uniform mat4 roomFromWorld;
      varying vec3 paneEye;
      varying vec3 panePosition;
      varying vec3 paneNormal;
      void main(){
        #include <batching_vertex>
        #include <begin_vertex>
        #include <project_vertex>
        mat4 paneTransform=roomFromWorld*modelMatrix;
        #ifdef USE_INSTANCING
          paneTransform=paneTransform*instanceMatrix;
        #endif
        #ifdef USE_BATCHING
          paneTransform=paneTransform*batchingMatrix;
        #endif
        paneEye=(roomFromWorld*vec4(cameraPosition,1.0)).xyz;
        panePosition=(paneTransform * vec4(transformed,1.0)).xyz;
        paneNormal=normalize(transpose(inverse(mat3(paneTransform))) * normal);
      }
    `,
    fragmentShader:`
      varying vec3 paneEye;
      varying vec3 panePosition;
      varying vec3 paneNormal;
      uniform bool servicePane;

      float reflectedPanel(vec3 ray, vec3 center, vec3 right, vec3 up, vec2 halfSize, float slope){
        vec3 planeNormal=cross(right,up);
        float angle=dot(ray,planeNormal);
        float safeCos=max(abs(angle),0.025);
        float distance=dot(center-panePosition,planeNormal)/(angle<0.0?-safeCos:safeCos);
        vec3 hit=panePosition+ray*distance-center;
        vec2 offset=vec2(dot(hit,right),dot(hit,up));

        // Project the reflection cone and the pixel footprint onto the luminous panel.
        // The difference of two cumulative filters keeps a narrow panel from gaining
        // energy as the reflection becomes wider.
        vec2 along=vec2(dot(ray,right),dot(ray,up))/safeCos;
        vec2 cone=max(distance,0.0)*slope*sqrt(1.0+along*along);
        vec2 pixel=0.5*(abs(dFdx(offset))+abs(dFdy(offset)));
        vec2 footprint=sqrt(cone*cone+pixel*pixel+0.0004);
        vec2 lower=smoothstep(-footprint,footprint,offset+halfSize);
        vec2 upper=smoothstep(-footprint,footprint,offset-halfSize);
        vec2 coverage=lower-upper;
        float visible=smoothstep(0.025,0.065,abs(angle)) *
          smoothstep(0.02,0.1,distance) * (1.0-smoothstep(14.0,16.0,distance));
        return coverage.x*coverage.y*visible;
      }

      void main(){
        vec3 view=normalize(paneEye-panePosition);
        vec3 normal=normalize(paneNormal);
        vec3 ray=reflect(-view,normal);
        float rim=1.0-clamp(dot(view,normal),0.0,1.0);
        float rim2=rim*rim;
        float f0=servicePane?0.033:0.030;
        float fresnel=f0+(1.0-f0)*rim2*rim2*rim;
        // Match the roughness of the Blender reference, which uses the full
        // dielectric material instead of the runtime GLB's thin-pane approximation.
        float roughness=servicePane?0.125:0.14;
        float slope=1.7*roughness*roughness;
        float pendant=reflectedPanel(ray,vec3(0.0,2.353,-0.43),vec3(1.0,0.0,0.0),
          vec3(0.0,0.0,-1.0),vec2(1.19,0.10),slope);
        float localPanel;
        if(servicePane){
          localPanel=reflectedPanel(ray,vec3(-0.63,3.26,5.24),vec3(0.9955,0.0,0.0951),
            vec3(0.0391,0.9115,-0.4094),vec2(2.05,1.40),slope);
        }else{
          localPanel=reflectedPanel(ray,vec3(3.35,2.225,-3.69),vec3(-1.0,0.0,0.0),
            vec3(0.0,0.0992,0.9951),vec2(1.17,0.11),slope);
        }
        float tintAmount=servicePane?0.068:0.038;
        vec3 tint=servicePane?vec3(0.032,0.092,0.16):vec3(0.09,0.19,0.26);
        // The inexpensive optic represents two fixtures and the room's low
        // reflected fill. Limit the lost transmission at grazing angles because
        // this approximation does not reflect the entire scene.
        float reflectedShare=fresnel/(1.0+0.85*fresnel);
        float opacity=tintAmount+(1.0-tintAmount)*reflectedShare;
        vec3 light=vec3(0.11,0.15,0.19)+pendant*vec3(3.1,3.2,3.35) +
          localPanel*vec3(1.32,1.75,2.45);
        vec3 reflection=light/(1.0+light);
        vec3 radiance=tint*tintAmount+reflectedShare*reflection;
        gl_FragColor=vec4(radiance/opacity,opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <premultiplied_alpha_fragment>
      }
    `,
  });
}

// This overlays the live geometry behind each pane. No transmission
// render target or duplicated copy of the displays is needed.
export function bindOrbitalMatterGlazing(group){
  const panes=new Map(),materials=new Map();
  // Fixtures are specified in meters in the installed workshop's coordinate system.
  group.updateWorldMatrix(true,false);
  const roomFromWorld=new Matrix4().copy(group.matrixWorld).invert();
  group.traverse(object=>{
    if(!object.isMesh)return;
    const original=object.material;
    const replace=material=>{
      if(!opticalMaterials.has(material?.name))return material;
      if(!materials.has(material.name))materials.set(material.name,orbitalPane(material.name,roomFromWorld));
      return materials.get(material.name);
    };
    const candidate=Array.isArray(original)?original.map(replace):replace(original);
    const changed=Array.isArray(original)?candidate.some((material,i)=>material!==original[i]):candidate!==original;
    if(changed)panes.set(object,{original,candidate});
  });
  return {
    apply(enabled){
      for(const [mesh,{original,candidate}] of panes)mesh.material=enabled?candidate:original;
    },
    dispose(){
      for(const [mesh,{original}] of panes)mesh.material=original;
      for(const material of materials.values())material.dispose();
    },
  };
}
