import {Group} from 'three';
import {createSpatialHud,spatialHudCatalog} from 'proyeccion/spatial-hud';

const surfaceId='conversation-context-inspector';
const labels={
  idle:'El próximo envío mostrará acá el contexto de Holodeck.',
  preparing:'Capturando el contexto de esta intervención…',
  prepared:'Contexto preparado para adjuntar.',
  accepted:'La conversación aceptó la intervención.',
  cancelled:'Se canceló la captura del contexto.',
  error:'No pude confirmar el envío del contexto.',
};

function describe(observation){
  if(!observation)return '';
  const place=observation.place?.title??(observation.scope==='structured-interior-room'?'Sala':'Mundo exterior');
  const reference=observation.referredRoomObject?.title??observation.referredWorkstation?.title??
    (observation.referredWorktable?'Pieza seleccionada':observation.referredCharacterPose?'Pose seleccionada':
      observation.referredRoomVisit?'Obra seleccionada':null);
  return [place,reference,observation.renderedView?'Vista disponible para consultar':null].filter(Boolean).join(' · ');
}

export class ConversationContextInspector {
  constructor(element){
    const document=element.ownerDocument;
    this.status=element.querySelector('[role=status]');
    this.details=element.querySelector('.context-capture-details');
    this.summary=element.querySelector('.context-capture-summary');
    this.payload=element.querySelector('pre');
    this.expanded=true;
    this.controls=element.querySelector('.context-capture-controls');
    this.hud=createSpatialHud({parent:new Group(),document,accessibilityRoot:this.controls,
      send:({action})=>{
        if(action?.name==='toggleContext'){
          this.expanded=!this.expanded;
          this.update();
        }
      },
    });
    this.send('createSurface',{catalogId:spatialHudCatalog.id});
    this.send('updateComponents',{components:[
      {id:'root',component:'HudPanel',label:'Contexto de Holodeck',children:['toggle']},
      {id:'toggle',component:'HudButton',label:{'@path':'/label'},pressed:{'@path':'/expanded'},
        action:{event:{name:'toggleContext'}}},
    ]});
    this.set(null);
    this.update();
  }
  send(type,body){
    this.hud.receive({version:'1.0',[type]:{surfaceId,...body}});
  }
  set(capture){
    const {observation}=capture??{};
    this.status.textContent=labels[capture?.state??'idle'];
    this.summary.textContent=describe(observation);
    this.payload.textContent=observation?JSON.stringify(observation,null,2):'';
    this.payload.hidden=!observation;
  }
  update(){
    this.details.hidden=!this.expanded;
    const label=this.expanded?'Ocultar contexto de Holodeck':'Mostrar contexto de Holodeck';
    this.send('updateDataModel',{value:{label,expanded:this.expanded}});
    this.hud.update();
    const button=this.controls.querySelector('button');
    if(button)button.textContent=label;
  }
  dispose(){
    this.set(null);
    this.hud.dispose();
  }
}
