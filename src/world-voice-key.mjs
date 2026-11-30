const holdMillis=240;

/** Distinguish a deliberate tap from a held world voice key. */
export function worldVoiceKey({start,send,stop,setTimer=setTimeout,clearTimer=clearTimeout}){
  let press,state={};
  const clear=()=>{
    const previous=press;
    if(previous)clearTimer(previous.timer);
    press=null;
    return previous;
  };
  return {
    get listening(){return Boolean(press?.held&&press.start&&state.recording);},
    update(next){
      state=next;
      if(press?.start&&next.recording)press.heard=true;
    },
    down(intent){
      if(press)return;
      const capture=intent==='start'?new AbortController():null;
      const current=press={start:capture,held:false};
      if(!capture)return;
      current.timer=setTimer(()=>{current.held=true;},holdMillis);
      start(capture.signal);
    },
    up(){
      const previous=clear();
      if(!previous)return;
      if(!previous.start){
        if(state.canSendAudio)send();
      }else if(previous.held){
        if(previous.heard&&state.canSendAudio)send();
        else{previous.start.abort();stop();}
      }
    },
    cancel(){
      const previous=clear();
      if(previous?.held&&previous.start){previous.start.abort();stop();}
    },
  };
}
