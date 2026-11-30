import assert from 'node:assert/strict';
import test from 'node:test';
import {bindHumanoidMicrophoneMouth} from '../src/humanoid-microphone-mouth.mjs';
import {parseGlb} from '../tools/avatar-motion/rig.mjs';

test('the actual Explorer face hides its teeth at rest and returns there after speech',async()=>{
  const {scene}=await parseGlb(new URL('../public/assets/avatar/explorer-hero-v30.glb',import.meta.url));
  const shapes=scene.getObjectByName('Explorer_face').children.map(mesh=>mesh.morphTargetInfluences);
  const mouth=bindHumanoidMicrophoneMouth(scene);
  mouth.apply(0,0);
  for(const weights of shapes)assert.equal(weights[0],-.6);
  for(let frame=0;frame<20;frame++){mouth.restore();mouth.apply(1,1/60);}
  for(const weights of shapes)assert.ok(weights[0]>.75);
  for(let frame=0;frame<60;frame++){mouth.restore();mouth.apply(0,1/60);}
  for(const weights of shapes)assert.equal(weights[0],-.6);
  mouth.restore();
  for(const weights of shapes)assert.equal(weights[0],0);
});
