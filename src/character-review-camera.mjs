import {MathUtils,Matrix4,Quaternion,Vector3} from 'three';
import {MatterFlight,matterAvatarScale,matterEyeHeight} from './matter-flight.mjs';

// Both projections use the same framing, expressed in units of the web rig.
export const characterReviewCamera=Object.freeze({
  rigHeight:1.48,fov:36,front:0,angle:.62,side:Math.PI/2,
  eyeHeight:1.95,targetHeight:.78,tableTargetHeight:.69,distance:4.4,compactDistance:4.7,
  minDistance:2.2,maxDistance:8,maxPolarAngle:Math.PI*.56,
});

export const matterInspectionCamera=Object.freeze({
  startAtEye:true,minDistance:.22,maxDistance:2.2,
});

const up=new Vector3(0,1,0);
const reviewCameraFields=['fov','targetFOV','minFOV','maxFOV','maxPolarAngle','zoomScale'];

export class CharacterReviewFlight extends MatterFlight{
  constructor(camera){
    super(camera);
    this.focus=new Vector3();
    this.previousFeet=new Vector3();
    this.requestedFeet=new Vector3();
    this.eye=new Vector3();
    this.look=new Matrix4();
    this.orientation=new Quaternion();
    this.shift=new Vector3();
  }

  set reviewTarget(target){
    this.reviewAnchor=target?this.focus.copy(target):null;
  }

  get reviewTarget(){return this.reviewAnchor;}

  enter(controller,bench,{reviewTarget=null,reviewScale=null,cameraProfile=reviewScale===null?matterInspectionCamera:characterReviewCamera}={}){
    if(!super.enter(controller,bench,{reviewTarget}))return false;
    if(!reviewTarget)return true;
    const {startAtEye,minDistance,maxDistance,maxPolarAngle,fov,angle,distance,eyeHeight,targetHeight}=cameraProfile;
    this.matterInspection=startAtEye===true;
    for(const field of reviewCameraFields)this.cameraRanges[field]=this.camera[field];
    const farthest=maxDistance*(startAtEye?1:matterAvatarScale);
    if(startAtEye){
      this.requestedFeet.copy(controller.config.position);
    }else{
      const height=eyeHeight-targetHeight;
      const expectedRadius=Math.min(Math.hypot(distance,height)*reviewScale,farthest);
      const expectedPhi=Math.atan2(distance,height);
      // Frame the displayed rig from a legal tabletop eye point.
      this.requestedFeet.setFromSphericalCoords(expectedRadius,expectedPhi,angle).add(this.reviewAnchor);
      this.requestedFeet.y-=matterEyeHeight;
    }
    const feet=this.resolvePosition(controller,this.requestedFeet);
    this.eye.copy(feet).sub(this.reviewAnchor);
    this.eye.y+=matterEyeHeight;
    const radius=this.eye.length();
    const theta=Math.atan2(this.eye.z,this.eye.x);
    const phi=Math.atan2(Math.hypot(this.eye.x,this.eye.z),this.eye.y);
    Object.assign(this.camera,{minDistance:minDistance*(startAtEye?1:matterAvatarScale),
      maxDistance:Math.max(radius,farthest),theta,targetTheta:theta,phi,targetPhi:phi,
      distance:radius,targetDistance:radius,desiredDistance:radius});
    if(!startAtEye){
      Object.assign(this.camera,{fov,targetFOV:fov,minFOV:fov,maxFOV:fov,maxPolarAngle});
      if(Number.isFinite(this.cameraRanges.zoomScale))this.camera.zoomScale=this.cameraRanges.zoomScale*matterAvatarScale;
    }
    controller.config.position.copy(feet);
    return true;
  }

  move(controller,seconds,inputAllowed){
    const feet=controller.config.position;
    this.previousFeet.copy(feet);
    super.move(controller,seconds,inputAllowed);
    if(this.reviewAnchor)this.reviewAnchor.add(this.previousFeet.subVectors(feet,this.previousFeet));
  }

  placeReviewEye(state,controller){
    if(!this.reviewAnchor||!this.active||controller!==this.returnPose?.controller)return;
    const {position:feet,quaternion}=controller.config;
    // Orbit and dolly drive the miniature through the same tabletop colliders
    // as keyboard movement. The rendered view starts at its resolved eyes.
    this.requestedFeet.copy(state.position);
    this.requestedFeet.y-=matterEyeHeight;
    this.resolvePosition(controller,this.requestedFeet);
    this.eye.copy(this.point);
    this.eye.y+=matterEyeHeight;
    const radius=this.eye.distanceTo(this.reviewAnchor);
    if(radius<1e-4)return;
    if(this.matterInspection&&Math.abs(radius-this.camera.distance)>.02){
      // Collision already stopped the miniature. Keep the wheel referenced
      // to its actual distance so reversing direction starts immediately.
      const distance=Math.max(this.camera.minDistance,Math.min(this.camera.maxDistance,radius));
      Object.assign(this.camera,{distance,targetDistance:distance,desiredDistance:distance});
    }
    feet.copy(this.point);
    state.position.set(this.eye.x,this.eye.y,this.eye.z);
    this.orientation.setFromRotationMatrix(this.look.lookAt(this.eye,this.reviewAnchor,up));
    state.rotation.set(this.orientation.x,this.orientation.y,this.orientation.z,this.orientation.w);
    this.yaw=Math.atan2(this.reviewAnchor.x-this.eye.x,this.reviewAnchor.z-this.eye.z);
    quaternion.setFromAxisAngle(up,this.yaw);
    controller.updateNetworkState();
  }

  shiftReview(x,y,distance){
    const {rotation,fov}=this.camera.getMainCameraState();
    const halfHeight=distance*Math.tan(MathUtils.degToRad(fov)/2);
    this.shift.set(x*halfHeight*this.camera.aspect,y*halfHeight,0)
      .applyQuaternion(this.orientation.copy(rotation));
    this.reviewAnchor.add(this.shift).clamp(this.bounds.min,this.bounds.max);
  }

  dollyReview(delta,x,y){
    const {targetDistance,minDistance,maxDistance}=this.camera;
    const next=MathUtils.clamp(targetDistance*Math.exp(delta*.001),minDistance,maxDistance);
    if(next===targetDistance)return;
    this.shiftReview(x,y,targetDistance-next);
    this.camera.zoom(next-targetDistance);
  }

  setReviewAngle(angle){
    if(!this.reviewAnchor)return;
    const {distance,eyeHeight,targetHeight}=characterReviewCamera;
    this.camera.setOrbitAngle(Math.PI/2-angle);
    this.camera.targetPhi=Math.atan2(distance,eyeHeight-targetHeight);
  }
}
