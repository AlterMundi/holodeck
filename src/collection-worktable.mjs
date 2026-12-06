import {indexMatterPart} from './matter-contact.mjs';
import {MatterSectionSurface} from './matter-section-surface.mjs';
import {pointingBounds} from './tabletop-point-view.mjs';
import {AnimationMixer,Box3,BufferAttribute,BufferGeometry,DoubleSide,Group,Mesh,MeshStandardMaterial,Plane,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {disposeModel} from './gallery-models.mjs';

const key=edition=>edition.resource+':'+edition.version+':'+edition.gallerySha256;
const selectionKey=(entry,pinned)=>entry?.resource?
  (pinned?entry.resource+':'+entry.version:entry.resource):'';
const same=(a,b)=>a&&b&&key(a)===key(b);
const reviewPrefix=edition=>'/works/'+edition.resource+'/'+edition.version+'/';

function loadReview(base,edition,scene,signal){
  return new Promise((resolve,reject)=>{
    signal.throwIfAborted();
    const worker=new Worker(new URL('client/collection-review-worker.js',base),{type:'module'});
    const finish=(callback,value)=>{
      signal.removeEventListener('abort',abort);
      worker.terminate();
      callback(value);
    };
    const abort=()=>finish(reject,signal.reason);
    signal.addEventListener('abort',abort,{once:true});
    worker.onmessage=({data})=>data.review?finish(resolve,data.review):finish(reject,Error('Review unavailable'));
    worker.onerror=()=>finish(reject,Error('Review reader unavailable'));
    worker.postMessage({edition,scene});
  });
}
const hexDigest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
  byte=>byte.toString(16).padStart(2,'0')).join('');

// Fetch and parse the scene's complete glTF presentation from the same edition.
export async function loadSceneModel(edition,model,{request=fetch,signal,loader}={}){
  const response=await request(reviewPrefix(edition)+model.file,{cache:'no-store',credentials:'same-origin',redirect:'error',signal});
  if(!response.ok||response.headers.get('X-Home-Version')!==edition.version){
    await response.body?.cancel();throw Error('Scene model unavailable');
  }
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength!==model.bytes||await hexDigest(bytes)!==model.sha256)throw Error('Scene model changed');
  return (loader??new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)).parseAsync(bytes,'');
}

// Mount the complete presentation in the parts' frame (glTF Y up, metres, the
// same axes the review transform produces) and turn the parts into invisible
// pick and cut proxies. The selected part keeps a faint highlight.
export function presentModel(model,gltf,clip){
  const {scene,animations=[]}=gltf;
  scene.name='collection-worktable-presentation';
  scene.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;node.frustumCulled=false;}});
  model.group.children[0].add(scene);
  for(const mesh of model.parts.values()){
    mesh.material.transparent=true;mesh.material.opacity=0;mesh.material.depthWrite=false;
    mesh.castShadow=false;mesh.userData.matterProxy=true;
  }
  const chosen=animations.find(item=>item.name===clip)??animations[0];
  model.animations=animations;model.clips=animations.map(item=>item.name);
  if(chosen){
    model.mixer=new AnimationMixer(scene);
    model.mixer.clipAction(chosen).play();
    model.clip=scene.userData.clip=chosen.name;
  }
  model.presentation=scene;
  return model;
}

