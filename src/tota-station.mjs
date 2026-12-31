import {WorldButton} from './world-button.mjs';
import {TOTA_STREET_TABLE,TOTA_TABLE_ORIGIN} from './tota-street.mjs';

// The street table's button: near the table it faces the visitor and opens
// the Tota dialog. E does the same from the keyboard.
export class TotaStation{
  constructor({document,scene,camera,canvas,open}){
    Object.assign(this,{document,scene,camera,canvas,open,interactive:false});
  }

  update(space,available,position){
    const near=Boolean(space?.totaTable&&space.totaStreet&&position&&
      Math.hypot(position.x-TOTA_TABLE_ORIGIN.x,position.y-TOTA_TABLE_ORIGIN.y,position.z-TOTA_TABLE_ORIGIN.z)<TOTA_STREET_TABLE.reach);
    if(!near){this.clear();return;}
    this.interactive=Boolean(available);
    this.button??=new WorldButton({document:this.document,scene:this.scene,camera:this.camera,canvas:this.canvas,
      surfaceId:'tota-station',label:'Jugar a Tota · E',width:1.3,maxDistance:TOTA_STREET_TABLE.reach+8,
      place:group=>group.position.set(TOTA_TABLE_ORIGIN.x,TOTA_TABLE_ORIGIN.y+1.95,TOTA_TABLE_ORIGIN.z),
      interactive:()=>this.interactive,open:()=>this.open()});
    this.button.anchor.rotation.y=Math.atan2(this.camera.position.x-TOTA_TABLE_ORIGIN.x,this.camera.position.z-TOTA_TABLE_ORIGIN.z);
    this.button.anchor.visible=this.interactive;
    this.button.access.inert=!this.interactive;
  }

  useNearby(event){
    if(!this.interactive||event.code!=='KeyE'||event.repeat||event.isComposing||event.defaultPrevented||
      event.altKey||event.ctrlKey||event.metaKey||
      event.composedPath().some(target=>target.matches?.('input,textarea,button,summary,select,[contenteditable]')))return false;
    this.open();
    return true;
  }

  clear(){
    this.interactive=false;
    this.button?.dispose();
    this.button=null;
  }
}
