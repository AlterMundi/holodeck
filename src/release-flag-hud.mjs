import {spatialHudCatalog} from 'proyeccion/spatial-hud';

export const releaseFlagId='world-release-flag';
export const releaseFlagControl='availability';
const path=key=>({'@path':'/'+key});
const components=[
  {id:'root',component:'HudPanel',label:'Disponibilidad para actualizaciones',width:.5,chrome:'none',
    children:[releaseFlagControl]},
  {id:releaseFlagControl,component:'HudButton',label:path('label'),pressed:path('pressed'),
    disabled:path('disabled'),action:{event:{name:releaseFlagControl}}},
];

// The bootstrap keeps the same button for the page lifetime. It owns
// permission, label and mutation, and reserves the slot beside alerts.
export class ReleaseFlagHud{
  constructor({document,send,focus,hasFocus,invalidate}){
    Object.assign(this,{document,send,focus,hasFocus,invalidate});
    this.button=document.getElementById('release-dnd');
  }

  update(allowed){
    const button=this.button;
    if(!allowed||!button||button.hidden){this.fallback();return null;}
    const rect=button.getBoundingClientRect();
    if(rect.width<150||rect.height<48){this.fallback();return null;}
    const pressed=button.getAttribute('aria-pressed')==='true';
    const disabled=button.disabled;
    const label=button.textContent;
    if(!this.model||this.model.pressed!==pressed||this.model.disabled!==disabled||this.model.label!==label){
      if(!this.model){
        this.send('createSurface',{catalogId:spatialHudCatalog.id},releaseFlagId);
        this.send('updateComponents',{components},releaseFlagId);
      }
      this.model={label,pressed,disabled};
      this.send('updateDataModel',{value:this.model},releaseFlagId);
    }
    return rect;
  }

  activate(name){
    if(name!==releaseFlagControl||!this.presented||this.button.hidden||this.button.disabled)return;
    this.restoreFocus=this.hasFocus();
    this.button.click();
  }

  paint(painted){
    if(!painted||!this.model){this.fallback();return;}
    const focused=this.document.activeElement;
    if(!this.presented){
      this.button.setAttribute('data-native-release-flag','');
      this.presented=true;
      if(focused===this.button)this.focus();
    }
    if(this.restoreFocus&&!this.model.disabled){
      if(focused===this.document.body)this.focus();
      this.restoreFocus=false;
    }
  }

  fallback(){
    if(!this.model&&!this.presented)return;
    const focused=this.hasFocus();
    this.button.removeAttribute('data-native-release-flag');
    this.presented=false;
    this.restoreFocus=false;
    if(!this.model)return;
    this.send('deleteSurface',{},releaseFlagId);
    this.group=null;
    this.model=null;
    if(focused&&!this.button.hidden)this.button.focus({preventScroll:true});
    this.invalidate();
  }
}
