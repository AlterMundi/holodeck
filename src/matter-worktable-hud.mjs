import {ActionWheel,isActionWheelSurface} from './action-wheel.mjs';
import {DiagnosticsHud,diagnosticsId,diagnosticsWidth} from './diagnostics-hud.mjs';
import {PendingBookHud,pendingToolId,pendingBookId,pendingBookWidth} from './pending-book-hud.mjs';
import {hudAppearanceKey,readHudAppearance} from './hud-appearance.mjs';
import {PassageHud} from './passage-hud.mjs';
import {HudLookPreview} from './hud-look-preview.mjs';
import {AmbientLight,DirectionalLight,Matrix4,OrthographicCamera,PerspectiveCamera,Raycaster,Scene,Vector2,Vector3} from 'three';
import {WorldMapHud,worldMapId,worldBearingId,terrainPeekId} from './world-map-hud.mjs';
import {DoorPromptHud,compactDoorPromptWidth,doorPromptId} from './door-prompt-hud.mjs';
import {CollectionHud,collectionHudId,collectionHudWidth} from './collection-hud.mjs';
import {WorldStatusHud,worldNoticeId,worldControlsId,worldControlsWidth} from './world-status-hud.mjs';
import {RecoveryHud,recoveryHudId} from './recovery-hud.mjs';
import {ReleaseFlagHud,releaseFlagId,releaseFlagControl} from './release-flag-hud.mjs';
import {CreationHud,creationHudId} from './creation-hud.mjs';
import {BeaconHud,beaconStationId,beaconViewerId,beaconStationWidth,beaconViewerWidth} from './beacon-hud.mjs';
import {SettingsHud,settingsId} from './settings-hud.mjs';
import {TeleportWorkspace} from './teleport-workspace.mjs';
import {TeleportModels} from './teleport-models.mjs';
import {TeleportHud,teleportHudId,teleportHudWidth} from './teleport-hud.mjs';
import {HudRenderLayer} from './hud-render-layer.mjs';
import {TopicHud,topicHudId,topicHudWidth,compactTopicHudWidth,compactTopicScale,compactTopicHeight} from './topic-hud.mjs';
import {WorldActivityHud,activityHudId,activityHudWidth} from './world-activity-hud.mjs';
import {VisitHud,exhibitionHudId,visitHudId,exhibitionHudWidth,visitHudWidth} from './visit-hud.mjs';
import {placeHudWindow,SpatialHudWindows} from './spatial-hud-windows.mjs';
import {bindSpatialHudPointer,createSpatialHud,placeHudInViewport,spatialHudCatalog} from 'proyeccion/spatial-hud';

const surfaceId='matter-worktable',toolbeltId='world-toolbelt',teleportViewId='world-teleport-view';
const worktableFallbackControls={
  close:'[data-close-worktable]',project:'[data-project]',scene:'[data-scenes]',part:'[data-parts]',
  clip:'[data-clips]',section:'[data-section]',left:'[data-turn="-1"]',right:'[data-turn="1"]',
  visibility:'[data-visibility]',frame:'[data-frame]',share:'[data-share]',follow:'[data-follow]',
  clear:'[data-clear-table]',point:'[data-point]',discuss:'[data-discuss]',
};
const teleportViewPath=name=>({'@path':'/'+name});
const teleportViewButton=(id,label,fields={})=>({
  id,component:'HudButton',label,action:{event:{name:id,context:{
    epoch:teleportViewPath('epoch'),level:teleportViewPath('level'),selected:teleportViewPath('destination'),
  }}},...fields,
});
const teleportViewRow=(id,children,immersive=false)=>({id,component:'HudRow',children,
  ...(immersive?{visible:teleportViewPath('station')}:{}),
});
const teleportViewComponents=[
  {id:'root',component:'HudPanel',label:'Vista del teletransportador',width:2.72,gap:.022,
    children:['views','zones','selection','trip']},
  teleportViewRow('views',['switch','front','exit']),
  teleportViewButton('switch',teleportViewPath('mode'),{visible:teleportViewPath('station')}),
  teleportViewButton('front','Frente',{visible:teleportViewPath('immersive')}),
  teleportViewButton('exit','Salir'),
  teleportViewRow('zones',['favorites','terrain','houses'],true),
  ...[['favorites','Favoritos'],['terrain','Terreno público'],['houses','Casas']].map(([id,label])=>
    teleportViewButton(id,label,{pressed:teleportViewPath(id+'Active'),disabled:teleportViewPath('loading')})),
  {id:'selection',component:'HudText',label:teleportViewPath('caption'),style:'status',lines:1,visible:teleportViewPath('showCaption')},
  teleportViewRow('trip',['previous','favorite','next'],true),
  teleportViewButton('previous','Anterior',{disabled:teleportViewPath('noPrevious')}),
  teleportViewButton('favorite',teleportViewPath('favoriteLabel'),{pressed:teleportViewPath('isFavorite'),
    disabled:teleportViewPath('noSelection'),gestureKey:teleportViewPath('destination'),weight:1.5}),
  teleportViewButton('next','Siguiente',{disabled:teleportViewPath('noNext')}),
];
const teleportViewActions=new Set(teleportViewComponents.filter(view=>view.component==='HudButton').map(view=>view.id));
const cockpitDocks={
  toolPlacement:{x:-.26,y:0,depth:1.08,anchor:0},
  headerPlacement:{x:0,y:.22,depth:1.32,anchor:-1},
};
const movementStick='world-move',movementJump='world-jump',movementDown='world-descend',conversationMovementScale=152;
const floatingWindows=new Map([[worldMapId,true],[surfaceId,true],[collectionHudId,false],[settingsId,false]]);
const groundMovement=[
  [movementStick,'Moverse','HudStick',.68,0],
  [movementJump,'Saltar','HudJump',.56,0],
  [movementDown,'Agachar','HudJump',.56,-1],
];
const verticalMovement=[
  groundMovement[0],
  [movementJump,'Subir','HudJump',.56,1],
  [movementDown,'Bajar','HudJump',.56,-1],
];
const movementPanels=vertical=>vertical?verticalMovement:groundMovement;
const path=name=>({'@path':'/'+name});
const action=(name,context={})=>({event:{name,context:{scope:path('scope'),...context}}});
const button=(id,label,fields={})=>({id,component:'HudButton',label,action:action(id),...fields});
const row=(id,children,fields={})=>({id,component:'HudRow',children,...fields});
const text=(id,label,fields={})=>({id,component:'HudText',label,...fields});
const choice=(id,label,options,value)=>({id,component:'HudChoice',label,
  options:path(options),value:path(value),draft:path(id+'Draft'),action:action(id,{value:path(id+'Draft')})});
const toolPanelMinWidth=.5; // Minimum in the Proyección HudPanel catalog.
const toolScale=286; // Proyección's .154-unit button target is 44 CSS px at this scale.
const toolGap=.035,touchToolGap=.018,toolRowHeight=.18,toolPadding=.12,dockBottomMargin=.035;
const iconToolPixels=48;
const toolNames=['toggle','flight','map','teleport','cinema','open','talk','topics','projects','home','tota','mic','speaker','appearance','video','bridge','plant','undo','activity','visit','endVisit','fullscreen','more'];
const toolPixels={toggle:148,flight:71,map:130,teleport:164,cinema:86,open:154,talk:134,topics:88,projects:166,home:122,tota:140,mic:130,speaker:110,appearance:138,video:96,bridge:182,plant:100,undo:92,activity:126,visit:124,endVisit:140,fullscreen:48,more:48};

function opticalRole(surface,id,component){
  if(surface===worldMapId||surface===worldBearingId||id==='map')return 'navigation';
  if(['talk','open','share','discuss'].includes(id))return 'primary';
  if(surface===toolbeltId||component==='HudRange'||component==='HudChoice')return 'utility';
}
// Use text for tools that have no distinct glyph in the installed catalog.
const toolIcons={map:'map',cinema:'video',talk:'conversation',appearance:'appearance',activity:'activity',
  fullscreen:'resize'};
const toolPriority=['flight','open','mic','speaker','map','talk','topics','projects','home','tota','teleport','cinema','activity','video','appearance','fullscreen','visit','endVisit','bridge','plant','undo'];
const compactToolPixels={open:86,map:110,teleport:150,talk:116,appearance:122,video:96,activity:110};
function pixelsForTool(id,{compact,iconOnly}){
  if(iconOnly&&Object.hasOwn(toolIcons,id))return iconToolPixels;
  return compact?(compactToolPixels[id]??toolPixels[id]):toolPixels[id];
}

function layoutTools(tools,maxWidth,appearance){
  const gap=appearance.gap*toolScale;
  const ids=toolNames.filter(name=>tools[name]?.visible);
  let iconsPerRow=Infinity;
  if(appearance.iconOnly&&ids.length&&ids.every(id=>Object.hasOwn(toolIcons,id))){
    const capacity=Math.max(1,Math.floor((maxWidth+gap)/(iconToolPixels+gap)));
    iconsPerRow=Math.ceil(ids.length/Math.ceil(ids.length/capacity));
  }
  const rows=[];
  for(const id of ids){
    let row=rows.at(-1);
    const pixels=pixelsForTool(id,appearance);
    if(!row||row.ids.length>=iconsPerRow||row.width+gap+pixels>maxWidth){
      row={ids:[],width:0};
      rows.push(row);
    }
    row.width+=(row.ids.length?gap:0)+pixels;
    row.ids.push(id);
  }
  const width=Math.max(toolPanelMinWidth,Math.min(maxWidth,Math.max(150,...rows.map(item=>item.width)))/toolScale);
  return {width,rows,...appearance,height:rows.length*toolRowHeight+Math.max(0,rows.length-1)*appearance.gap};
}

function toolComponents(layout){
  const {width,rows,gap}=layout;
  const rowIds=rows.map((_,index)=>'toolRow'+index);
  return [
    {id:'root',component:'HudPanel',label:'Herramientas de Holodeck',width,gap,children:rowIds},
    ...rows.flatMap(({ids},index)=>[
      row(rowIds[index],ids,{gap}),
      ...ids.map(id=>button(id,path(id+'Label'),{
        disabled:path(id+'Disabled'),...(['toggle','flight','map','teleport','cinema','open','talk','mic','speaker','appearance','video','fullscreen','more'].includes(id)?{pressed:path(id+'Pressed')}:{}),
        weight:pixelsForTool(id,layout)/66,...(toolIcons[id]?{icon:toolIcons[id]}:{}),
      })),
    ]),
  ];
}
const work=[
  {id:'root',component:'HudPanel',label:'Mesa de trabajo',width:2.20,
    children:['heading','project','sharing','inspection','attention','status']},
  row('heading',['title','close']),
  text('title','Mesa de trabajo',{style:'title'}),button('close',path('closeLabel')),
  choice('project','Proyecto','projects','project'),
  row('sharing',['share','follow','clear']),
  button('share','Compartir',{visible:path('canShare'),disabled:path('busy'),action:action('share',{revision:path('revision'),project:path('project')})}),
  button('follow',path('followLabel'),{visible:path('canFollow')}),
  button('clear','Despejar',{visible:path('canClear'),disabled:path('busy'),action:action('clear',{revision:path('revision')})}),
  {id:'inspection',component:'HudColumn',visible:path('ready'),children:['sceneView','part','clip','section','rotation']},
  row('sceneView',['scene','frame']),
  {...choice('scene','Escena','scenes','scene'),weight:2.4},choice('part','Pieza','parts','part'),
  {...choice('clip','Animación','clips','clip'),visible:path('animated')},
  {id:'section',component:'HudRange',label:'Corte horizontal',min:0,max:100,step:1,
    value:path('section'),draft:path('sectionDraft'),action:action('section',{value:path('sectionDraft')})},
  row('rotation',['left','visibility','right']),
  button('left','Girar izq.'),button('visibility',path('visibility'),{visible:path('hasPart'),weight:1.6}),
  button('right','Girar der.'),
  button('frame','Encuadrar',{visible:path('canFrame')}),
  row('attention',['point','discuss'],{visible:path('ready')}),
  button('point',path('pointLabel'),{disabled:path('pointDisabled')}),
  button('discuss',path('discussLabel'),{visible:path('canDiscuss')}),
  text('status',path('status'),{style:'status',lines:2}),
];
const compactWorkWidth=1.80;
const workTabs=[['modelTab','Modelo'],['viewTab','Vista'],['sharedTab','Mesa']];
const compactWork=[
  ...work.filter(({id})=>!['root','inspection','sharing','title','close','scene','sceneView'].includes(id)),
  choice('scene','Escena','scenes','scene'),
  {id:'root',component:'HudPanel',label:'Mesa de trabajo',width:compactWorkWidth,gap:.018,
    children:['heading','views','modelTools','viewTools','sharedTools','status']},
  text('title','Materia',{style:'title',weight:1.65}),
  button('close',path('closeLabel'),{weight:.75}),
  row('views',workTabs.map(([id])=>id),{gap:.025}),
  ...workTabs.map(([id,label])=>button(id,label,{pressed:path(id+'Selected'),weight:id==='modelTab'?1.32:1})),
  {id:'modelTools',component:'HudColumn',visible:path('modelTabSelected'),
    children:['project','modelParts','clip']},
  row('modelParts',['scene','part'],{gap:.025,visible:path('ready')}),
  {id:'viewTools',component:'HudColumn',visible:path('showViewTools'),children:['section','rotation','frame']},
  row('sharing',['follow','clear']),
  {id:'sharedTools',component:'HudColumn',visible:path('sharedTabSelected'),children:['share','sharing','attention']},
];
const lowWork=[
  ...compactWork.filter(({id})=>!['root','views','close'].includes(id)),
  {id:'root',component:'HudPanel',label:'Mesa de trabajo',width:compactWorkWidth,gap:.018,
    children:['views','modelTools','viewTools','sharedTools','status']},
  row('views',[...workTabs.map(([id])=>id),'close'],{gap:.025}),
  button('close',path('closeLabel')),
];
const portraitWork=[
  ...lowWork.filter(({id})=>!['root','sharedTools','sharing','section','status'].includes(id)),
  {id:'root',component:'HudPanel',label:'Mesa de trabajo',width:1,gap:.018,
    children:['views','modelTools','viewTools','sharedTools','shortStatus','status']},
  {id:'sharedTools',component:'HudColumn',visible:path('sharedTabSelected'),children:['sharing','attention']},
  row('sharing',['share','follow','clear'],{gap:.025}),
  {...work.find(({id})=>id==='section'),label:'Corte'},
  text('shortStatus',path('status'),{style:'status',visible:path('shortStatus')}),
  text('status',path('status'),{style:'status',lines:2,visible:path('longStatus')}),
];
const movement=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyE']);