export function makeModel(review,anchor){
  const group=new Group(),inside=new Group(),bounds=new Box3(),parts=new Map();
  group.add(inside);
  try{
    for(const part of review.parts){
      const geometry=new BufferGeometry();
      geometry.setAttribute('position',new BufferAttribute(part.positions,3));
      geometry.setIndex(new BufferAttribute(part.indices,1));
      if(part.normals)geometry.setAttribute('normal',new BufferAttribute(part.normals,3));
      else geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      indexMatterPart(geometry,part.contactIndex);
      const mesh=new Mesh(geometry,new MeshStandardMaterial({color:part.color,roughness:.54,metalness:.12,clipShadows:true}));
      mesh.name=part.id;mesh.castShadow=true;mesh.receiveShadow=true;
      mesh.userData.matterClosed=part.closed;
      mesh.userData.matterColour=mesh.material.color.clone();
      inside.add(mesh);parts.set(part.id,mesh);
      bounds.union(geometry.boundingBox);
    }
    const size=bounds.getSize(new Vector3()),center=bounds.getCenter(new Vector3());
    const scale=Math.min(1.22/Math.hypot(size.x,size.z),.93/size.y);
    if(!Number.isFinite(scale)||scale<=0)throw Error('Empty worktable model');
    inside.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
    inside.scale.setScalar(scale);
    group.position.set(anchor.x,anchor.y+.022,anchor.z);
    group.name='collection-worktable-model';
    return {group,parts,height:size.y*scale};
  }catch(error){disposeModel(group);throw error;}
}

export function worktableDisplayBounds(model,target){
  target.makeEmpty();
  if(!model?.group.visible)return target;
  model.group.updateWorldMatrix(true,true);
  const bounds=new Box3();
  const include=mesh=>{
    // A glTF scene can include authored invisible pieces and use several
    // materials per mesh. The CAD proxies belong to picking, not the view.
    if(!mesh.isMesh||![mesh.material].flat().some(material=>material?.visible&&
      (!material.transparent||material.opacity>0)))return;
    const owner=mesh.boundingBox===undefined?mesh.geometry:mesh;
    if(!owner.boundingBox)owner.computeBoundingBox();
    if(!owner.boundingBox||owner.boundingBox.isEmpty())return;
    bounds.copy(owner.boundingBox).applyMatrix4(mesh.matrixWorld);
    // CAD sections use one horizontal world plane. The glTF presentation is
    // drawn in full even if its selection proxies are cut.
    if(!model.presentation)bounds.max.y=Math.min(bounds.max.y,model.cutHeight??Infinity);
    if(!bounds.isEmpty())target.union(bounds);
  };
  if(model.presentation)model.presentation.traverseVisible(include);
  else for(const mesh of model.parts.values())if(mesh.visible)include(mesh);
  return target;
}

function options(select,rows){
  const prior=select.value;
  select.replaceChildren(...rows.map(({id,title})=>{
    const option=select.ownerDocument.createElement('option');
    option.value=id;option.textContent=title;
    return option;
  }));
  if(rows.some(row=>row.id===prior))select.value=prior;
}

export class CollectionWorktable{
  constructor({base,scene,panel,webgl,onSharedChange,onReference,onPoint}){
    Object.assign(this,{base,scene,panel,webgl,onSharedChange,onReference,onPoint,yaw:0,editions:[],hidden:new Set()});
    this.sectionSurface=new MatterSectionSurface();
    this.details=panel.querySelector('details');
    this.project=panel.querySelector('[data-project]');
    this.sceneChoice=panel.querySelector('[data-scenes]');
    this.part=panel.querySelector('[data-parts]');
    this.clipChoice=panel.querySelector('[data-clips]');
    this.point=panel.querySelector('[data-point]');
    this.frame=panel.querySelector('[data-frame]');
    this.discuss=panel.querySelector('[data-discuss]');
    this.discuss.onclick=()=>this.discussSelection();
    this.status=panel.querySelector('[role=status]:not([data-shared-status])');
    this.sharedStatus=panel.querySelector('[data-shared-status]');
    this.share=panel.querySelector('[data-share]');
    this.follow=panel.querySelector('[data-follow]');
    this.clearTable=panel.querySelector('[data-clear-table]');
    this.share.onclick=()=>this.publish(this.editions.find(edition=>edition.selection===this.selection));
    this.clearTable.onclick=()=>this.publish(null);
    this.follow.onclick=()=>this.followTable();
    this.section=panel.querySelector('[data-section]');
    this.visibility=panel.querySelector('[data-visibility]');
    this.controls=panel.querySelector('fieldset');
    this.project.onchange=()=>this.chooseLocal(this.project.value);
    this.sceneChoice.onchange=()=>this.chooseScene(this.sceneChoice.value);
    this.part.onchange=()=>this.projectModel();
    if(this.clipChoice)this.clipChoice.onchange=()=>this.chooseClip(this.clipChoice.value);
    if(this.point)this.point.onclick=()=>this.pointSelection();
    this.section.oninput=()=>this.projectModel();
    this.visibility.onclick=()=>this.toggleVisibility();
    for(const button of panel.querySelectorAll('[data-turn]'))
      button.onclick=()=>this.turn(Number(button.dataset.turn));
  }

