import {Plane,Sphere,Vector3} from 'three';

// While the camera is inside a mounted ship's hall, the outdoor world can only
// be seen through the mouth. Hide, for each render, every object centred
// outside the hall whose bounds lie outside the frustum spanned by the camera
// and the mouth opening (a single portal). The ship, everything centred in the
// hall (avatars, props) and the sky stay. Ground cover and grass tiles are
// tested too, by their instance bounds, refreshed at most once a second.
const SKY_RADIUS=1500;
// Instance sets wider than this (distant woodland, meadow tufts, stones) always
// touch the mouth view as a whole; from inside the hall they are dropped and
// the mouth shows the terrain, nearby grass and the sky.
const WIDE_SET_RADIUS=40;
export class HullPortalCull {
  constructor({room,origin,bounds}){
    Object.assign(this,{room,origin,bounds});
    this.hidden=[];
    this.planes=Array.from({length:5},()=>new Plane());
    this.sphere=new Sphere();
    this.local=new Vector3();
    this.corners=Array.from({length:4},()=>new Vector3());
    this.stats={active:false,hidden:0};
    this.instanceBounds=new WeakMap();
  }

  attach(scene){
    this.scene=scene;
    const before=scene.onBeforeRender,after=scene.onAfterRender;
    this.restore=()=>{scene.onBeforeRender=before;scene.onAfterRender=after;};
    scene.onBeforeRender=(...args)=>{before.apply(scene,args);this.cull(args[2]);};
    scene.onAfterRender=(...args)=>{this.uncull();after.apply(scene,args);};
  }

  detach(){
    this.uncull();
    this.restore?.();
    this.scene=null;
  }

  inside(camera){
    const {hall}=this.bounds,o=this.origin,p=camera.getWorldPosition(this.local);
    const x=p.x-o.x,y=p.y-o.y,z=p.z-o.z;
    return x>hall.min[0]&&x<hall.max[0]&&z>hall.min[2]&&z<hall.max[2]&&y>hall.min[1]-.6&&y<hall.max[1];
  }

  cull(camera){
    this.stats.active=false;
    if(!camera?.isCamera||!this.bounds?.hall||!this.bounds?.mouth||!this.inside(camera))return;
    this.stats.active=true;
    const o=this.origin,{mouth}=this.bounds;
    const eye=camera.getWorldPosition(new Vector3());
    const [a,b,c,d]=this.corners;
    a.set(o.x+mouth.x[0],o.y+mouth.y[0],o.z+mouth.z);
    b.set(o.x+mouth.x[1],o.y+mouth.y[0],o.z+mouth.z);
    c.set(o.x+mouth.x[1],o.y+mouth.y[1],o.z+mouth.z);
    d.set(o.x+mouth.x[0],o.y+mouth.y[1],o.z+mouth.z);
    const centre=new Vector3().addVectors(a,c).multiplyScalar(.5);
    const edges=[[a,b],[b,c],[c,d],[d,a]];
    edges.forEach(([p,q],i)=>{
      const plane=this.planes[i].setFromCoplanarPoints(eye,p,q);
      if(plane.distanceToPoint(centre)<0)plane.negate();
    });
    // Beyond the mouth plane only (outward is -z in ship space).
    this.planes[4].setFromNormalAndCoplanarPoint(new Vector3(0,0,-1),a);
    const sphere=this.sphere,hidden=this.hidden;
    const {hall}=this.bounds;
    const inHall=s=>{
      const x=s.center.x-o.x,y=s.center.y-o.y,z=s.center.z-o.z;
      return x>hall.min[0]&&x<hall.max[0]&&y>hall.min[1]-.6&&y<hall.max[1]&&z>hall.min[2]&&z<hall.max[2];
    };
    const now=performance.now();
    const bounded=node=>{
      if(node.isInstancedMesh){
        // Dynamic instance sets disable frustum culling; bound their instances.
        const cached=this.instanceBounds.get(node);
        if(!cached||now-cached.at>1000){node.computeBoundingSphere();this.instanceBounds.set(node,{at:now});}
        return node.boundingSphere;
      }
      if(node.frustumCulled===false)return null;
      return node.geometry.boundingSphere??(node.geometry.computeBoundingSphere(),node.geometry.boundingSphere);
    };
    const visit=node=>{
      if(node===this.room||!node.visible)return;
      if(node.isMesh||node.isPoints||node.isLine){
        if(!node.isSkinnedMesh){
          const bounds=bounded(node);
          if(bounds){
            sphere.copy(bounds).applyMatrix4(node.matrixWorld);
            const wide=node.isInstancedMesh&&sphere.radius>WIDE_SET_RADIUS&&sphere.radius<SKY_RADIUS;
            if(sphere.radius<SKY_RADIUS&&!inHall(sphere)&&(wide||this.planes.some(plane=>plane.distanceToPoint(sphere.center)<-sphere.radius))){
              node.visible=false;hidden.push(node);return;
            }
          }
        }
      }
      for(const child of node.children)visit(child);
    };
    for(const child of this.scene.children)visit(child);
    this.stats.hidden=hidden.length;
  }

  uncull(){
    for(const node of this.hidden)node.visible=true;
    this.hidden.length=0;
  }
}
