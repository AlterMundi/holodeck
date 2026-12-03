import {createHash} from 'node:crypto';
import {spatialCatalog} from './house-dac.mjs';

const version='holodeck.topic-house-appearance/v1';
const color=value=>typeof value==='string'&&/^#[\da-f]{6}$/i.test(value);
const title=value=>typeof value==='string'&&value.trim().length>0&&value.length<=60&&!/[\u0000-\u001f\u007f]/.test(value);
const path=key=>({'@path':'/'+key});

export function topicHouseAppearance(config,store){
  if(!config||!store)return null;
  const key=createHash('sha256').update(JSON.stringify([config.actorRef,config.parcel])).digest('hex');
  const saved=store.load();
  if(saved&&(saved.schema!==version||!title(saved.title)||!color(saved.facade)||!color(saved.hall)||
      (saved.visitors!==undefined&&typeof saved.visitors!=='boolean')||!Number.isSafeInteger(saved.revision)||saved.revision<1))
    throw Error('Invalid topic house appearance checkpoint');
  let current=saved?.key===key?{visitors:false,...saved}:
    {schema:version,key,revision:0,visitors:false,title:config.title,facade:'#632a3d',hall:'#eee0be'};
  let fenced=false;
  return {
    read:()=>current,
    allows:actor=>actor?.kind==='human'&&actor.id===config.actorRef&&actor.rights?.includes('observe'),
    snapshot(){
      const surfaceId='topic-house-appearance';
      const fields=['title','facade','hall'];
      const components=[
        {id:'root',component:'HudPanel',label:'Mi casa',children:['editor']},
        {id:'editor',component:'HudColumn',children:['help',...fields,'visitors']},
        {id:'help',component:'HudText',label:'Editá un campo y presioná Enter para guardar.',lines:2},
        ...[['title','Nombre de la casa',60],['facade','Color de la fachada (#RRGGBB)',7],['hall','Color del hall (#RRGGBB)',7]]
          .map(([id,label,maxLength])=>({id,component:'HudTextInput',label,maxLength,value:path(id),
            draft:path('draft/'+id),action:{event:{name:'saveAppearance',context:{
              args:{field:id,value:path('draft/'+id)},
            }}}})),
        {id:'visitors',component:'HudButton',label:path('visitorAction'),
          action:{event:{name:'toggleVisitors',context:{args:{visitors:!current.visitors}}}}},
      ];
      const value=Object.fromEntries(fields.map(id=>[id,current[id]]));
      return {mount:key,revision:String(current.revision),messages:[
        {version:'1.0',createSurface:{surfaceId,catalogId:spatialCatalog}},
        {version:'1.0',updateComponents:{surfaceId,components}},
        {version:'1.0',updateDataModel:{surfaceId,path:'/',value:{...value,draft:value,visitorAction:current.visitors?'Cerrar el hall a visitas':'Permitir visitas de Holodeck'}}},
      ]};
    },
    save(input){
      if(fenced)return 503;
      if(input?.mount!==key||input.expectedRevision!==String(current.revision))return 409;
      const values=input.args;
      const fields=values&&Object.keys(values).sort().join(',');
      let changes;
      if(input.name==='saveAppearance'&&fields==='field,value'&&
        (values.field==='title'?title(values.value):
          ['facade','hall'].includes(values.field)&&color(values.value))){
        changes={[values.field]:values.value.trim()};
      }else if(input.name==='toggleVisitors'&&fields==='visitors'&&typeof values.visitors==='boolean'){
        changes={visitors:values.visitors};
      }else return 400;
      const next={...current,...changes,revision:current.revision+1};
      if(!Number.isSafeInteger(next.revision))return 503;
      try{store.save(next);}
      catch(error){if(error.commitUncertain)fenced=true;return 503;}
      current=next;
      return 200;
    },
  };
}