  get reviewCameraTarget(){
    const anchor=this.anchor;
    return anchor?new Vector3(anchor.x,anchor.y+.4,anchor.z):null;
  }

  referenceFor(part){
    const {review,shown}=this;
    return review&&shown?{resource:shown.resource,version:shown.version,scene:review.id,
      sceneVersion:review.version,part}:null;
  }

  selectedPartReference(){
    const id=this.part.value;
    if(!this.available||!id||!this.model?.parts.get(id)?.visible)return null;
    return this.referenceFor(id);
  }

  discussSelection(){
    const part=this.review?.parts.find(item=>item.id===this.part.value);
    const reference=this.referenceFor(part?.id??null);
    if(!this.discuss.hidden&&reference)this.onReference?.(reference,part?.label??this.review.title);
  }

  pointingTarget(reference,revision){
    if(!reference||this.local||!this.available||this.shared?.revision!==revision||
       reference.resource!==this.shared.resource||
       (this.shared.version&&reference.version!==this.shared.version))return null;
    const current=this.referenceFor(reference.part);
    if(!current||Object.keys(current).some(key=>current[key]!==reference[key]))return null;
    return this.model?.parts.get(reference.part)??null;
  }

  canPoint(reference,revision){
    return !!pointingBounds(this.pointingTarget(reference,revision),this.pointBounds??=new Box3());
  }

  pointSelection(){
    const reference=this.referenceFor(this.part.value);
    const revision=this.shared?.revision;
    if(!this.pointingPending&&this.canPoint(reference,revision))this.onPoint?.(reference,revision);
  }

  followTable(){this.local=false;this.followShared();}

  chooseScene(id){
    if(!this.review?.choices.some(choice=>choice.id===id))return;
    this.requestedScene=id;
    this.load(id);
  }

  chooseClip(name){
    const model=this.model,clip=model?.animations?.find(item=>item.name===name);
    if(!clip||!model.mixer||model.clip===name)return;
    model.mixer.stopAllAction();model.mixer.clipAction(clip).play();model.clip=model.presentation.userData.clip=name;
    if(this.clipChoice)this.clipChoice.value=name;
  }

  choosePart(id){
    if(id!==''&&!this.model?.parts.has(id))return;
    this.part.value=id;
    this.projectModel();
  }

  setSection(fraction){
    if(!Number.isFinite(fraction)||fraction<0||fraction>100)return;
    this.section.value=String(Math.round(fraction));
    this.projectModel();
  }

  turn(direction){
    if(direction!==-1&&direction!==1)return;
    this.yaw+=direction*Math.PI/8;
    this.projectModel();
  }

  toggleVisibility(){
    const id=this.part.value;
    if(!id)return;
    if(this.hidden.has(id))this.hidden.delete(id);else this.hidden.add(id);
    this.projectModel();
  }

