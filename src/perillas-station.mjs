import {WorldButton} from './world-button.mjs';

const launchPath=/^\/view\/[a-f0-9]{32}\?display=work$/;

export class PerillasStation{
  constructor({document,scene,camera,canvas,read}){
    Object.assign(this,{document,scene,camera,canvas,read});
    this.dialog=document.querySelector('#perillas-panel');
    this.link=this.dialog.querySelector('a');
    this.status=this.dialog.querySelector('[role=status]');
    this.dialog.addEventListener('close',()=>{if(!this.dialog.open)this.resetPanel();});
  }

  update(space,interactive,position){
    const key=space?.perillasStation?space.actorRef:null;
    if(this.key!==key){
      this.clear();
      this.key=key;
      if(key)this.mount();
    }
    if(this.button&&position){
      const side=position.z<0?-1:1;
      this.button.anchor.position.z=side*.82;
      this.button.anchor.rotation.y=side<0?Math.PI:0;
    }
    this.interactive=Boolean(interactive&&position&&Math.hypot(position.x,position.z)<4.5&&!this.dialog.open);
    if(this.button)this.button.access.inert=!this.interactive;
  }

  mount(){
    this.button=new WorldButton({document:this.document,scene:this.scene,camera:this.camera,canvas:this.canvas,
      surfaceId:'perillas',label:'Abrir Laboratorio Perillas',width:1.85,
      place:group=>group.position.set(0,1.73,.82),
      interactive:()=>this.interactive,open:()=>void this.open()});
  }

  async open(){
    if(!this.interactive||this.dialog.open)return;
    const controller=this.pending=new AbortController();
    this.dialog.showModal();
    this.status.textContent='Comprobando el acceso…';
    try{
      const {href}=await this.read(controller.signal);
      if(controller.signal.aborted||!this.dialog.open)return;
      if(!launchPath.test(href))throw Error('Invalid Home viewer route');
      this.link.href=href;
      this.link.hidden=false;
      this.status.textContent='';
    }catch{
      if(!controller.signal.aborted&&this.dialog.open)
        this.status.textContent='El laboratorio no está disponible para esta cuenta.';
    }
  }

  resetPanel(){
    this.pending?.abort();
    this.pending=null;
    this.link.removeAttribute('href');
    this.link.hidden=true;
    this.status.textContent='';
  }

  clear(){
    if(this.dialog.open)this.dialog.close();
    this.resetPanel();
    this.button?.dispose();
    this.button=null;
    this.key=null;
  }
}
