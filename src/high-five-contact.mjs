import {Vector3} from 'three';

export const contactFrame=()=>({
  base:new Vector3(),up:new Vector3(),facing:new Vector3(),shoulder:new Vector3(),reach:0,
});

export class HighFiveContact {
  right=contactFrame();
  left=contactFrame();
  gap=new Vector3();
  target=new Vector3();
  leftWrist=new Vector3();
  rightWrist=new Vector3();

  resolve(own,other,side){
    const right=side==='right'?own:other;
    const left=side==='right'?other:own;
    right.rig.contactFrame('right',right.character,this.right);
    left.rig.contactFrame('left',left.character,this.left);
    const a=this.right,b=this.left;
    const distance=this.gap.copy(b.base).sub(a.base).length();
    if(distance<.68||distance>1.02||a.up.dot(b.up)<.96)return null;
    this.gap.multiplyScalar(1/distance);
    const facingLimit=Math.cos(25*Math.PI/180);
    if(a.facing.dot(this.gap)<facingLimit||b.facing.dot(this.gap)>-facingLimit)return null;
    this.target.copy(a.shoulder).lerp(b.shoulder,.5);
    const shorter=a.shoulder.dot(a.up)<b.shoulder.dot(a.up)?a.shoulder:b.shoulder;
    this.target.addScaledVector(a.up,.20+shorter.dot(a.up)-this.target.dot(a.up));
    // Each wrist stays on its own side of the shared palm contact plane.
    const palmOffset=.062;
    this.rightWrist.copy(this.target).addScaledVector(this.gap,-palmOffset);
    this.leftWrist.copy(this.target).addScaledVector(this.gap,palmOffset);
    if(this.rightWrist.distanceTo(a.shoulder)>a.reach-.01||
      this.leftWrist.distanceTo(b.shoulder)>b.reach-.01)return null;
    return {side,point:side==='right'?this.rightWrist:this.leftWrist};
  }
}