  hudState(){
    const choices=select=>Array.from(select.options,option=>({id:option.value,label:option.textContent}));
    const collectionStatus=this.catalogUnavailable?'La colección no está disponible. Volviendo a intentar…':
      'No hay proyectos disponibles para esta mesa.';
    const status=this.editions.length
      ?this.sharedStatus.textContent||this.status.textContent||
        (this.shareRequest?'Actualizando mesa…':this.local?'Inspección local':'Siguiendo la mesa')
      :collectionStatus;
    const reference=this.referenceFor(this.part.value);
    return {
      pointDisabled:this.pointingPending===true||!this.canPoint(reference,this.shared?.revision),
      projects:choices(this.project),project:this.project.value,scenes:choices(this.sceneChoice),scene:this.review?.id??'',
      parts:choices(this.part),part:this.part.value,section:Number(this.section.value),
      animated:(this.model?.clips?.length??0)>1,clips:(this.model?.clips??[]).map(id=>({id,label:id})),clip:this.model?.clip??'',
      ready:!!this.model,hasPart:!!this.part.value,visibility:this.visibility.textContent,
      canShare:!this.share.hidden,canClear:!this.clearTable.hidden,canFollow:!this.follow.hidden,
      canDiscuss:!!this.model&&!this.discuss.hidden,
      busy:!!this.shareRequest,status,revision:this.shared?.revision??null,
    };
  }

  publishSelection(revision,selection){
    if(this.shared?.revision!==revision||selection!==null&&this.selection!==selection){
      this.sharedStatus.textContent='La mesa cambió. Revisá la selección y volvé a intentar.';
      return;
    }
    if(selection===null&&!this.clearTable.hidden)return this.publish(null);
    if(selection!==null&&!this.share.hidden)return this.publish(this.editions.find(edition=>edition.selection===selection));
  }

  update(player,anchor,canDiscuss){
    const now=performance.now();
    this.sectionSurface.update(this.model,now);
    if(this.model?.mixer)this.model.mixer.update(Math.min(.1,(now-(this.lastFrame??now))/1000));
    this.lastFrame=now;
    this.anchor=anchor;
    this.discuss.hidden=!canDiscuss;
    const near=!!(player&&anchor&&Math.hypot(player.x-anchor.x,player.z-anchor.z)<2.05);
    // The room fixture can explain a temporary failure while its protected contents are cleared.
    this.available=near&&!!(this.editions.length||this.selection||this.shared||this.catalogUnavailable);
    this.syncPanel();
  }

  presentFallback(visible){
    this.fallback=visible;
    this.syncPanel();
  }

  syncPanel(){
    const hidden=!this.available||this.panel.hasAttribute('data-spatial')&&!this.fallback;
    if(this.panel.hidden!==hidden)this.panel.hidden=hidden;
    if(hidden||!this.fallback)return;
    const model=this.model;
    if(this.frame)this.frame.disabled=!model;
    if(this.point)this.point.disabled=this.pointingPending===true||
      !this.canPoint(this.referenceFor(this.part.value),this.shared?.revision);
    if(this.clipChoice){
      this.clipChoice.closest('label').hidden=(model?.clips?.length??0)<2;
      if(this.clipOptions!==model?.clips){
        this.clipOptions=model?.clips;
        options(this.clipChoice,(model?.clips??[]).map(id=>({id,title:id})));
      }
      if(model?.clip&&this.clipChoice.value!==model.clip)this.clipChoice.value=model.clip;
    }
  }

  sync(projects,shared,catalogUnavailable=false){
    this.catalogUnavailable=catalogUnavailable===true;
    const editions=(projects??[]).flatMap(project=>project.editions.map(edition=>({
      ...edition,pinned:project.restored===true,selection:selectionKey(edition,project.restored===true),
    })));
    const signature=JSON.stringify(editions.map(edition=>[edition.selection,edition.title]));
    if(signature!==this.signature){
      this.signature=signature;
      options(this.project,[{id:'',title:'Elegí un proyecto'},...editions.map(edition=>({id:edition.selection,title:edition.title}))]);
    }
    this.editions=editions;
    this.shared=shared;
    this.followShared();
    if(!this.selection)return;
    const desired=editions.find(edition=>edition.selection===this.selection);
    if(!desired){this.closeModel();this.updateSharing();return;}
    if(this.shown&&!same(this.shown,desired))this.verifyShown();
    if(!same(this.flight?.edition,desired)&&(!same(this.shown,desired)||!this.model))
      this.load(this.requestedScene);
  }

  followShared(){
    const shared=selectionKey(this.shared,!!this.shared?.version);
    if(!this.local&&shared!==(this.selection??''))this.choose(shared);
    this.updateSharing();
  }