export class MatterWorktableHud{
  constructor({document,webgl,favoriteActions,performFavoriteAction,table,collection,workspace,toggleSound,onActive,canEnter=()=>true,onFramePart,onError,readTools,activateTool,navigation,presentMovement,history,visitor,topicExplorer,creatorContext,beaconControls,onBeaconOpen,teleport,worktableNavigation,fixedNavigation,frameDiagnostics}){
    this.onFramePart=onFramePart;
    this.worktableNavigation=worktableNavigation;
    this.fixedNavigation=fixedNavigation;
    Object.assign(this,{document,webgl,table,workspace,onActive,canEnter,readTools,activateTool,presentMovement,movementGroups:new Map(),scope:0,toolScope:0,mode:null,blocked:false});
    this.canvas=webgl.domElement;
    const syncSettingsAvailability=()=>this.document.body.toggleAttribute('data-native-settings-available',
      Boolean(this.toolsVisible&&this.layer.canRender));
    const releaseHudOverrides=()=>{
      if(!this.layer.canRender){
        const focus=this.hud?.currentFocus();
        this.presentWorktable(false);
        this.presentTeleport(false);
        syncSettingsAvailability();
        this.presentToolbelt(false);
        this.syncMapRendererAvailability(false);
        this.settings?.fallback(focus?.surfaceId===settingsId?focus.instanceId:undefined);
      }
      this.passage?.fallback(true);
      this.pending?.present(false,false);
      this.map?.markBearingPresented(false);
      this.door?.presented(false);
      this.collection?.presented(false);
      this.status?.present(worldNoticeId,false);
      this.status?.present(worldControlsId,false);
      this.releaseFlag?.fallback();
      this.recovery?.clear();
      this.creation?.clear();
      this.beacon?.present(false,false);
      this.activity?.present(false,false);
      this.visit?.present({painted:false});
      this.topics?.present(false);
      if(this.hud)this.syncMovement(false);
    };
    this.releaseHudOverrides=releaseHudOverrides;
    this.layer=new HudRenderLayer(webgl,{onLoss:releaseHudOverrides,onRestore:syncSettingsAvailability});
    this.passage=new PassageHud({document,layer:this.layer,onError});
    this.events=new AbortController();
    this.canvas.addEventListener('webglcontextlost',releaseHudOverrides,{signal:this.events.signal});
    this.canvas.addEventListener('webglcontextrestored',syncSettingsAvailability,{signal:this.events.signal});
    for(const event of ['pointerdown','pointermove','pointerup','pointercancel','keydown','focusin','focusout','input','click']){
      document.addEventListener(event,this.layer.invalidate,{capture:true,signal:this.events.signal});
    }
    this.scene=new Scene();
    this.cockpit=document.body.dataset.hudLook==='cabina';
    this.fineInput=this.cockpit?document.defaultView.matchMedia('(pointer: fine)'):null;
    this.camera=this.cockpit?new PerspectiveCamera(50,1,.1,12):new OrthographicCamera(-1,1,1,-1,.1,12);
    this.camera.position.z=4;
    this.camera.updateMatrixWorld();
    this.a11y=document.createElement('div');
    this.a11y.addEventListener('keydown',event=>{
      if(this.active||['Enter',' ','Tab'].includes(event.key))event.stopPropagation();
    });
    this.toolInset=document.createElement('div');
    this.toolInset.className='holodeck-tool-inset';
    this.toolInset.setAttribute('aria-hidden','true');
    document.body.append(this.a11y,this.toolInset);
    this.map=new WorldMapHud({...navigation,send:(type,content,id)=>this.send(type,content,id),
      focusBearing:()=>this.hud.focusAccessibleControl(worldBearingId,'dismiss'),
      currentFocus:()=>{
        if(!this.ownsAccessibleInput(this.document.activeElement))return;
        const focus=this.hud.currentFocus();
        if(focus?.surfaceId===worldMapId)return focus.instanceId;
      },
      restoreFocus:(name,fromBrowser)=>{
        if((fromBrowser||this.document.activeElement===this.document.body)&&!this.hud.focusAccessibleControl(worldMapId,name))this.focusMap();
      },
      focusLauncher:()=>{this.syncSettingsInput();if(!this.focusTool('map'))this.focusWorld();},
      invalidate:this.layer.invalidate});
    const finePointer=this.document.defaultView.matchMedia('(pointer: fine)');
    this.coarsePointer=this.document.defaultView.matchMedia('(pointer: coarse)');
    this.door=new DoorPromptHud({...navigation.door,send:(type,content,id)=>this.send(type,content,id),
      focusControl:name=>this.hud.focusAccessibleControl(doorPromptId,name),
      hasFocus:()=>this.ownsAccessibleInput(this.document.activeElement)&&this.hud.currentFocus()?.surfaceId===doorPromptId,
      finePointer:()=>finePointer.matches});
    this.collection=new CollectionHud({owner:collection,send:(type,content,id)=>this.send(type,content,id),
      openViewer:path=>{
        const viewer=this.document.defaultView.open('','_blank');
        if(!viewer)return false;
        try{viewer.opener=null;viewer.location.replace(path);return true;}
        catch{viewer.close();return false;}
      },
      focusLauncher:()=>this.focusTool('map')||this.focusTool('talk'),
      focusControl:name=>this.hud.focusAccessibleControl(collectionHudId,name),
      currentFocus:()=>{
        if(!this.ownsAccessibleInput(this.document.activeElement))return;
        const focus=this.hud.currentFocus();
        if(focus?.surfaceId===collectionHudId)return focus.instanceId;
      }});
    this.status=new WorldStatusHud({document,send:(type,content,id)=>this.send(type,content,id),invalidate:this.layer.invalidate});
    this.releaseFlag=new ReleaseFlagHud({document,send:(...args)=>this.send(...args),invalidate:this.layer.invalidate,
      focus:()=>this.hud.focusAccessibleControl(releaseFlagId,releaseFlagControl),
      hasFocus:()=>this.ownsAccessibleInput(document.activeElement)&&this.hud.currentFocus()?.surfaceId===releaseFlagId});
    this.pending=new PendingBookHud((type,content,id)=>this.send(type,content,id));
    this.recovery=new RecoveryHud({document,send:(type,content,id)=>this.send(type,content,id),
      focus:name=>this.hud.focusAccessibleControl(recoveryHudId,name),invalidate:this.layer.invalidate,
      ownsAccessibleInput:element=>this.ownsAccessibleInput(element)});
    this.creation=new CreationHud({document,context:creatorContext,send:(type,content,id)=>this.send(type,content,id),
      focus:name=>this.hud.focusAccessibleControl(creationHudId,name),
      isFocused:()=>this.hud?.ownsAccessibleInput(this.document.activeElement)&&this.hud.currentFocus()?.surfaceId===creationHudId,
      focusWorld:mode=>{
        if(this.recovery.group&&this.hud.focusAccessibleControl(recoveryHudId,'retry'))return;
        if(mode==='creator'&&this.focusTool('plant'))return;
        this.canvas.tabIndex=-1;
        this.canvas.focus({preventScroll:true});
      }});
    this.diagnostics=new DiagnosticsHud({monitor:frameDiagnostics,send:(type,content,id)=>this.send(type,content,id),
      focus:name=>this.hud.focusAccessibleControl(diagnosticsId,name)});
    this.settings=new SettingsHud({document,send:(type,content,id)=>this.send(type,content,id),
      focusControl:name=>this.hud.focusAccessibleControl(settingsId,name),
      focusLauncher:name=>{if(!this.focusTool(name))this.focusWorld();},
      onSurfaceChange:()=>this.syncSettingsInput(),onSound:toggleSound,onDiagnostics:()=>this.diagnostics.open()});
    this.teleport=new TeleportHud({...teleport,send:(type,content,id)=>{
      if(type==='deleteSurface')this.teleportModels.detach();
      this.send(type,content,id);
    },
      physicalReady:()=>Boolean(this.teleportModels.parts),
      travelMotion:()=>this.teleport.physical&&!this.teleport.fallback?this.teleportModels.playTravel():0,
      onWarm:catalog=>this.layer.canRender&&this.teleportModels.warm(catalog,this.webgl,this.camera),
      focus:name=>this.focusTeleport(name),
      onViewData:state=>{
        const immersive=this.teleportMode==='workspace';
        this.send('updateDataModel',{value:{...state,mode:immersive?'Vista HUD':'Explorar instrumento',immersive,station:this.teleport.physical,
          showCaption:this.teleport.physical&&Boolean(state.caption)}},teleportViewId);
      },
      onOpen:()=>{
        this.send('createSurface',{catalogId:spatialHudCatalog.id},teleportViewId);
        this.send('updateComponents',{components:teleportViewComponents},teleportViewId);
        let mode='workspace';
        try{if(teleport.storage.getItem('holodeck:teleport:view')==='camera')mode='camera';}catch{}
        this.setTeleportMode(mode);
        // Keep the larger controls for this opening on a compact touch viewport.
        // Asset arrival must not move the target under a finger.
        this.teleportCompactOpening=!this.teleport.physical&&Boolean(this.compactTouch());
        if(this.teleportCompactOpening){
          // Keep the semantic surfaces live without drawing their meshes behind the controls.
          this.teleport.group.scale.setScalar(0);
          this.teleportViewGroup?.scale.setScalar(0);
        }
        this.presentTeleport(this.layer.canRender);
        this.syncSettingsInput();this.layer.invalidate();teleport.onOpen();
      },
      onClose:()=>{
        this.teleportCompactOpening=false;
        this.a11y.removeAttribute('data-teleport-recovery');
        this.clearTeleportPointer();
        this.worktableNavigation.unmount(this.teleportWorkspace);
        this.teleportMode=null;
        delete this.document.body.dataset.teleportWorkspace;
        this.send('deleteSurface',{},teleportViewId);
        this.teleportViewGroup=null;
        this.teleportModels.detach();
        this.syncSettingsInput();this.layer.invalidate();teleport.onClose();
      }});
    this.teleportStorage=teleport.storage;
    this.teleportScene=teleport.scene;
    this.teleportAnchor=teleport.anchor;
    const reducedTeleportMotion=document.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
    this.teleportModels=new TeleportModels(this.teleport,{
      base:teleport.base,reduced:()=>reducedTeleportMotion.matches,invalidate:this.layer.invalidate,
    });
    reducedTeleportMotion.addEventListener('change',({matches})=>{
      if(matches&&!this.teleport.finishTravel())this.teleportModels.settleMotion();
    },{signal:this.events.signal});
    const key=new DirectionalLight(0xffe1aa,2.3);
    key.position.set(-1,2,4);
    this.scene.add(key,new AmbientLight(0xb0e6dd,1.65));
    this.activity=new WorldActivityHud({owner:history,send:(type,content,id)=>this.send(type,content,id),
      focus:name=>this.hud.focusAccessibleControl(activityHudId,name)});
    this.topics=new TopicHud({owner:topicExplorer,send:(type,content,id)=>this.send(type,content,id),
      focus:name=>this.hud.focusAccessibleControl(topicHudId,name)});
    this.visit=new VisitHud({owner:visitor,send:(type,content,id)=>this.send(type,content,id),
      focus:(id,name)=>this.hud.focusAccessibleControl(id,name)});
    this.beacon=new BeaconHud({owner:beaconControls,send:(type,content,id)=>this.send(type,content,id),
      focus:(id,name)=>this.hud.focusAccessibleControl(id,name),
      isFocused:id=>this.hud?.ownsAccessibleInput(this.document.activeElement)&&this.hud.currentFocus()?.surfaceId===id,
      focusWorld:()=>this.focusTool('map')||this.focusTool('talk'),onOpen:onBeaconOpen,
      canOpenNative:()=>Boolean(this.layer.overlay&&!this.layer.lost&&
        this.canvas.clientWidth>=330&&this.canvas.clientHeight>=320)});
    this.lookPreview=new HudLookPreview({document,parent:this.scene,invalidate:this.layer.invalidate});
    this.actionWheel=new ActionWheel({document,canvas:this.canvas,scene:this.scene,actions:favoriteActions,
      execute:performFavoriteAction,send:(...args)=>this.send(...args),place:(...args)=>this.place(...args)});
    this.hud=createSpatialHud({parent:this.scene,document,accessibilityRoot:this.a11y,controlStyle:'optical',retainTextDrafts:true,
      createButtonModel:request=>request.surfaceId===teleportHudId&&this.teleport.physical?this.teleportModels.create(request):undefined,
      controlRole:(...args)=>args[0]===surfaceId&&this.table?.controlRole?this.table.controlRole(...args):opticalRole(...args),
      controlIconOnly:(surface,id)=>surface===worldMapId?(id==='previous'||id==='next'):
        surface===toolbeltId&&this.toolLayout?.iconOnly===true&&Object.hasOwn(toolIcons,id),
      placeSurface:(group,id)=>{
        if(isActionWheelSurface(id))this.actionWheel.groups.set(id,group);
        else if(id===toolbeltId)this.toolGroup=group;
        else if(id===worldMapId)this.map.group=group;
        else if(id===terrainPeekId)this.map.peekGroup=group;
        else if(id===worldBearingId)this.map.bearingGroup=group;
        else if(id===doorPromptId)this.door.group=group;
        else if(id===collectionHudId)this.collection.group=group;
        else if(id===diagnosticsId)this.diagnostics.group=group;
        else if(id===settingsId)this.settings.group=group;
        else if(id===pendingToolId)this.pending.toolGroup=group;
        else if(id===pendingBookId)this.pending.bookGroup=group;
        else if(id===activityHudId)this.activity.group=group;
        else if(id===topicHudId)this.topics.group=group;
        else if(id===teleportHudId){
          this.teleport.group=group;
          if(this.teleport.physical)this.teleportModels.attach(group);
        }
        else if(id===teleportViewId)this.teleportViewGroup=group;
        else if(id===exhibitionHudId)this.visit.indexGroup=group;
        else if(id===visitHudId)this.visit.viewerGroup=group;
        else if(id===worldNoticeId)this.status.noticeGroup=group;
        else if(id===worldControlsId)this.status.controlsGroup=group;
        else if(id===releaseFlagId)this.releaseFlag.group=group;
        else if(id===recoveryHudId)this.recovery.group=group;
        else if(id===creationHudId)this.creation.group=group;
        else if(id===beaconStationId)this.beacon.stationGroup=group;
        else if(id===beaconViewerId)this.beacon.viewerGroup=group;
        else if(id===movementStick||id===movementJump||id===movementDown)this.movementGroups.set(id,group);
        else this.group=group;
      },
      send:({action:requested})=>{
        if(!requested)return;
        if(isActionWheelSurface(requested.surfaceId))return;
        if(requested.surfaceId===toolbeltId)this.handleTool(requested);
        else if(requested.surfaceId===releaseFlagId)this.releaseFlag.activate(requested.name);
        else if(requested.surfaceId===worldMapId)this.map.activate(requested);
        else if(requested.surfaceId===worldBearingId)this.map.activateBearing(requested);
        else if(requested.surfaceId===doorPromptId)this.door.activate(requested);
        else if(requested.surfaceId===collectionHudId)this.collection.activate(requested);
        else if(requested.surfaceId===diagnosticsId)this.diagnostics.activate(requested);
        else if(requested.surfaceId===settingsId)this.settings.activate(requested);
        else if([pendingToolId,pendingBookId].includes(requested.surfaceId)){
          this.lookPreview.hit(requested.surfaceId);
          this.pending.activate(requested);
        }
        else if(requested.surfaceId===activityHudId)this.activity.activate(requested);
        else if(requested.surfaceId===topicHudId)this.topics.activate(requested);
        else if(requested.surfaceId===teleportHudId){
          const anchor=this.teleportModels.controls.get(requested.name)?.hit;
          if(anchor?.parent?.visible&&this.teleportMode==='workspace'){
            const clicked=anchor.getWorldPosition(new Vector3());
            this.worktableNavigation.point(this.teleportWorkspace,target=>
              requested.name==='go'&&anchor.parent?.visible?anchor.getWorldPosition(target):target.copy(clicked));
          }
          this.teleport.activate(requested);
        }
        else if(requested.surfaceId===teleportViewId){
          if(!this.teleport.group||this.teleport.fallback)return;
          if(requested.name==='exit')this.teleport.close();
          if(requested.name==='front'&&this.teleportMode==='workspace')this.teleportWorkspace.reset();
          if(requested.name==='switch')this.setTeleportMode(this.teleportMode==='workspace'?'camera':'workspace',true);
          if(!['exit','front','switch'].includes(requested.name))this.teleport.activate(requested);
        }
        else if([exhibitionHudId,visitHudId].includes(requested.surfaceId))this.visit.activate(requested);
        else if(requested.surfaceId===recoveryHudId)this.recovery.activate(requested);
        else if(requested.surfaceId===creationHudId)this.creation.activate(requested);
        else if([beaconStationId,beaconViewerId].includes(requested.surfaceId))this.beacon.activate(requested);
        else{
          if(requested.surfaceId===surfaceId&&this.active&&this.fixedNavigation?.active){
            const subject=this.table.reviewCameraTarget??this.table.anchor;
            const model=this.table.model?.group;
            if(subject||model)this.worktableNavigation.point(this.fixedNavigation,target=>{
              if(model?.parent)return model.getWorldPosition(target);
              return subject&&target.set(subject.x,subject.y+.08,subject.z);
            });
          }
          this.handleAction(requested);
        }
      },onTransportError:onError,
    });
    const immersivePointer=event=>this.handleTeleportPointer(event);
    for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','wheel','contextmenu'])
      this.canvas.addEventListener(type,immersivePointer,{capture:true,passive:false,signal:this.events.signal});
    document.defaultView.addEventListener('blur',()=>{
      this.clearTeleportPointer();this.teleportWorkspace?.clearInput();
    },{signal:this.events.signal});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){this.clearTeleportPointer();this.teleportWorkspace?.clearInput();}
    },{signal:this.events.signal});
    document.addEventListener('keyup',event=>{
      if(this.teleportMode==='workspace'&&this.teleportWorkspace.key(event,false)){
        event.preventDefault();event.stopImmediatePropagation();
      }
    },{capture:true,signal:this.events.signal});
    const consumeSettingsPointer=event=>{
      if((!this.settings.group&&!this.teleport.group&&!this.activity.owner()?.native&&!this.visit.indexActive&&!this.visit.viewerActive&&!(this.beacon.owner.opened&&this.beacon.owner.native))||(event.type==='pointerdown'&&event.button===0))return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    for(const type of ['wheel','pointerdown'])this.canvas.addEventListener(type,consumeSettingsPointer,
      {capture:true,passive:false,signal:this.events.signal});
    this.pointerRay=new Raycaster();
    this.pointerPosition=new Vector2();
    this.canvas.addEventListener('pointerdown',event=>{
      if(!this.toolOverflowOpen)return;
      const projection=this.rayForPointer(event);
      if(projection&&!this.hud.pointerTarget(projection.ray)){
        this.toolOverflowOpen=false;
        this.syncToolbelt(true);
      }
    },{capture:true,signal:this.events.signal});
    this.windows=new SpatialHudWindows({canvas:this.canvas,scene:this.scene,camera:this.camera,
      hit:event=>{const projection=this.rayForPointer(event);return projection&&this.hud.pointerTarget(projection.ray);},
      dismissChoice:id=>this.hud.dismissChoice(id),
      invalidate:this.layer.invalidate});
    const lostMovement=()=>this.syncMovement(false);
    const activity={signal:this.events.signal};
    document.addEventListener('visibilitychange',()=>{if(document.hidden)lostMovement();},activity);
    document.defaultView.addEventListener('blur',lostMovement,activity);
    document.defaultView.addEventListener('pagehide',lostMovement,activity);
    this.capturedPointers=new Set();
    this.canvas.addEventListener('gotpointercapture',event=>this.capturedPointers.add(event.pointerId),activity);
    this.canvas.addEventListener('lostpointercapture',event=>this.capturedPointers.delete(event.pointerId),activity);
    this.unbind=bindSpatialHudPointer({element:this.canvas,hud:this.hud,
      rayForPointer:event=>this.rayForPointer(event)});
    this.collectionTable=table;
    table.panel.setAttribute('data-spatial','');
    this.tableFallbackClose=table.panel.querySelector(worktableFallbackControls.close);
    if(this.tableFallbackClose)this.tableFallbackClose.onclick=()=>this.leave();
    this.tableFallbackFrame=table.panel.querySelector(worktableFallbackControls.frame);
    if(this.tableFallbackFrame)this.tableFallbackFrame.onclick=()=>this.onFramePart?.();
    this.observeToolViewport();
  }

  setTeleportMode(mode,remember=false){
    this.clearTeleportPointer();
    this.hud.setInteractionScope({surfaceIds:[],blockOutside:true});
    if(mode==='workspace'&&!this.teleport.physical)mode='camera';
    if(mode==='workspace'){
      this.teleportWorkspace??=new TeleportWorkspace(this.layer.invalidate,this.teleportAnchor);
      const workspace=this.teleportWorkspace;
      if(!this.worktableNavigation.mount(workspace,{
        enter:()=>workspace.enter(this.teleport.group,this.teleportScene),
        leave:parent=>workspace.leave(parent),
        lift:distance=>workspace.lift(distance),
      }))mode='camera';
    }
    this.teleportMode=mode;
    const immersive=mode==='workspace';
    if(immersive)this.document.body.dataset.teleportWorkspace='';
    else{
      this.worktableNavigation.unmount(this.teleportWorkspace,this.hud.group);
      this.teleportPlacement=null;
      delete this.document.body.dataset.teleportWorkspace;
    }
    this.teleport.worldMounted=immersive;
    this.teleportModels.setWorldMode(immersive);
    this.hud.setInteractionScope({surfaceIds:[teleportHudId,teleportViewId],blockOutside:true});
    this.teleport.update();
    if(remember){
      try{this.teleportStorage.setItem('holodeck:teleport:view',mode);}catch{}
      this.hud.focusAccessibleControl(teleportViewId,'switch');
    }
    this.layer.invalidate();
  }

  clearTeleportPointer(){
    const drag=this.teleportWorkspace?.drag;
    if(!drag)return;
    this.teleportWorkspace.drag=null;
    if(this.canvas.hasPointerCapture(drag.id))this.canvas.releasePointerCapture(drag.id);
  }

  handleTeleportPointer(event){
    if(this.teleportMode!=='workspace'||this.teleport.fallback)return;
    const workspace=this.teleportWorkspace;
    if(event.type==='pointerdown'){
      if(workspace.drag||event.button!==0&&event.button!==2)return;
      const projection=this.rayForPointer(event);
      if(event.button===0&&projection&&typeof this.hud.pointerTarget(projection.ray,projection)==='string')return;
      workspace.drag={id:event.pointerId,x:event.clientX,y:event.clientY};
      this.canvas.setPointerCapture(event.pointerId);
    }else if(event.type==='wheel'){
      if(this.worktableNavigation.wheel(workspace,event,this.canvas.clientHeight))return;
      workspace.approach(Math.max(-.24,Math.min(.24,event.deltaY*(event.deltaMode? .027:.00135))));
    }else if(event.type!=='contextmenu'){
      const drag=workspace.drag;
      if(!drag||drag.id!==event.pointerId)return;
      if(event.type==='pointermove'){
        workspace.orbit(-(event.clientX-drag.x)*.009,(event.clientY-drag.y)*.007);
        drag.x=event.clientX;drag.y=event.clientY;
      }else this.clearTeleportPointer();
    }
    event.preventDefault();event.stopImmediatePropagation();
  }

  teleportBounds(id){
    const view=teleportViewActions.has(id);
    const camera=!view&&this.teleportMode==='workspace'?this.teleportWorkspace.camera:this.camera;
    return this.hud.getControlViewportBounds(view?teleportViewId:teleportHudId,id,camera,this.canvas.getBoundingClientRect());
  }

  focusTeleport(name){
    if(!this.teleport.fallback&&this.teleport.physical){
      const control=name==='close'?'exit':name;
      if(teleportViewActions.has(control)&&this.hud.focusAccessibleControl(teleportViewId,control))return true;
    }
    return this.hud.focusAccessibleControl(teleportHudId,name);
  }

  presentTeleport(painted){
    if(!this.teleport?.group)return;
    const fallback=this.teleportCompactOpening||!painted;
    if(Boolean(this.teleport.fallback)===fallback)return;
    const focused=this.document.activeElement;
    const prior=this.ownsAccessibleInput(focused)?this.hud.currentFocus():null;
    const owned=prior?.surfaceId===teleportHudId||prior?.surfaceId===teleportViewId;
    if(fallback){
      this.clearTeleportPointer();
      this.teleportWorkspace?.clearInput();
    }
    this.teleport.presentFallback(fallback);
    this.a11y.toggleAttribute('data-teleport-recovery',fallback);
    if(owned||fallback&&(focused===this.canvas||focused===this.document.body)){
      const name=prior?.instanceId==='exit'?'close':prior?.instanceId??'close';
      if(!this.focusTeleport(name))this.focusTeleport('close');
    }
  }

  rayForPointer(event){
    if(this.priorInert!==undefined||this.teleportCompactOpening||!this.layer.canRender)return;
    if(!this.topics.group&&!this.visit.indexGroup&&!this.visit.viewerGroup&&!this.activity.group&&!this.teleport.group&&!this.toolGroup&&!this.group&&!this.map.group&&!this.map.bearingGroup&&!this.door.group&&!this.collection.group&&!this.settings.group&&!this.diagnostics.group&&!this.pending.toolGroup&&!this.pending.bookGroup&&!this.status.controlsGroup&&!this.recovery.group&&!this.creation.group&&!this.beacon.stationGroup&&!this.beacon.viewerGroup&&!this.movementGroups.size)return;
    const rect=this.canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    this.pointerPosition.set((event.clientX-rect.left)*2/rect.width-1,1-(event.clientY-rect.top)*2/rect.height);
    this.pointerRay.setFromCamera(this.pointerPosition,this.camera);
    if(this.teleportMode==='workspace'){
      const hudRay={ray:this.pointerRay.ray,surfaceIds:[teleportViewId,toolbeltId,worldMapId]};
      if(typeof this.hud.pointerTarget(hudRay.ray,hudRay)==='string')return hudRay;
      this.teleportWorkspace.place.updateMatrixWorld(true);
      this.pointerRay.setFromCamera(this.pointerPosition,this.teleportWorkspace.camera);
      const hit=this.teleportWorkspace.colliders?.raycastFirst(this.pointerRay.ray,8);
      return {ray:this.pointerRay.ray,surfaceIds:[teleportHudId],maxDistance:hit?.[0]??8};
    }
    return {ray:this.pointerRay.ray};
  }

  overControl(event){
    const projection=this.rayForPointer(event);
    return projection&&this.hud.pointerTarget(projection.ray)!==undefined;
  }

  get active(){return this.mode==='work';}
  get tablePresented(){return this.active&&(!this.workspace||this.workspace.visible('table'));}
  get mapPresented(){return Boolean(this.map.group?.visible&&this.map.presented!==false);}

  presentWorktable(painted,drawAttempted=false){
    if(!this.collectionTable)return;
    const active=this.active&&this.table===this.collectionTable;
    const panel=this.collectionTable.panel;
    const wasFallback=panel.hasAttribute('data-matter-fallback');
    const foreground=active&&this.tablePresented&&!this.blocked&&!this.modalScope&&
      this.workspace?.foreground()!=='map'&&!this.passage.active&&
      !this.document.querySelector('dialog[open]');
    const fallback=foreground&&!painted&&(drawAttempted||wasFallback||!this.layer.canRender);
    if(this.worktablePainted===painted&&wasFallback===fallback&&
        !(foreground&&painted&&this.worktableReturnFocus)&&
        this.a11y.hasAttribute('data-matter-unpainted')===(active&&!painted))return;
    const focused=this.document.activeElement;
    const nativeFocus=panel.contains(focused);
    const spatialFocus=this.ownsAccessibleInput(focused)&&
      focused.closest('[role="group"]')?.getAttribute('aria-label')==='Mesa de trabajo'?
      this.hud.currentFocus():null;
    const nativeControl=nativeFocus?Object.keys(worktableFallbackControls)
      .find(id=>focused.matches(worktableFallbackControls[id])):null;
    if(!active)this.worktableReturnFocus=null;
    else if(!painted&&spatialFocus?.surfaceId===surfaceId)this.worktableReturnFocus=spatialFocus.instanceId;
    else if(!painted&&wasFallback&&!fallback&&nativeFocus)this.worktableReturnFocus=nativeControl??'close';
    else if(focused!==this.document.body&&!nativeFocus)this.worktableReturnFocus=null;
    const returnFocus=this.worktableReturnFocus;
    this.worktablePainted=painted;
    if(active&&!painted){
      this.pendingToolFocus=null;
      if(this.windows.drag?.id===surfaceId)this.windows.cancelDrag();
      this.hud.dismissChoice(surfaceId);
    }
    this.a11y.toggleAttribute('data-matter-unpainted',active&&!painted);
    panel.toggleAttribute('data-matter-fallback',fallback);
    if(this.tableFallbackClose)this.tableFallbackClose.hidden=!fallback;
    if(this.tableFallbackFrame)this.tableFallbackFrame.hidden=!fallback;
    if(fallback&&!wasFallback&&this.collectionTable.details)this.collectionTable.details.open=true;
    this.collectionTable.presentFallback(fallback);
    if(fallback&&!wasFallback&&!panel.hidden&&returnFocus){
      const control=panel.querySelector(worktableFallbackControls[returnFocus]??worktableFallbackControls.project);
      (control?.getClientRects().length&&!control.matches(':disabled')?control:this.tableFallbackClose)?.focus({preventScroll:true});
      this.worktableReturnFocus=null;
    }else if(painted&&foreground&&(nativeFocus||returnFocus)){
      const target=nativeFocus?nativeControl:returnFocus;
      if(!target||!this.hud.focusAccessibleControl(surfaceId,target))this.hud.focusAccessibleControl(surfaceId,'close');
      this.worktableReturnFocus=null;
    }
  }

  ownsAccessibleInput(target){return this.hud.ownsAccessibleInput(target);}

  send(type,content,id=surfaceId){
    this.hud.receive({version:'1.0',[type]:{surfaceId:id,...content}});
    this.layer.invalidate();
  }

  selectTable(table){
    if(this.table===table)return;
    this.setMode(null);
    this.table=table;
  }

  setMode(mode){
    if(this.mode===mode)return;
    const leaving=this.active;
    if(leaving){
      this.pendingToolFocus=null;
      if(this.windows.drag?.id===surfaceId)this.windows.cancelDrag();
      this.table.stop?.();
      this.send('deleteSurface',{});
      this.document.body.removeAttribute('data-compact-matter');
    }
    this.mode=mode;
    this.scope++;
    this.signature=null;
    this.group=null;
    if(this.active){
      this.workTab='modelTab';
      this.workCompact=undefined;
      this.workLow=undefined;
      this.workPortrait=undefined;
      this.send('createSurface',{catalogId:spatialHudCatalog.id});
      if(this.table.start){
        const scope=this.scope;
        this.table.start({close:()=>this.leave(),send:(type,content)=>{
          if(this.active&&this.scope===scope)this.sendApplication(type,content,scope);
        },ownsTextInput:this.hud.ownsTextInput});
      }else{
        this.sync();
      }
    }
    if(leaving!==this.active)this.onActive(this.active);
    this.presentWorktable(false);
  }

  sendApplication(type,content,scope){
    if(type==='updateComponents'){
      content={components:content.components.map(component=>{
        const event=component.action?.event;
        return event?{...component,action:{event:{...event,context:{...event.context,
          scope}}}}:component;
      })};
    }
    this.send(type,content);
  }

  get nearbyTableAvailable(){return this.mode==='enter'&&!this.blocked&&this.table.available;}

  get compactCharacterTable(){
    return this.active&&this.table!==this.collectionTable&&this.compactTouch()==='landscape';
  }

  enter(){
    if(!this.nearbyTableAvailable||!this.canEnter())return;
    const focused=this.document.activeElement;
    this.restoreEntryFocus=this.ownsAccessibleInput(focused);
    focused?.blur();
    this.setMode('work');
    this.syncToolbelt(this.toolsVisible);
    if(this.restoreEntryFocus&&this.table===this.collectionTable){
      if(this.table.fallback)this.table.project.focus({preventScroll:true});
      else this.worktableReturnFocus='project';
    }
    else if(this.restoreEntryFocus)this.hud.focusAccessibleControl(surfaceId,this.table.firstControl??'project');
    else{this.canvas.tabIndex=-1;this.canvas.focus({preventScroll:true});}
    return true;
  }

  leave(){
    this.setMode(this.table.available&&!this.blocked?'enter':null);
    this.syncToolbelt(this.toolsVisible);
    this.focusWorld();
    this.restoreEntryFocus=false;
  }

  handleAction(requested){
    const {name,context}=requested??{};
    if(!this.mode||this.blocked||!this.table.available||context?.scope!==this.scope)return;
    if(!this.active)return;
    if(this.table===this.collectionTable&&!this.worktablePainted)return;
    if(this.workCompact&&workTabs.some(([id])=>id===name)){
      this.workTab=name;
      this.lookPreview.hit(surfaceId);
      this.sync();
      return;
    }
    const {value,revision,project}=context;
    const table=this.table;
    if(table.action){
      this.lookPreview.hit(surfaceId);
      table.action(requested);
      return;
    }
    const local={
      close:()=>this.leave(),
      project:()=>{if(typeof value==='string')table.chooseLocal(value);},
      scene:()=>table.chooseScene(value),part:()=>table.choosePart(value),section:()=>table.setSection(value),
      clip:()=>table.chooseClip(value),
      left:()=>table.turn(-1),right:()=>table.turn(1),visibility:()=>table.toggleVisibility(),
      frame:()=>{if(table.model)this.onFramePart?.();},
      follow:()=>table.followTable(),share:()=>table.publishSelection(revision,project),
      clear:()=>table.publishSelection(revision,null),point:()=>table.pointSelection(),discuss:()=>table.discussSelection(),
    };
    if(Object.hasOwn(local,name)){this.lookPreview.hit(surfaceId);local[name]();}
  }

  sync(){
    if(!this.active||this.table.start)return;
    const touch=this.compactTouch();
    const short=touch==='landscape';
    const portrait=touch==='portrait'&&this.table===this.collectionTable;
    const compact=short||portrait;
    const low=short&&this.canvas.clientHeight<300;
    if(this.workCompact!==compact||this.workLow!==low||this.workPortrait!==portrait){
      this.workCompact=compact;
      this.workLow=low;
      this.workPortrait=portrait;
      // Only short landscape suppresses the fallback room header.
      this.document.body.toggleAttribute('data-compact-matter',short);
      this.hud.setChoicePresentation(surfaceId,compact?'overlay':'inline');
      this.hud.setChoicePageSize(surfaceId,low||portrait?2:short?3:undefined);
      this.send('updateComponents',{components:portrait?portraitWork:low?lowWork:short?compactWork:work});
      this.workLayoutDirty=true;
    }
    const state={scope:this.scope,closeLabel:compact||this.lookPreview.name==='taller'&&
      this.canvas.clientWidth<470?'Salir':'Salir de la mesa',...this.table.hudState()};
    state.canFrame=this.table===this.collectionTable&&state.ready;
    state.followLabel=compact?'Seguir':'Seguir mesa';
    state.pointLabel=compact?'Señalar':'Señalar pieza';
    state.discussLabel=compact?'Hablar':state.hasPart?'Hablar de la pieza':'Hablar del modelo';
    if(portrait){
      state.shortStatus=state.status.length<=36;
      state.longStatus=!state.shortStatus;
      state.parts=state.parts.map(part=>part.id?part:{...part,label:'Todas'});
    }
    if(compact){
      for(const [id] of workTabs)state[id+'Selected']=this.workTab===id;
      state.showViewTools=state.viewTabSelected&&state.ready;
    }
    const signature=JSON.stringify(state);
    if(signature===this.signature)return;
    this.signature=signature;
    this.workLayoutDirty=true;
    this.send('updateDataModel',{value:state});
  }

  toolState(){
    const tools=this.readTools(this.active);
    for(const name of ['appearance','video'])tools[name].pressed=this.settings.current===name;
    const open={label:this.tablePresented?'Cerrar mesa':this.active?'Volver a la mesa':'Usar mesa',
      visible:this.mode==='enter'||this.active,disabled:false,pressed:this.tablePresented};
    if(!tools.toggle.pressed){
      const pinned=Object.fromEntries(Object.entries(tools).filter(([,tool])=>tool.pinned));
      return {toggle:tools.toggle,open,...pinned};
    }
    return {...tools,open};
  }

  handleTool({name,context}){
    if(!this.toolGroup?.visible||context?.scope!==this.toolScope||!toolNames.includes(name)||
      name==='fullscreen'&&!this.toolLayout?.shortLandscape)return;
    const selected=name==='more'?this.toolAvailability?.more:this.toolState()[name];
    if(!selected?.visible||selected.disabled)return;
    if(name==='toggle'){
      this.toolOverflowOpen=false;
      this.activateTool(name);
      this.syncToolbelt(this.toolsVisible);
      this.focusWorld();
      return;
    }
    if(name==='more'){
      this.lookPreview.hit(toolbeltId);
      this.toolOverflowOpen=!this.toolOverflowOpen;
      this.syncToolbelt(true);
      this.focusWorld();
      return;
    }
    if(this.toolOverflowOpen){
      this.toolOverflowOpen=false;
      this.syncToolbelt(this.toolsVisible);
    }
    this.lookPreview.hit(toolbeltId);
    if(name==='appearance'||name==='video'){
      if(this.active)this.leave();
      this.settings.open(name);
      return;
    }
    this.settings.close(false);
    if(name==='open'){
      if(this.tablePresented)this.leave();
      else if(this.active)this.activateTool('resumeTable');
      else this.enter();
    }
    else{
      const focused=this.document.activeElement;
      this.activateTool(name);
      if(this.document.activeElement===focused&&this.hud.currentFocus()?.surfaceId===toolbeltId)this.focusWorld();
    }
  }

  focusWorld(){
    this.canvas.tabIndex=-1;
    this.canvas.focus({preventScroll:true});
  }

  focusMap(){return this.hud.focusAccessibleControl(worldMapId,'close');}

  presentToolbelt(painted){
    const body=this.document.body;
    this.a11y.toggleAttribute('data-teleport-launcher',Boolean(!painted&&!this.layer.canRender&&this.toolGroup));
    const fallingBack=!painted&&this.pendingToolFocus==='topics';
    if(fallingBack)this.pendingToolFocus=null;
    if(body.hasAttribute('data-a2ui-toolbelt')===painted&&!fallingBack)return;
    const launcher=this.document.getElementById('topics-open');
    const focused=this.document.activeElement;
    const transferFocus=painted?focused===launcher:this.topicLauncherFocused()||
      (fallingBack&&(focused===body||focused===this.canvas));
    body.toggleAttribute('data-a2ui-toolbelt',painted);
    if(!transferFocus)return;
    if(painted){
      if(!this.focusTool('topics'))this.focusWorld();
    }else{
      launcher.focus({preventScroll:true});
      if(this.document.activeElement!==launcher)this.focusWorld();
    }
  }

  topicLauncherFocused(){
    if(!this.hud?.ownsAccessibleInput(this.document.activeElement))return false;
    const focus=this.hud.currentFocus();
    return focus?.surfaceId===toolbeltId&&focus.instanceId==='topics';
  }

  restoreTopicsFocus(){
    if(!this.layer.canRender)return false;
    return this.focusTool('topics')||this.focusTool('topics',{afterPaint:true});
  }

  focusTool(name,{afterPaint=false}={}){
    if(afterPaint){
      this.pendingToolFocus=name;
      return true;
    }
    const visible=this.toolLayout?.rows.some(row=>row.ids.includes(name));
    const target=visible?name:!this.toolAvailability?.toggle.pressed?'toggle':this.toolOverflow?'more':name;
    return this.hud.focusAccessibleControl(toolbeltId,target);
  }

  observeToolViewport(){
    const view=this.document.defaultView,signal=this.events.signal;
    const invalidate=()=>{
      if(signal.aborted)return;
      this.cachedToolViewport=null;
      this.layer.invalidate();
    };
    const contentResize=new view.ResizeObserver(invalidate);
    contentResize.observe(this.canvas);
    contentResize.observe(this.toolInset);
    // The probe uses border-box sizing. A padding change can affect
    // either the inner size or the outer size, depending on its axis.
    const insetResize=new view.ResizeObserver(invalidate);
    insetResize.observe(this.toolInset,{box:'border-box'});
    let orientationFrame=0;
    const orientationChanged=()=>{
      invalidate();
      view.cancelAnimationFrame(orientationFrame);
      // The safe-area environment can settle after the rotation event.
      orientationFrame=view.requestAnimationFrame(invalidate);
    };
    signal.addEventListener('abort',()=>{
      contentResize.disconnect();
      insetResize.disconnect();
      view.cancelAnimationFrame(orientationFrame);
    },{once:true});
    // Left and right safe areas can swap without changing their sum.
    if(view.screen.orientation?.addEventListener)
      view.screen.orientation.addEventListener('change',orientationChanged,{signal});
    else view.addEventListener('orientationchange',orientationChanged,{signal});
  }

  toolViewport(){
    const {clientWidth:width,clientHeight:height}=this.canvas;
    const cached=this.cachedToolViewport;
    // A consumer can run in the same frame before ResizeObserver delivery.
    if(cached?.width!==width||cached.height!==height){
      const style=this.document.defaultView.getComputedStyle(this.toolInset);
      const insets={left:parseFloat(style.paddingLeft),right:parseFloat(style.paddingRight),
        top:parseFloat(style.paddingTop),bottom:parseFloat(style.height)};
      this.cachedToolViewport={width,height,insets};
    }
    return this.cachedToolViewport;
  }

  toolInsets(){return this.toolViewport().insets;}

  conversationDockSpan(){
    const panel=this.document.getElementById('conversation-panel');
    if(panel.hidden)return null;
    const {width,height,insets:{left,right,bottom}}=this.toolViewport();
    if(panel.dataset.travelLane==='side'){
      const edge=parseFloat(panel.style.getPropertyValue('--conversation-travel-edge'));
      return Number.isFinite(edge)?{start:left,end:edge}:null;
    }
    if(width<720)return null;
    const display=panel.getBoundingClientRect(),canvas=this.canvas.getBoundingClientRect();
    const dockZone=(2*toolRowHeight+toolPadding)*toolScale;
    if(display.bottom-canvas.top<=height-bottom-dockZone||display.top-canvas.top>=height-bottom)return null;
    const before=Math.max(left,Math.min(width-right,display.left-canvas.left));
    const after=Math.min(width-right,Math.max(left,display.right-canvas.left));
    const gapLeft=before-left,gapRight=width-right-after;
    if(Math.max(gapLeft,gapRight)<220)return null;
    return gapLeft>=gapRight?{start:left,end:before}:{start:after,end:width-right};
  }

  conversationTravelInsets(){
    const viewport=this.toolViewport();
    const {insets}=viewport;
    const movementReady=Boolean(this.toolGroup&&this.toolLayout)&&!this.webgl.getContext().isContextLost();
    const dockClearance=this.usesCockpitDocks(viewport)?21:0;
    const dockHeight=this.toolLayout?(this.toolLayout.height+dockBottomMargin)*this.toolLayout.scale:0;
    const dockBottom=Math.ceil(insets.bottom+dockClearance+dockHeight+8);
    return {...insets,movementReady,dockBottom,travelBottom:Math.ceil(dockBottom+.64*conversationMovementScale+18)};
  }

  compactDock(){
    const {clientWidth:width,clientHeight:height}=this.canvas;
    this.dockCompact=width>height&&height<(this.dockCompact?512:496);
    return this.dockCompact;
  }

  compactTouch(){
    if(!this.coarsePointer.matches||!this.document.defaultView.navigator.maxTouchPoints)return null;
    const {clientWidth:width,clientHeight:height}=this.canvas;
    if(width>height&&height<496)return 'landscape';
    if(width<=480&&width<height)return 'portrait';
    return null;
  }

  landscapeGrip(){
    const {clientWidth:width,clientHeight:height}=this.canvas;
    const fitShortTable=this.active?Math.max(98,(height-190)/1.21):137;
    return Math.min(137,Math.max(112,width*.205),fitShortTable);
  }

  syncToolbelt(visible){
    this.toolsVisible=visible;
    if(!visible){
      this.document.body.removeAttribute('data-native-settings-available');
      this.toolOverflow=this.toolOverflowOpen=false;
      this.toolAvailability=null;
      if(this.toolGroup){
        this.send('deleteSurface',{},toolbeltId);
        this.toolGroup=null;
        this.toolSignature=null;
        this.toolLayoutKey=null;
        this.toolScope++;
      }
      return;
    }
    const tools=this.toolState();
    tools.more={visible:false};
    const {left,right}=this.toolInsets();
    const touch=this.compactTouch(),shortLandscape=touch==='landscape'&&
      this.document.getElementById('conversation-panel').hidden;
    const compact=this.compactDock();
    const touchDevice=this.document.defaultView.navigator.maxTouchPoints>0;
    const scale=compact&&!touchDevice?248:toolScale;
    if(tools.fullscreen)tools.fullscreen.visible=shortLandscape&&tools.fullscreen.visible;
    const dockSpan=this.conversationDockSpan();
    const iconOnly=Boolean(touch)||touchDevice&&(compact||this.canvas.clientWidth<=600||Boolean(dockSpan));
    const gap=iconOnly?touchToolGap:toolGap;
    const appearance={compact,iconOnly,shortLandscape,gap,scale};
    const maxDockWidth=this.lookPreview.stylesDock?720:670;
    const minimum=touchDevice?Math.max(150,...toolNames.filter(id=>tools[id]?.visible)
      .map(id=>pixelsForTool(id,appearance))):150;
    const usable=dockSpan?dockSpan.end-dockSpan.start-12:this.canvas.clientWidth-left-right;
    const fit=reserve=>(usable-reserve)*toolScale/scale-toolPadding*toolScale;
    const gapPx=gap*toolScale;
    const corners=2*(.8*this.landscapeGrip()+10);
    const centralWidth=Math.min(maxDockWidth,fit(corners));
    const sideGrips=shortLandscape&&this.movementGroups.size>0&&centralWidth>=2*iconToolPixels+gapPx;
    const available=Math.min(maxDockWidth,fit(0));
    const maxWidth=sideGrips?centralWidth:available;
    if(available<minimum){this.syncToolbelt(false);return;}
    const fullLayout=layoutTools(tools,maxWidth,{...appearance,sideGrips});
    this.toolOverflow=sideGrips&&fullLayout.rows.length>1;
    const overflowViewport=this.canvas.clientWidth;
    if(!this.toolOverflow||this.overflowViewport!==overflowViewport)this.toolOverflowOpen=false;
    this.overflowViewport=overflowViewport;

    let layout=fullLayout;
    if(this.toolOverflow){
      tools.more={label:'Más',visible:true,pressed:this.toolOverflowOpen};
      if(this.toolOverflowOpen){
        layout=layoutTools(tools,available,{...appearance,sideGrips:false});
      }else{
        let budget=maxWidth-iconToolPixels-pixelsForTool('toggle',appearance)-gapPx;
        const visible=new Set(['toggle','more']);
        for(const id of toolPriority){
          const cost=pixelsForTool(id,appearance)+gapPx;
          if(tools[id]?.visible&&cost<=budget){
            visible.add(id);
            budget-=cost;
          }
        }
        const primary=Object.fromEntries(Object.entries(tools).filter(([id])=>visible.has(id)));
        layout=layoutTools(primary,maxWidth,{...appearance,sideGrips});
      }
    }
    this.toolDockSpan=dockSpan;
    this.toolAvailability=tools;
    this.document.body.toggleAttribute('data-native-settings-available',this.layer.canRender);
    if(!this.toolGroup)this.send('createSurface',{catalogId:spatialHudCatalog.id},toolbeltId);

    const layoutKey=JSON.stringify(layout);
    let priorFocus;
    if(this.toolLayoutKey!==layoutKey){
      if(this.ownsAccessibleInput(this.document.activeElement))priorFocus=this.hud.currentFocus();
      if(this.toolLayoutKey)this.lookPreview.redock(toolbeltId);
      this.toolLayoutKey=layoutKey;
      this.toolLayout=layout;
      this.send('updateComponents',{components:toolComponents(layout)},toolbeltId);
    }
    const value={scope:this.toolScope};
    for(const id of toolNames){
      const item=tools[id];
      value[id+'Disabled']=Boolean(item?.disabled);
      value[id+'Pressed']=item?.pressed??false;
      value[id+'Label']=item?.label??'';
    }
    const signature=JSON.stringify(value);
    if(signature!==this.toolSignature){
      this.toolSignature=signature;
      this.send('updateDataModel',{value},toolbeltId);
    }
    if(priorFocus?.surfaceId===toolbeltId&&!this.focusTool(priorFocus.instanceId))this.focusTool('talk');
  }

  update(blocked,toolsVisible,quietTouch=false){
    this.blocked=blocked;
    this.quietTouch=quietTouch;
    this.document.body.toggleAttribute('data-touch-moving',quietTouch);
    const available=!blocked&&this.table.available;
    if(!available&&this.active)this.leave();
    else if(!this.active)this.setMode(available?'enter':null);
    if(this.active)this.sync();
    if(!toolsVisible)this.settings.close(false);
    this.settings.sync();
    this.syncToolbelt(toolsVisible);
    const appearance=hudAppearanceKey(this.document);
    if(this.appearance!==appearance){
      this.appearance=appearance;
      const style=readHudAppearance(this.document);
      this.hud.setPalette(style.defaultWorldPalette?undefined:style.palette);
      this.layer.invalidate();
    }
  }

  syncMapRendererAvailability(available){
    if(!this.map?.setRendererAvailable(available)||!this.hud)return;
    this.syncSettingsInput(false);
    this.hud.update();
  }

  syncSettingsInput(focusMapOnEntry=true){
    const scope=this.teleport.group?teleportHudId:this.beacon.viewerGroup?beaconViewerId:this.activity.owner()?.native?activityHudId:this.visit.indexActive?exhibitionHudId:
      this.visit.viewerGroup?visitHudId:this.topics.opened?topicHudId:this.settings.group?settingsId:null;
    const mapTakesFocus=this.mapPresented&&(this.workspace?.compact()||this.map.compact);
    const focusedSurface=scope||(mapTakesFocus?worldMapId:null);
    const mapOwnsDock=focusedSurface===worldMapId&&this.map.layout==='portrait-short';
    const moveDockFocus=mapOwnsDock&&!this.mapOwnsDock&&this.hud.currentFocus()?.surfaceId===toolbeltId;
    const hideDock=mapOwnsDock||focusedSurface===topicHudId&&this.compactTopicsOpen;
    if(this.toolGroup&&this.toolGroup.visible===hideDock){
      this.toolGroup.visible=!hideDock;
      this.layer.invalidate();
    }
    if(focusedSurface===this.modalScope&&mapOwnsDock===this.mapOwnsDock)return;
    const enteringMap=focusedSurface===worldMapId&&this.modalScope!==worldMapId;
    if(this.windows.drag?.id===worldMapId)this.windows.cancelDrag();
    this.modalScope=focusedSurface;
    this.mapOwnsDock=mapOwnsDock;
    this.document.body.toggleAttribute('data-compact-map',mapOwnsDock);
    this.hud.setInteractionScope(focusedSurface?{
      surfaceIds:focusedSurface===teleportHudId?[teleportHudId,teleportViewId,toolbeltId,worldMapId]:
        !mapOwnsDock&&[worldMapId,settingsId].includes(focusedSurface)?[focusedSurface,toolbeltId]:[focusedSurface],
      blockOutside:true,
    }:undefined);
    if(focusMapOnEntry&&!this.map.waitingForPaint&&(moveDockFocus||enteringMap)&&!this.map.panel.contains(this.document.activeElement))
      this.hud.focusAccessibleControl(worldMapId,'close');
  }

  updateBearing(visible){
    if(!visible){this.map.updateBearing(false);return;}
    const {width,insets:{left,right}}=this.toolViewport();
    this.map.updateBearing(width-left-right>=218);
  }

  syncMovement(visible,lane='',vertical=false){
    if(!visible||this.movementLane!==lane){
      this.movementPresented=false;
      for(const id of this.movementGroups.keys())this.send('deleteSurface',{},id);
      this.movementGroups.clear();
      this.presentMovement(null);
      this.movementLane=lane;
      if(!visible)return;
    }
    if(this.movementVertical!==vertical){
      for(const id of [movementJump,movementDown]){
        if(this.movementGroups.has(id))this.send('deleteSurface',{},id);
        this.movementGroups.delete(id);
      }
      this.movementVertical=vertical;
    }
    for(const [id,label,component,width,axis] of movementPanels(vertical)){
      if(this.movementGroups.has(id))continue;
      this.send('createSurface',{catalogId:spatialHudCatalog.id},id);
      this.send('updateComponents',{components:[
        {id:'root',component:'HudPanel',width,chrome:'none',children:['control']},
        {id:'control',component,label,...(component==='HudJump'?{iconOnly:id!==movementDown||vertical}:{}),...(axis?{vertical:axis}:{})},
      ]},id);
    }
  }

  settingsKey(event){
    if(this.beacon.viewerPresented)return this.beacon.key(event,this.hud);
    const history=this.activity.owner();
    const visit=this.visit.indexActive||this.visit.viewerActive;
    const surface=this.teleport.group?teleportHudId:history?.native?activityHudId:this.visit.indexActive?exhibitionHudId:visit?visitHudId:this.topics.opened?topicHudId:settingsId;
    if(event.defaultPrevented)return false;
    if(this.teleport.group){
      if(this.teleport.fallback){
        if(event.key==='Escape'){if(!event.repeat)this.teleport.close();return true;}
        if(event.key==='Tab'){
          const controls=[...this.a11y.querySelectorAll('[aria-label="Teletransporte"] button:not(:disabled)')];
          if(!controls.length)return true;
          const index=controls.indexOf(this.document.activeElement);
          controls[index<0?(event.shiftKey?controls.length-1:0):
            (index+(event.shiftKey?-1:1)+controls.length)%controls.length]?.focus();
          return true;
        }
        if(event.target?.closest?.('[aria-label="Teletransporte"] button')&&
            (event.key==='Enter'||event.key===' '))return event.repeat;
        return movement.has(event.code);
      }
      if(this.worktableNavigation.escape(this.teleportWorkspace,event,()=>this.teleport.close()))return true;
      if(event.key==='Escape'){if(!event.repeat)this.teleport.close();return true;}
      if(this.teleportMode==='workspace'&&!(event.code==='Space'&&this.ownsAccessibleInput(event.target))&&
         this.teleportWorkspace.key(event,true))return true;
      // Both the physical instrument and the persistent view controls take part in tab order.
      if(event.key==='Tab'){
        const controls=[...this.a11y.querySelectorAll('button:not(:disabled)')];
        const index=controls.indexOf(this.document.activeElement);
        const next=index<0?(event.shiftKey?controls.length-1:0):
          (index+(event.shiftKey?-1:1)+controls.length)%controls.length;
        controls[next]?.focus({preventScroll:true});
        return true;
      }
      const focused=this.hud.currentFocus()?.surfaceId===teleportViewId?teleportViewId:teleportHudId;
      return this.hud.handleKey(event,{surfaceId:focused})||movement.has(event.code);
    }
    if((history?.native||visit)&&!this.ownsAccessibleInput(event.target)&&
      event.target?.closest?.('input,textarea,button,select,[contenteditable]')){
      if(event.key==='Escape'){if(visit)this.visit.close();else history.close();return true;}
      return false;
    }
    if(this.windows.key(surface,event))return true;
    if(event.key==='Escape'&&(event.repeat||this.hud.dismissChoice(surface))){
      this.layer.invalidate();
      return true;
    }
    if(event.repeat&&(event.key==='Enter'||event.key===' '))return true;
    if(event.key==='Tab'){
      const active=this.document.activeElement;
      const group=this.ownsAccessibleInput(active)&&active.closest('[role="group"]');
      if(group){
        const controls=Array.from(group.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled)'));
        const current=controls.indexOf(active);
        if(surface===visitHudId&&!event.shiftKey&&current===controls.length-1&&!this.visit.owner()?.frame?.inert){
          this.visit.owner()?.frame?.focus();
          return true;
        }
        const next=(current+(event.shiftKey?-1:1)+controls.length)%controls.length;
        controls[next]?.focus({preventScroll:true});
      }else this.hud.focusAccessibleControl(surface,surface===visitHudId?'walk':'close');
      return true;
    }
    const handled=this.hud.handleKey(event,{surfaceId:surface});
    if(event.key==='Escape'){
      if(!handled||!this.hud.currentFocus()){
        if(this.teleport.group)this.teleport.close();else if(visit)this.visit.close();else if(history?.native)history.close();else if(this.topics.opened)this.topics.close();else this.settings.close();
      }
      return true;
    }
    if(event.target?.closest?.('input,textarea,select,[contenteditable]'))return false;
    return handled||(!event.altKey&&!event.metaKey&&!event.ctrlKey&&movement.has(event.code));
  }

  key(event){
    const scope=this.hud.currentFocus()?.surfaceId??(this.mapPresented?worldMapId:this.tablePresented?surfaceId:null);
    if(this.windows.key(scope,event))return true;
    if(this.toolOverflowOpen&&event.key==='Escape'&&!event.defaultPrevented&&!this.modalScope&&
      !this.document.pointerLockElement&&this.document.getElementById('conversation-panel').hidden&&
      (scope===toolbeltId||event.target===this.canvas||event.target===this.document.body)){
      this.toolOverflowOpen=false;
      this.syncToolbelt(true);
      this.focusTool('more');
      return true;
    }
    if(event.key==='Escape'&&!event.defaultPrevented&&(this.mapPresented||this.tablePresented)){
      const menuSurface=this.mapPresented&&(!this.tablePresented||scope===worldMapId||this.workspace?.foreground()==='map')?worldMapId:surfaceId;
      if(event.repeat||this.hud.dismissChoice(menuSurface)){
        this.layer.invalidate();
        return true;
      }
    }
    if(this.mapPresented&&event.key==='Escape'&&!event.defaultPrevented&&
      (!this.tablePresented||scope===worldMapId||this.workspace?.foreground()==='map')){this.map.close();return true;}
    if(this.tablePresented&&this.worktableNavigation.escape(this.fixedNavigation,event,()=>this.leave()))return true;
    if(this.tablePresented&&this.table===this.collectionTable&&!this.worktablePainted)return false;
    if(this.creation.isFocused()&&event.key==='Escape'&&!event.defaultPrevented&&this.creation.cancel())return true;
    if(this.ownsAccessibleInput(event.target)){
      if(!event.defaultPrevented&&!event.isComposing&&!event.altKey&&!event.ctrlKey&&!event.metaKey&&
        (event.key==='Enter'||event.key===' ')&&this.topicLauncherFocused()){
        if(!event.repeat)event.target.click();
        return true;
      }
      return event.repeat&&(event.key==='Enter'||event.key===' ')&&this.hud.currentFocus()?.surfaceId===doorPromptId;
    }
    const modifier=event.altKey||event.metaKey||event.ctrlKey;
    if(!this.tablePresented){
      return this.mode==='enter'&&!modifier&&event.key==='Tab'&&!event.shiftKey&&
        (event.target===this.document.body||event.target===this.canvas)&&this.focusTool('open');
    }
    if(['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','AltLeft','AltRight','ControlLeft','ControlRight','KeyR'].includes(event.code))
      return false;
    return this.hud.handleKey(event,{surfaceId});
  }

  useNearbyTable(event){
    if(!this.nearbyTableAvailable||event.code!=='KeyE'||event.repeat||event.isComposing||
      event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||
      event.composedPath().some(target=>target.matches?.('input,textarea,button,summary,select,[contenteditable]')))return false;
    return this.enter();
  }

  usesCockpitDocks({width,height}){
    return Boolean(this.fineInput?.matches&&width>=900&&height>=540);
  }

  place(group,key,viewport,x,y,scale){
    if(!group||scale<=0)return;
    const resizable=floatingWindows.get(group.name);
    if(resizable!==undefined)({x,y,scale}=this.windows.place(group.name,viewport,this.hud.getSurfaceBounds(group.name),{x,y,scale},
      resizable&&!(key==='mapPlacement'&&this.map.landscape)));
    const pixelRatio=this.layer.pixelRatio;
    const dock=this.usesCockpitDocks(viewport)?cockpitDocks[key]:null;
    const bounds=dock?this.hud.getSurfaceBounds(group.name):null;
    const compactText=(key==='toolPlacement'&&this.toolLayout?.compact)||
      (key==='doorPlacement'&&this.door.compact);
    const characterControls=key==='workPlacement'&&this.active&&this.table!==this.collectionTable;
    const compactSettings=key==='settingsPlacement'&&scale<145;
    const crouchLabel=key==='descendPlacement'&&!this.movementVertical;
    const fontSize=crouchLabel?Math.max(8,Math.min(10,Math.floor(scale*.064))):key==='pendingBookPlacement'?20:
      compactSettings||characterControls&&this.compactCharacterTable?13:
      characterControls&&viewport.width<=420?13:compactText?12:viewport.placementVariant==='portrait'?14:15;
    const signature=[viewport.width,viewport.height,x,y,scale,pixelRatio,fontSize,dock?.depth,
      bounds?.left,bounds?.right,bounds?.top,bounds?.bottom].join(':');
    if(this[key]?.group===group&&this[key].signature===signature)return;
    placeHudInViewport(group,this.camera,{...viewport,x,y,pixelsPerUnit:scale,depth:dock?.depth??1});
    if(bounds){
      const cx=dock.anchor===-1?bounds.left:(bounds.left+bounds.right)/2;
      const cy=(bounds.top+bounds.bottom)/2;
      group.matrix.multiply(new Matrix4().makeTranslation(cx,cy,0))
        .multiply(new Matrix4().makeRotationX(dock.x)).multiply(new Matrix4().makeRotationY(dock.y))
        .multiply(new Matrix4().makeTranslation(-cx,-cy,0));
      group.matrixWorldNeedsUpdate=true;
    }
    this.hud.setTextDensity(group.name,{cssPixelsPerUnit:Math.round(scale*(bounds?1.12:1)),pixelRatio,
      fontSize});
    this[key]={group,signature};
    this.layer.invalidate();
  }

  toolBounds(name){
    if(!this.toolGroup||this.toolPlacement?.group!==this.toolGroup)return null;
    return this.hud.getControlViewportBounds?.(toolbeltId,name,this.camera,this.canvas.getBoundingClientRect())??null;
  }

  mapBounds(name){
    return this.hud.getControlViewportBounds?.(worldMapId,name,this.camera,this.canvas.getBoundingClientRect())??null;
  }

  beginPassage(){
    if(this.passage.active)return;
    this.releaseFlag.fallback();
    this.priorInert??=this.a11y.inert;
    this.a11y.inert=true;
    try{
      this.passage.begin();
      this.windows.cancelDrag();
      for(const pointer of this.capturedPointers){
        if(this.canvas.hasPointerCapture(pointer))this.canvas.releasePointerCapture(pointer);
      }
      this.syncMovement(false);
      if(this.document.pointerLockElement===this.canvas)this.document.exitPointerLock();
    }catch(error){
      this.passage.fallback(true);
      console.error('Could not open passage HUD',error);
    }
  }

  drawPassage(){
    this.beginPassage();
    this.visit.present({painted:false});
    this.passage.draw();
  }

  endPassage(){
    try{this.passage.end();}
    finally{
      if(this.priorInert!==undefined)this.a11y.inert=this.priorInert;
      this.priorInert=undefined;
    }
  }

  get nearbyBeaconAvailable(){
    return !this.active&&!this.map.group&&!this.settings.group&&!this.modalScope&&!this.visit.openViewer&&
      !this.document.querySelector('dialog[open],#conversation-panel:not([hidden]),.room-transition #beacon-station');
  }

  get compactTopicLayout(){
    const {clientWidth:width,clientHeight:height}=this.canvas;
    return width<=480&&width<height;
  }

  compactTopicsFit({left,right,top,bottom}=this.toolInsets()){
    const {clientWidth:width,clientHeight:height}=this.canvas;
    return (compactTopicHudWidth+.12)*compactTopicScale+16<=width-left-right&&compactTopicHeight+20<=height-top-bottom;
  }

  get compactTopicsOpen(){return this.topics.opened&&this.compactTopicLayout&&this.compactTopicsFit();}

  canOpenTopics(){
    return Boolean(this.layer.overlay&&!this.layer.lost&&!this.active&&!this.modalScope&&!this.map.group&&
      this.document.getElementById('conversation-panel').hidden&&this.canvas.clientWidth>=340&&this.canvas.clientHeight>=370&&
      (!this.compactTopicLayout||this.compactTopicsFit()));
  }

  draw(additional){
    this.windows.begin();
    this.syncMapRendererAvailability(this.layer.canRender);
    this.inspectionLayout=null;
    this.activity.update();this.visit.update();
    this.beacon.update(this.nearbyBeaconAvailable);
    const {clientWidth:width,clientHeight:height}=this.canvas;
    const {left,right,top,bottom}=this.toolInsets();
    const compactTopics=this.compactTopicLayout;
    this.topics.update(compactTopics);
    this.syncSettingsInput();
    const flagSlot=this.releaseFlag.update(this.layer.canRender&&!this.modalScope&&
      !this.document.body.hasAttribute('data-world-starting')&&!this.document.querySelector('dialog[open]'));
    const recoveryTop=Math.max(top+100,width<700?146:152);
    const recoveryReserve=bottom+Math.max(88,(this.toolLayout?.height??0)*toolScale+20);
    const outside=!this.document.body.classList.contains('inside-house')&&!this.document.body.classList.contains('room-transition');
    const screenClear=!this.webgl.getContext().isContextLost()&&!this.modalScope&&!this.active&&!this.collection.group&&!this.map.group&&
      !this.document.querySelector('dialog[open],#conversation-panel:not([hidden])');
    this.recovery.update({visible:outside&&screenClear,width:width-left-right-36,maxHeight:height-recoveryTop-recoveryReserve});
    const createTop=Math.max(top+99,width<700?145:135);
    const createClear=outside&&!this.quietTouch&&!this.modalScope&&!this.active&&!this.map.group&&!this.collection.group&&!this.recovery.group&&
      !this.webgl.getContext().isContextLost()&&!this.document.querySelector(
        'dialog[open],#signal-editor:not([hidden]),#conversation-panel:not([hidden]),#content-visit:not([hidden]):not(.is-walking)');
    this.creation.update({visible:createClear,width:width-left-right-40,maxHeight:height-createTop-recoveryReserve});
    if(!flagSlot&&!this.topics.group&&!this.visit.indexGroup&&!this.visit.viewerGroup&&!this.activity.group&&!this.teleport.group&&!this.toolGroup&&!this.group&&!this.map.group&&!this.map.bearingGroup&&!this.door.group&&!this.collection.group&&!this.settings.group&&!this.diagnostics.group&&!this.pending.toolGroup&&!this.pending.bookGroup&&!this.status.noticeGroup&&!this.status.controlsGroup&&!this.recovery.group&&!this.creation.group&&!this.beacon.stationGroup&&!this.beacon.viewerGroup&&!this.movementGroups.size&&!additional){
      this.releaseHudOverrides();
      this.presentToolbelt(false);
      this.windows.end();
      this.layer.hide();
      return;
    }
    if(!width||!height){this.presentWorktable(false,true);this.presentTeleport(false);this.releaseHudOverrides();this.windows.end();return;}
    const viewport={width,height};
    this.actionWheel.layout(viewport);
    if(this.cockpit&&this.camera.aspect!==width/height){
      this.camera.aspect=width/height;
      this.camera.updateProjectionMatrix();
      this.layer.invalidate();
    }
    let wideReview=false;
    if(this.group&&this.active&&this.table!==this.collectionTable){
      const short=this.compactCharacterTable;
      wideReview=this.table.setLayout?.(width,height,short)===false;
      this.hud.setChoicePresentation(surfaceId,short?'overlay':'inline');
      this.hud.setChoicePageSize(surfaceId,short?(height<300?1:2):undefined);
    }
    const chat=this.document.getElementById('conversation-panel');
    const splitMap=this.mapPresented&&!this.mapOwnsDock&&(this.tablePresented||!chat.hidden)&&!this.workspace?.compact();
    const chatRect=chat.hidden?null:chat.getBoundingClientRect();
    const canvasLeft=this.canvas.getBoundingClientRect().left;
    const before=chatRect?chatRect.left-canvasLeft:width-right;
    const after=chatRect?chatRect.right-canvasLeft:left;
    const sharedSpace=before-left>=width-right-after?{start:left,end:before}:{start:after,end:width-right};
    const mapWidth=splitMap?Math.min(284,(sharedSpace.end-sharedSpace.start)*.40):0;
    const conversationSpan=this.group&&this.tablePresented&&chatRect&&!this.workspace?.compact()
      ?{start:sharedSpace.start+mapWidth,end:sharedSpace.end}:null;
    if(this.group&&this.group.visible!==this.tablePresented){
      this.group.visible=this.tablePresented;
      if(!this.tablePresented)this.hud.dismissChoice(surfaceId);
      this.workLayoutDirty=true;
      this.layer.invalidate();
    }
    if(conversationSpan){
      const bounds=this.hud.getSurfaceBounds(surfaceId);
      if(bounds){
        const workTop=Math.max(top+58,height<520?54:95);
        const scale=Math.max(1,Math.min(170,(conversationSpan.end-conversationSpan.start-28)/(bounds.right-bounds.left),
          (height-workTop-bottom-74)/(bounds.top-bounds.bottom)));
        const insets={left:conversationSpan.start,right:width-conversationSpan.end,top,bottom};
        this.place(this.group,'workPlacement',{...viewport,insets},
          conversationSpan.end-14-bounds.right*scale,workTop+bounds.top*scale,scale);
      }
    }else if(this.group&&this.active&&this.table===this.collectionTable&&this.workPortrait){
      if(this.workLayoutDirty){this.hud.update();this.workLayoutDirty=false;}
      const bounds=this.hud.getSurfaceBounds(surfaceId);
      if(bounds){
        const bandTop=Math.max(top+78,88);
        const panelHeight=bounds.top-bounds.bottom;
        const modelReserve=Math.max(bottom+156,Math.round(height*.53));
        // Prefer a readable panel when the soft keyboard or split view shortens the viewport.
        const bandBottom=Math.min(modelReserve,Math.max(bottom,height-bandTop-16-panelHeight*180));
        const insets={left,right,top:bandTop,bottom:bandBottom};
        const scale=Math.max(1,Math.min(toolScale,(width-left-right-16)/(bounds.right-bounds.left),
          (height-bandTop-bandBottom-16)/panelHeight));
        this.place(this.group,'workPlacement',{...viewport,insets,placementVariant:'portrait'},
          (width+left-right-(bounds.left+bounds.right)*scale)/2,bandTop+8+bounds.top*scale,scale);
      }
    }else if(this.group&&this.workCompact){
      if(this.workLayoutDirty){this.hud.update();this.workLayoutDirty=false;}
      const reservedBottom=bottom+1.21*this.landscapeGrip()+6;
      const insets={left:left+(width-left-right)*.44,right,top,bottom:reservedBottom};
      const scale=Math.max(1,Math.min(206,(width-insets.left-right-16)/(compactWorkWidth+.12),
        (height-top-reservedBottom-18)/(this.workLow?.86:1.06)));
      this.place(this.group,'workPlacement',{...viewport,insets},
        width-right-8-scale*(compactWorkWidth+.12)/2,top+10,scale);
    }else if(this.group&&wideReview){
      const bounds=this.hud.getSurfaceBounds(surfaceId);
      if(bounds){
        const workTop=Math.max(top+58,Math.round(height*.11));
        const scale=Math.min(169,(width-left-right)*.42/(bounds.right-bounds.left),
          (height-workTop-bottom-74)/(bounds.top-bounds.bottom));
        this.place(this.group,'workPlacement',viewport,width-right-16-bounds.right*scale,workTop+bounds.top*scale,scale);
      }
    }else if(this.group&&this.compactCharacterTable){
      const insets={left:left+(width-left-right)*.36,right,top,bottom:bottom+1.21*this.landscapeGrip()+6};
      const center=(insets.left+width-right)/2;
      this.place(this.group,'workPlacement',{...viewport,insets},center,top+10,144);
    }else{
      const taller=this.lookPreview.name==='taller';
      const scale=taller?Math.min(170,(width-left-right-24)/2.46,(height-top-bottom-124)/1.9):
        Math.min(170,(width-24)/2.2,(height-124)/1.9);
      const workRight=taller?right+12+scale*1.23:14+scale*1.10;
      const workTop=(taller?top:0)+(height<520?54:95);
      this.place(this.group,'workPlacement',viewport,width-workRight,workTop,scale);
    }
    if(this.creation.group){
      const {scale,width:panelWidth}=this.creation.placement;
      const center=width<700?(width+left-right)/2:width-right-22-panelWidth*scale/2;
      this.place(this.creation.group,'creationPlacement',viewport,center,createTop,scale);
    }
    if(this.recovery.group){
      const {scale,width:panelWidth}=this.recovery.placement;
      this.place(this.recovery.group,'recoveryPlacement',viewport,left+18+panelWidth*scale/2,recoveryTop,scale);
    }
    let dockTop=height-bottom;
    if(this.toolGroup&&!this.mapOwnsDock){
      const {left,right,bottom}=this.toolInsets();
      const dockClearance=this.usesCockpitDocks(viewport)?21:0;
      const {compact,shortLandscape,sideGrips,scale:dockScale}=this.toolLayout;
      const lane=this.movementLane;
      const dockSpan=this.toolDockSpan;
      const barTop=height-bottom-dockClearance-(this.toolLayout.height+dockBottomMargin)*dockScale;
      const dockWidth=(this.toolLayout.width+toolPadding)*dockScale;
      const promptCompact=this.door.group?this.door.compact:compact;
      const promptWidth=this.door.width??compactDoorPromptWidth;
      const promptAnchor=this.door.anchor;
      const promptScale=Math.min(promptAnchor?138:promptCompact?dockScale:200,(width-left-right)/(promptWidth+toolPadding));
      const promptPlate=(promptWidth+toolPadding)*promptScale;
      const beside=!promptAnchor&&!shortLandscape&&this.door.group&&compact&&promptCompact&&this.toolLayout.rows.length===1&&
        dockWidth+promptPlate+8<=width-left-right;
      const barCenter=dockSpan?(dockSpan.start+dockSpan.end)/2:
        beside?width-right-dockWidth/2:(width+left-right)/2;
      this.place(this.toolGroup,'toolPlacement',viewport,barCenter,barTop,dockScale);
      dockTop=barTop-(this.hud.getSurfaceBounds(toolbeltId)?.top??0)*dockScale;
      const preferredScale=lane?conversationMovementScale:width<380?145:166;
      let movementScale=Math.min(preferredScale,Math.max(95,(barTop-48)/1.23));
      let movementTop=Math.max(34,barTop-1.23*movementScale-14);
      if(this.movementGroups.size&&sideGrips){
        const grip=this.landscapeGrip(),floor=height-bottom;
        const stickTop=floor-.70*grip,jumpTop=floor-.57*grip;
        const rightGrip=width-right-.34*grip;
        movementTop=jumpTop-.64*grip;
        this.place(this.movementGroups.get(movementStick),'stickPlacement',viewport,left+.40*grip,stickTop,grip);
        this.place(this.movementGroups.get(movementJump),'jumpPlacement',viewport,rightGrip,
          movementTop,grip);
        this.place(this.movementGroups.get(movementDown),'descendPlacement',viewport,rightGrip,jumpTop,grip);
      }else if(this.movementGroups.size){
        let jumpCenter=lane==='side'?left+180:width-right-.34*movementScale;
        let downCenter=jumpCenter;
        let lower=.57*movementScale;
        const work=this.active?this.windows.geometry.get(surfaceId)?.rect:null;
        if(work&&work.bottom+8>movementTop&&work.top<barTop&&
          work.right>jumpCenter-.34*movementScale&&work.left<jumpCenter+.34*movementScale){
          if(work.left>=left+1.64*movementScale+8){
            jumpCenter=downCenter=left+1.22*movementScale;
          }else{
            // Keep both vertical targets below the worktable sheet on a narrow screen.
            movementScale=Math.min(movementScale,(width-left-right)/2.2);
            movementTop=Math.max(34,barTop-.64*movementScale-14);
            lower=0;
            downCenter=width-right-.34*movementScale;
            jumpCenter=downCenter-.70*movementScale;
          }
        }
        this.place(this.movementGroups.get(movementStick),'stickPlacement',viewport,left+.40*movementScale,movementTop+lower,movementScale);
        this.place(this.movementGroups.get(movementJump),'jumpPlacement',viewport,jumpCenter,
          movementTop+.07*movementScale,movementScale);
        this.place(this.movementGroups.get(movementDown),'descendPlacement',viewport,downCenter,
          movementTop+.07*movementScale+lower,movementScale);
      }
      let fixedPromptTop=barTop;
      if(this.door.group){
        const besideFinal=beside&&barCenter-dockWidth/2+.01>=left+promptPlate+8;
        const hasTouch=this.document.defaultView.navigator.maxTouchPoints>0;
        const idleGap=promptCompact
          ? (hasTouch ? 138 : .24*promptScale+8)
          : (this.door.finePointer() ? 52 : 138);
        const promptGap=shortLandscape?.25*promptScale+9:this.movementGroups.size
          ? barTop-movementTop+(promptCompact ? .21*promptScale+9 : 51)
          : idleGap;
        const promptCenter=promptAnchor
          ? Math.max(left+promptPlate/2,Math.min(width-right-promptPlate/2,promptAnchor.x))
          : promptCompact&&!shortLandscape?left+promptPlate/2:(width+left-right)/2;
        fixedPromptTop=besideFinal?barTop:Math.max(36,barTop-promptGap);
        const promptTop=promptAnchor
          ? Math.max(top+76,Math.min(barTop-47,promptAnchor.y-29))
          : fixedPromptTop;
        this.place(this.door.group,'doorPlacement',viewport,promptCenter,promptTop,promptScale);
      }
      const noticeTop=this.movementGroups.size?Math.min(fixedPromptTop,movementTop):fixedPromptTop;
      const noticeOffset=Math.ceil(height-noticeTop+12)+'px';
      if(noticeOffset!==this.noticeOffset){
        this.noticeOffset=noticeOffset;
        this.document.body.style.setProperty('--holodeck-notice-bottom',noticeOffset);
      }
    }
    if(this.pending.toolGroup){
      const insets=this.toolInsets(),scale=Math.min(152,width*.29);
      this.place(this.pending.toolGroup,'pendingToolPlacement',viewport,insets.left+14+scale*.30,
        Math.max(insets.top,14),scale);
    }
    if(this.pending.bookGroup){
      const scale=Math.min(246,(width-32)/(pendingBookWidth+.24),(height-28)/1.65);
      const bounds=this.hud.getSurfaceBounds(pendingBookId);
      const panelHeight=(bounds?bounds.top-bounds.bottom:1.5)*scale;
      this.place(this.pending.bookGroup,'pendingBookPlacement',viewport,width/2,Math.max(14,(height-panelHeight)/2),scale);
    }
    if(this.status.noticeGroup){
      const {left,right}=this.toolInsets();
      const {lines,scale}=this.status.noticeLayout;
      const bottom=Number.parseFloat(this.noticeOffset)||100;
      this.place(this.status.noticeGroup,'noticePlacement',viewport,(width+left-right)/2,height-bottom-(.07+.188*lines.length)*scale,scale);
    }
    if(this.status.controlsGroup){
      const {right,top}=this.toolInsets(),scale=142;
      this.place(this.status.controlsGroup,'controlsPlacement',viewport,
        width-right-12-scale*(worldControlsWidth+.06)/2,Math.max(top,18),scale);
    }
    let instrumentTop=top;
    if(this.settings.group||this.map.group&&this.map.compact){
      const releaseHud=this.document.getElementById('release-hud')?.getBoundingClientRect();
      if(releaseHud)instrumentTop=Math.max(top,releaseHud.bottom-this.canvas.getBoundingClientRect().top);
    }
    if(this.map.group){
      if(this.mapPlacement?.group!==this.map.group||this.mapPlacement?.layout!==this.map.layout){
        this.hud.update();
        this.map.restoreLayoutFocus();
      }
      if(splitMap){
        const scale=Math.max(1,Math.min(220,(mapWidth-16)/1.28,(height-top-bottom-106)/1.82));
        this.place(this.map.group,'mapPlacement',{...viewport,insets:{left:sharedSpace.start,right:width-sharedSpace.start-mapWidth,top,bottom}},
          sharedSpace.start+mapWidth/2,Math.max(top+26,74),scale);
      }else if(this.map.compact){
        const view={...viewport,insets:{left,right,top:instrumentTop,bottom:height-dockTop},
          ...(!this.map.landscape?{placementVariant:'portrait'}:{})};
        const bounds=this.hud.getSurfaceBounds(worldMapId);
        if(bounds){
          const centerX=(width+left-right)/2,centerY=(instrumentTop+dockTop)/2;
          const {scale}=placeHudWindow(view,bounds,{x:centerX,y:centerY,scale:toolScale});
          this.place(this.map.group,'mapPlacement',view,centerX,centerY+(bounds.top+bounds.bottom)*scale/2,scale);
        }
      }else{
        const top=width<700&&height>=610?132:76;
        const scale=Math.min(250,(width-left-right)/1.28,Math.max(30,height-top-69)/1.82);
        this.place(this.map.group,'mapPlacement',viewport,width-right-scale*.64,top,scale);
      }
      if(this.mapPlacement?.group===this.map.group)this.mapPlacement.layout=this.map.layout;
    }
    if(this.map.peekGroup){
      const scale=90,margin=12;
      this.place(this.map.peekGroup,'peekPlacement',viewport,width-right-margin-scale*.49,
        Math.max(top,margin)+(height<500?0:98),scale);
    }
    if(this.map.bearingGroup){
      const {left,right}=this.toolInsets();
      const scale=Math.min(170,(width-left-right)/2.12);
      this.place(this.map.bearingGroup,'bearingPlacement',viewport,width-right-scale*1.06,width<700?116:74,scale);
    }
    if(this.collection.group){
      const {left,right,bottom}=this.toolInsets();
      const top=height<510?105:width<620?166:137;
      const reserve=bottom+(this.toolLayout?.height??0)*toolScale+60;
      const scale=Math.min(185,(width-left-right)/(collectionHudWidth+.12),Math.max(70,height-top-reserve)/1.42);
      this.place(this.collection.group,'collectionPlacement',viewport,left+scale*(collectionHudWidth+.06)/2,top,scale);
    }
    if(this.settings.group){
      const insets={left,right,top:instrumentTop,bottom:height-dockTop};
      const available=height-insets.top-insets.bottom;
      const pageSize=available<250?2:available<470?3:5;
      if(this.settingsPageSize!==pageSize||this.settingsPlacedGroup!==this.settings.group){
        this.settingsPageSize=pageSize;
        this.settingsPlacedGroup=this.settings.group;
        this.hud.setChoicePresentation(settingsId,pageSize<5?'overlay':'inline');
        this.hud.setChoicePageSize(settingsId,pageSize);
        this.hud.update();
      }
      const bounds=this.hud.getSurfaceBounds(settingsId);
      if(bounds){
        const view={...viewport,insets};
        const x=(width+left-right)/2;
        const centerY=instrumentTop+available/2;
        const {scale}=placeHudWindow(view,bounds,{x,y:centerY,scale:178});
        this.place(this.settings.group,'settingsPlacement',view,
          x,centerY+(bounds.top+bounds.bottom)*scale/2,scale);
      }
    }else this.settingsPlacedGroup=null;
    if(this.teleportViewGroup&&!this.teleportCompactOpening){
      const physical=this.teleport.physical;
      const scale=Math.min(205,(width-22)/2.84,physical?(height-24)*.27:Infinity);
      const panelY=physical?Math.max(12,top+8):Math.max(12,height-.38*scale);
      this.place(this.teleportViewGroup,'teleportViewPlacement',viewport,width/2,panelY,scale);
    }
    if(this.teleport.group&&this.teleportMode==='workspace'){
      this.teleportWorkspace.resize(width/height);
    }else if(this.teleport.group&&!this.teleportCompactOpening){
      const scale=Math.min(250,(width-32)/teleportHudWidth,(height-24)/2.16);
      const y=this.teleport.physical?height*.43:Math.max(16,(height-1.90*scale)/2);
      this.place(this.teleport.group,'teleportPlacement',viewport,width/2,y,scale);
    }
    let topicsPlaced=false;
    if(this.topics.group){
      this.hud.setChoicePresentation(topicHudId,compactTopics?'inline':'overlay');
      this.hud.setChoicePageSize(topicHudId,compactTopics||height<540?3:5);
      const availableHeight=height-top-bottom;
      const availableWidth=width-left-right;
      const scale=compactTopics?compactTopicScale:Math.min(170,(availableWidth-24)/topicHudWidth,(availableHeight-20)/1.98);
      const fits=compactTopics?this.compactTopicsFit({left,right,top,bottom}):scale>=128;
      if(fits){
        const y=compactTopics?top+(availableHeight-compactTopicHeight)/2:Math.max(top+10,(height-1.83*scale)/2);
        this.place(this.topics.group,'topicPlacement',viewport,(width+left-right)/2,y,scale);
        topicsPlaced=true;
      }else{
        this.topics.present(false);
        this.topics.update();this.syncSettingsInput();
      }
    }
    if(this.activity.group){
      const activityScale=Math.min(176,(width-24)/activityHudWidth,(height-24)/2.47);
      if(activityScale<92){
        this.activity.present(false,false);
        this.activity.update();this.syncSettingsInput();
      }else{
        this.place(this.activity.group,'activityPlacement',viewport,width/2,
          Math.max(12,(height-2.34*activityScale)/2),activityScale);
      }
    }
    if(this.visit.indexGroup){
      const indexScale=Math.min(185,(width-24)/exhibitionHudWidth,(height-24)/1.62);
      if(indexScale<92){
        this.visit.present({painted:false});
        this.visit.update();this.syncSettingsInput();
      }else this.place(this.visit.indexGroup,'exhibitPlacement',viewport,width/2,
        Math.max(12,(height-1.48*indexScale)/2),indexScale);
    }
    if(this.visit.viewerGroup){
      const panel=this.visit.owner().panel,rect=panel.getBoundingClientRect(),canvas=this.canvas.getBoundingClientRect();
      const viewerScale=Math.min(185,(rect.width-16)/visitHudWidth);
      if(viewerScale>=92&&rect.height>=220){
        this.place(this.visit.viewerGroup,'visitPlacement',viewport,rect.left-canvas.left+rect.width/2,rect.top-canvas.top+5,viewerScale);
        const bounds=this.hud.getSurfaceBounds(visitHudId);
        const reserve=Math.ceil(viewerScale*((bounds?.top??0)-(bounds?.bottom??-.5))+12)+'px';
        if(panel.style.getPropertyValue('--visit-hud-reserve')!==reserve)panel.style.setProperty('--visit-hud-reserve',reserve);
      }else this.visit.present({painted:false});
    }
    if(this.beacon.stationGroup){
      const scale=Math.min(164,(width-left-right-36)/(beaconStationWidth+.12));
      const offset=width<700?(this.coarsePointer.matches?200:86):139;
      this.place(this.beacon.stationGroup,'beaconStationPlacement',viewport,width-right-18-beaconStationWidth*scale/2,
        top+offset,scale);
    }
    let beaconViewerPlaced=false;
    if(this.beacon.viewerGroup&&this.layer.overlay&&!this.layer.lost){
      const panel=this.beacon.owner.panel;
      const rect=panel.getBoundingClientRect(),canvas=this.canvas.getBoundingClientRect();
      const scale=Math.min(170,(rect.width-22)/(beaconViewerWidth+.12));
      if(scale>=101&&rect.height>=245){
        this.place(this.beacon.viewerGroup,'beaconViewerPlacement',viewport,rect.left-canvas.left+rect.width/2,
          rect.top-canvas.top+12,scale);
        if(!this.hud.getSurfaceBounds(beaconViewerId))this.hud.update();
        const bounds=this.hud.getSurfaceBounds(beaconViewerId);
        if(bounds){
          panel.style.setProperty('--beacon-hud-reserve',Math.ceil((bounds.top-bounds.bottom)*scale+16)+'px');
          beaconViewerPlaced=true;
        }
      }
    }
    if(this.diagnostics.group){
      this.diagnostics.update();
      const scale=Math.min(166,(width-left-right-32)/(diagnosticsWidth+.08));
      this.place(this.diagnostics.group,'diagnosticsPlacement',viewport,left+16+diagnosticsWidth*scale/2,top+58,scale);
    }
    this.hud.update();
    if(flagSlot&&this.releaseFlag.group){
      const canvas=this.canvas.getBoundingClientRect();
      this.place(this.releaseFlag.group,'releaseFlagPlacement',viewport,flagSlot.left-canvas.left+flagSlot.width/2,
        flagSlot.top-canvas.top-1,290);
    }
    if(this.teleport.group&&this.teleportModels.animate(this.teleportMode==='workspace'?this.teleportWorkspace.camera:this.camera))this.layer.invalidate();
    if(this.teleportMode==='workspace')this.teleportWorkspace.place.updateMatrixWorld(true);
    this.windows.end();
    const work=this.windows.geometry.get(surfaceId)?.rect;
    if(work&&this.tablePresented&&this.table===this.collectionTable){
      this.inspectionLayout={width,height,left,right,top,bottom,work,dockTop,model:this.table.model,
        chat:chatRect&&{left:chatRect.left-canvasLeft,right:chatRect.right-canvasLeft,
          top:chatRect.top-this.canvas.getBoundingClientRect().top,
          bottom:chatRect.bottom-this.canvas.getBoundingClientRect().top}};
    }
    this.lookPreview.draw(worldControlsId,this.status.controlsGroup,this.hud.getSurfaceBounds(worldControlsId));
    if(this.cockpit||!this.lookPreview.name||this.document.body.dataset.hudTheme==='light')this.lookPreview.draw(worldMapId,this.map.group,this.hud.getSurfaceBounds(worldMapId));
    this.lookPreview.draw(toolbeltId,this.toolGroup,this.hud.getSurfaceBounds(toolbeltId));
    this.lookPreview.draw(pendingToolId,this.pending.toolGroup,this.hud.getSurfaceBounds(pendingToolId));
    this.lookPreview.draw(pendingBookId,this.pending.bookGroup,this.hud.getSurfaceBounds(pendingBookId));
    this.lookPreview.draw(topicHudId,this.topics.group,this.hud.getSurfaceBounds(topicHudId));
    this.lookPreview.draw(activityHudId,this.activity.group,this.hud.getSurfaceBounds(activityHudId));
    this.lookPreview.draw(exhibitionHudId,this.visit.indexGroup,this.hud.getSurfaceBounds(exhibitionHudId));
    this.lookPreview.draw(visitHudId,this.visit.viewerGroup,this.hud.getSurfaceBounds(visitHudId));
    this.lookPreview.draw(recoveryHudId,this.recovery.group,this.hud.getSurfaceBounds(recoveryHudId));
    this.lookPreview.draw(creationHudId,this.creation.group,this.hud.getSurfaceBounds(creationHudId));
    this.lookPreview.draw(worldNoticeId,this.status.noticeGroup,this.hud.getSurfaceBounds(worldNoticeId));
    this.lookPreview.draw(surfaceId,this.group,this.hud.getSurfaceBounds(surfaceId));
    if(!this.lookPreview.name||this.document.body.dataset.hudTheme==='light')this.lookPreview.draw(settingsId,this.settings.group,this.hud.getSurfaceBounds(settingsId));
    this.map.decoration();
    if(Boolean(additional)!==this.composingAdditional){
      this.composingAdditional=Boolean(additional);
      this.layer.invalidate();
    }
    let painted=false;
    try{painted=this.layer.draw(this.scene,this.camera,additional);}
    finally{
      const teleportSurface=this.teleport.physical?teleportViewId:teleportHudId;
      this.presentTeleport(Boolean(painted&&this.hud.getSurfaceBounds(teleportSurface)));
      this.presentWorktable(Boolean(painted&&this.table===this.collectionTable&&this.tablePresented&&
        this.group&&this.hud.getSurfaceBounds(surfaceId)),true);
      this.releaseFlag.paint(Boolean(painted&&flagSlot&&this.releaseFlag.group&&this.hud.getSurfaceBounds(releaseFlagId)));
      if(painted&&this.mapPresented&&this.hud.getSurfaceBounds(worldMapId))this.map.markPresented(true);
      else if(!this.layer.canRender||!this.map.presented)this.map.markPresented(false);
      this.map.markBearingPresented(Boolean(painted&&this.map.bearingGroup&&this.hud.getSurfaceBounds(worldBearingId)));
      this.door.presented(Boolean(painted&&this.door.group&&this.toolGroup&&this.hud.getSurfaceBounds(doorPromptId)));
      this.collection.presented(Boolean(painted&&this.collection.group&&this.hud.getSurfaceBounds(collectionHudId)));
      this.pending.present(Boolean(painted&&this.pending.toolGroup&&this.hud.getSurfaceBounds(pendingToolId)),
        Boolean(painted&&this.pending.bookGroup&&this.hud.getSurfaceBounds(pendingBookId)));
      this.status.present(worldNoticeId,Boolean(painted&&this.status.noticeGroup&&this.hud.getSurfaceBounds(worldNoticeId)));
      this.status.present(worldControlsId,Boolean(painted&&this.status.controlsGroup&&this.hud.getSurfaceBounds(worldControlsId)));
      this.recovery.present(Boolean(painted&&this.recovery.group&&this.hud.getSurfaceBounds(recoveryHudId)));
      this.creation.present(Boolean(painted&&this.creation.group&&this.hud.getSurfaceBounds(creationHudId)));
      this.beacon.present(Boolean(painted&&this.beacon.stationGroup&&this.hud.getSurfaceBounds(beaconStationId)),
        Boolean(painted&&beaconViewerPlaced));
      this.topics.present(Boolean(painted&&topicsPlaced&&this.hud.getSurfaceBounds(topicHudId)));
      this.activity.present(painted,Boolean(!this.activity.owner()?.opened&&this.toolGroup&&
        (this.toolOverflow&&this.toolAvailability?.activity?.visible||this.toolLayout?.rows.some(row=>row.ids.includes('activity')))));
      this.visit.present({painted,index:Boolean(this.visit.indexGroup&&this.hud.getSurfaceBounds(exhibitionHudId)),launcher:this.visit.indexActive||Boolean(this.toolGroup&&this.toolLayout?.rows.some(row=>
        row.ids.includes('visit')||row.ids.includes('endVisit'))||this.toolGroup&&this.toolOverflow&&
          (this.toolAvailability?.visit?.visible||this.toolAvailability?.endVisit?.visible)),
        viewer:Boolean(this.visit.viewerGroup&&this.visitPlacement?.group===this.visit.viewerGroup&&this.hud.getSurfaceBounds(visitHudId))});
      const controlsReady=movementPanels(this.movementVertical).every(([id])=>
        this.movementGroups.has(id)&&this.hud.getSurfaceBounds(id));
      if(painted&&controlsReady){
        this.movementPresented=true;
        this.presentMovement(this.hud.locomotionInput);
      }else if(this.movementGroups.size&&this.movementPresented){
        this.syncMovement(false);
      }
    }
    this.presentToolbelt(Boolean(painted&&this.toolGroup));
    if(painted&&this.toolGroup&&this.pendingToolFocus){
      const name=this.pendingToolFocus;
      this.pendingToolFocus=null;
      const focused=this.document.activeElement;
      if((focused===this.document.body||focused===this.canvas)&&!this.focusTool(name))
        this.focusWorld();
    }
  }

  dispose(){
    this.actionWheel.dispose();
    if(this.active){this.table.stop?.();this.onActive(false);}
    this.unbind();
    this.windows.dispose();
    this.events.abort();
    this.teleport.close();
    this.diagnostics.close();
    this.teleportModels.dispose();
    this.passage.dispose();
    this.layer.dispose();
    this.map.dispose();
    this.door.update(false);
    this.collection.reset();
    this.status.dispose();
    this.releaseFlag.fallback();
    this.recovery.clear();
    this.creation.clear(false);
    this.beacon.dispose();
    this.syncMovement(false);
    this.settings.close(false);
    this.activity.present(false,false);
    this.visit.present({painted:false});
    this.topics.present(false);
    this.lookPreview.dispose();
    this.hud.dispose();
    this.a11y.remove();
    this.toolInset.remove();
    delete this.document.body.dataset.a2uiToolbelt;
    this.document.body.removeAttribute('data-touch-moving');
    this.document.body.removeAttribute('data-compact-matter');
    this.document.body.removeAttribute('data-native-settings-available');
    this.document.body.removeAttribute('data-compact-map');
    this.document.body.style.removeProperty('--holodeck-notice-bottom');
    this.collectionTable.panel.removeAttribute('data-spatial');
    this.collectionTable.panel.removeAttribute('data-matter-fallback');
    this.collectionTable.presentFallback(false);
    if(this.tableFallbackClose)this.tableFallbackClose.onclick=null;
    if(this.tableFallbackFrame)this.tableFallbackFrame.onclick=null;
  }
}
