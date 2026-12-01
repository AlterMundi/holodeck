import assert from 'node:assert/strict';
import test from 'node:test';
import {worldVoiceKey} from '../src/world-voice-key.mjs';

function fixture(){
  const effects=[];
  let timer,signal;
  const key=worldVoiceKey({
    start:current=>{signal=current;effects.push('start');},
    send:()=>effects.push('send'),
    stop:()=>effects.push('stop'),
    setTimer:callback=>{timer=callback;return 1;},
    clearTimer:()=>{timer=null;},
  });
  return {key,effects,hold:()=>timer(),get signal(){return signal;}};
}

test('tapping C latches the recording and tapping again sends once',()=>{
  const {key,effects}=fixture();
  key.down('start');
  key.update({recording:true,canSendAudio:true});
  key.up();
  assert.equal(key.listening,false);
  assert.deepEqual(effects,['start']);
  key.down('send');key.down('send');key.up();key.up();
  assert.deepEqual(effects,['start','send']);
});

test('holding C listens only when recording is live and sends on release',()=>{
  const {key,effects,hold}=fixture();
  key.down('start');hold();
  assert.equal(key.listening,false);
  key.update({recording:true,canSendAudio:true});
  assert.equal(key.listening,true);
  key.up();key.up();
  assert.equal(key.listening,false);
  assert.deepEqual(effects,['start','send']);
});

test('releasing before a held mic opens or losing focus never sends unattended audio',()=>{
  const opening=fixture();
  opening.key.down('start');opening.hold();opening.key.up();
  assert.equal(opening.signal.aborted,true);
  assert.deepEqual(opening.effects,['start','stop']);
  const recording=fixture();
  recording.key.down('start');recording.hold();
  recording.key.update({recording:true,canSendAudio:true});
  recording.key.cancel();recording.key.up();
  assert.equal(recording.key.listening,false);
  assert.deepEqual(recording.effects,['start','stop']);
});