  updateSharing(){
    this.share.hidden=!(this.shared?.canShare&&this.selection&&this.selection!==selectionKey(this.shared,!!this.shared.version));
    this.clearTable.hidden=!(this.shared?.canShare&&this.shared.resource);
    this.follow.hidden=!(this.shared&&this.local);
    this.share.disabled=this.clearTable.disabled=!!this.shareRequest;
  }

  async publish(edition){
    if(this.shareRequest||!this.shared?.canShare||edition===undefined)return;
    const controller=new AbortController();
    this.shareRequest=controller;
    this.updateSharing();
    this.sharedStatus.textContent='';
    try{
      const response=await fetch(new URL('api/space/collection',this.base),{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({resource:edition?.resource??null,revision:this.shared.revision,
          ...(edition?.pinned?{version:edition.version}:{})}),
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(6500)]),
      });
      if(controller.signal.aborted)return;
      if(response.ok)this.local=false;
      else this.sharedStatus.textContent=response.status===409?'La mesa cambió. Revisá la selección y volvé a intentar.':'No pude actualizar la mesa.';
    }catch{
      if(!controller.signal.aborted)this.sharedStatus.textContent='No pude confirmar el cambio en la mesa.';
    }finally{
      if(this.shareRequest===controller){
        this.shareRequest=null;
        this.updateSharing();
        this.onSharedChange();
      }
    }
  }

  chooseLocal(selection){
    if(selection&&!this.editions.some(edition=>edition.selection===selection))return false;
    this.local=true;
    if(selection!==this.selection)this.choose(selection);
    this.updateSharing();
    return true;
  }

  fromShelf(edition,pinned){
    return this.chooseLocal(selectionKey(edition,pinned));
  }

  partTargets(targets){
    if(!this.available||!this.model)return;
    for(const [id,mesh] of this.model.parts)if(mesh.visible)
      targets.set(mesh,{kind:'worktable-part',id,mesh});
  }

  selectPart({id,mesh}){
    if(!this.available||!mesh.visible||this.model?.parts.get(id)!==mesh)return;
    this.details.open=true;
    this.part.value=id;
    this.projectModel();
    return true;
  }

  choose(selection){
    this.closeModel();
    if(!selection)return;
    this.selection=selection;this.project.value=selection;
    this.load();
  }

  async verifyShown(){
    if(this.lease)return;
    const shown=this.shown,controller=new AbortController();
    this.lease=controller;
    let allowed=false;
    try{
      const response=await fetch(reviewPrefix(shown)+'review-live.json',{cache:'no-store',redirect:'error',
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(4500)])});
      allowed=response.ok&&response.headers.get('X-Home-Version')===shown.version;
      await response.body?.cancel();
    }catch{}
    if(this.lease===controller)this.lease=null;
    if(!controller.signal.aborted&&this.shown===shown&&!allowed)this.removeModel();
  }

  async load(sceneId){
    const edition=this.editions.find(item=>item.selection===this.selection);
    if(!edition||!this.anchor)return;
    this.flight?.controller.abort();
    const controller=new AbortController(),flight={controller,edition};
    this.flight=flight;
    this.status.textContent='Cargando modelo…';
    try{
      const review=await loadReview(this.base,edition,sceneId,
        AbortSignal.any([controller.signal,AbortSignal.timeout(26000)]));
      if(this.flight!==flight||controller.signal.aborted)return;
      const replacement=makeModel(review,this.anchor);
      if(review.model){
        try{
          presentModel(replacement,await loadSceneModel(edition,review.model,
            {signal:AbortSignal.any([controller.signal,AbortSignal.timeout(26000)]),loader:this.loader}),review.model.clip);
        }catch(error){
          if(controller.signal.aborted){disposeModel(replacement.group);throw error;}
          // The part view remains a faithful fallback when the full model is unavailable.
        }
        if(this.flight!==flight||controller.signal.aborted){disposeModel(replacement.group);return;}
      }
      const priorPart=this.part.value;
      this.removeModel();
      this.model=replacement;this.review=review;this.shown=edition;
      this.scene.add(replacement.group);
      if(!review.choices.some(choice=>choice.id===this.requestedScene))this.requestedScene=null;
      options(this.sceneChoice,review.choices);this.sceneChoice.value=review.id;
      options(this.part,[{id:'',title:'Todas las piezas'},...review.parts.map(({id,label})=>({id,title:label}))]);
      if(replacement.parts.has(priorPart))this.part.value=priorPart;
      this.hidden=new Set([...this.hidden].filter(id=>replacement.parts.has(id)));
      this.status.textContent='';
      this.controls.disabled=false;
      this.projectModel();
    }catch{
      if(this.flight===flight&&!controller.signal.aborted){
        this.status.textContent=this.model?'La edición nueva no cargó. Seguís viendo la anterior.':'No pude cargar el modelo.';
        if(this.review)this.sceneChoice.value=this.review.id;
      }
    }finally{if(this.flight===flight)this.flight=null;}
  }

  projectModel(){
    if(!this.model)return;
    const {group,parts,height}=this.model;
    this.model.shadowRevision=(this.model.shadowRevision??0)+1;
    const fraction=Number(this.section.value)/100;
    const clipping=fraction<1;
    const cutHeight=clipping?group.position.y+height*fraction:null;
    let frameChanged=group.rotation.y!==this.yaw||this.model.cutHeight!==cutHeight;
    group.rotation.y=this.yaw;
    this.model.cutHeight=cutHeight;
    this.webgl.localClippingEnabled=clipping;
    const plane=clipping?[new Plane(new Vector3(0,-1,0),cutHeight)]:null;
    if(this.model.presentation){
      // Hiding a part of a skinned model is not meaningful; keep the whole figure
      // and show the selection as a translucent highlight over its proxy.
      this.model.presentation.visible=true;
    }
    for(const [id,mesh] of parts){
      const visible=!this.hidden.has(id);
      frameChanged||=mesh.visible!==visible;
      mesh.visible=visible;
      const selected=id===this.part.value;
      if(mesh.userData.matterProxy)mesh.material.opacity=selected?.35:0;
      mesh.material.color.copy(mesh.userData.matterColour).multiplyScalar(selected?1.22:1);
      mesh.material.clippingPlanes=plane;
      // The inspection cut opens the mesh. It still casts from the remaining faces.
      mesh.material.shadowSide=clipping?DoubleSide:null;
    }
    if(frameChanged){
      this.model.frameRevision=(this.model.frameRevision??0)+1;
      this.sectionSurface.invalidate();
    }
    this.discuss.textContent=this.part.value?'Conversar sobre esta pieza':'Conversar sobre este modelo';
    this.visibility.disabled=!this.part.value;
    this.visibility.textContent=this.hidden.has(this.part.value)?'Mostrar pieza':'Ocultar pieza';
  }

  removeModel(){
    this.sectionSurface.clear();
    this.model?.mixer?.stopAllAction();
    if(this.model)disposeModel(this.model.group);
    this.model=null;this.shown=null;this.review=null;
    this.controls.disabled=true;this.webgl.localClippingEnabled=false;
  }

  closeModel(){
    this.flight?.controller.abort();this.flight=null;
    this.lease?.abort();this.lease=null;
    this.removeModel();
    this.selection='';this.requestedScene=null;this.project.value='';
    this.yaw=0;this.hidden.clear();this.section.value='100';
    this.sceneChoice.replaceChildren();this.part.replaceChildren();
    this.status.textContent='';
  }

  clear(catalogUnavailable=false){
    this.shareRequest?.abort();this.shareRequest=null;this.local=false;
    this.sharedStatus.textContent='';
    this.closeModel();this.sync([],undefined,catalogUnavailable);this.panel.hidden=true;this.available=false;this.anchor=null;
    this.details.open=!matchMedia('(max-width: 600px)').matches;
  }
}
