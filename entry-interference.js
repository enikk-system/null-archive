/* ENTRY SECURITY E02 / fictional, bounded presentation only. */
(() => {
  'use strict';
  const terminal=document.getElementById('terminal');
  if(!terminal || !document.body.classList.contains('console-index')) return;
  const ui=window.NULL_INTERFACE;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const read=k=>{try{return localStorage.getItem(k);}catch(_){return null;}};
  let paused=false;try{paused=JSON.parse(read('null-archive-anomaly-v1'))?.paused===true;}catch(_){}
  let muted=ui?.isMuted?.()??(read('null-archive-muted-v1')==='1');
  let ctx, master, activeBus, audioGeneration=0, timers=[], layer, activated=false;
  const Audio=window.AudioContext||window.webkitAudioContext;
  const windows=[
    ['DIRECTIVE Ø / EXECUTION','접속 종료 명령','현재 세션을 즉시 종료하십시오.'],
    ['AUTHORIZATION / DENIED','열람 권한 없음','예외 승인 요청을 불허합니다.'],
    ['SESSION LOCK / FAILED','차단 명령 집행 실패','종료된 세션이 계속 응답합니다.'],
    ['DELETION / CONFLICT','말소 기록 불일치','응답 주체는 이미 말소되었습니다.'],
    ['ENIKK / EMERGENCY LOCK','최종 차단 명령','모든 접속 경로를 폐쇄합니다.'],
    ['CONTROL / OVERRIDE REJECTED','통제 명령 거부','명령 수신 주체 : 식별 불가'],
    ['RELAY / UNKNOWN','미등록 연결 감지','ENIKK의 승인 기록이 존재하지 않습니다.']
  ];
  const plans={1:[0,1],2:[1,2,3],3:[4,0,2,5,6]};
  const later=(fn,ms)=>{const id=setTimeout(fn,ms);timers.push(id);return id;};
  const visualAllowed=()=>!paused&&!document.hidden;
  function clearVisual(){timers.forEach(clearTimeout);timers=[];terminal.removeAttribute('data-interference');if(layer){layer.replaceChildren();layer.hidden=true;}}
  function make(tag,cls,txt){const n=document.createElement(tag);n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
  function showPopup(index,slot){if(!visualAllowed())return;const [code,title,desc]=windows[index];const p=make('div','e02-popup');p.dataset.slot=String(slot%5);p.append(make('div','e02-popup-head',code),make('strong','e02-popup-title',title),make('div','e02-popup-copy',desc),make('div','e02-popup-foot',index>=5?'■ COMMAND NOT ACKNOWLEDGED':'■ ENIKK / SECURITY DIRECTIVE Ø'));layer.hidden=false;layer.append(p);while(layer.children.length>(innerWidth<=600?3:5))layer.firstElementChild.remove();}
  function burst(level){if(!visualAllowed())return;clearVisual();if(!layer){layer=make('div','e02-alert-layer');layer.hidden=true;layer.setAttribute('aria-hidden','true');document.body.append(layer);}terminal.dataset.interference=String(level);const p=plans[level]||plans[1];const step=motion.matches?0:level===3?240:level===2?210:180;p.forEach((n,i)=>{if(!i||motion.matches)showPopup(n,i);else later(()=>showPopup(n,i),step*i);});later(clearVisual,level===3?1780:level===2?1170:900);}
  function stopAudio(){audioGeneration++;if(activeBus){try{activeBus.disconnect();}catch(_){}activeBus=null;}}
  function unlock(){if(!Audio||muted||paused||document.hidden)return;activated=true;try{if(!ctx){ctx=new Audio();master=ctx.createGain();master.gain.value=.29;const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-18;limiter.knee.value=12;limiter.ratio.value=12;limiter.attack.value=.005;limiter.release.value=.12;master.connect(limiter);limiter.connect(ctx.destination);}if(ctx.state!=='running')ctx.resume().catch(()=>{});}catch(_){} }
  function cue(kind){if(!activated||muted||paused||document.hidden||!ctx||!master)return;stopAudio();const gen=audioGeneration;
    const render=()=>{if(gen!==audioGeneration||muted||paused||document.hidden||ctx.state!=='running')return;try{
      const bus=ctx.createGain();bus.connect(master);activeBus=bus;const t=ctx.currentTime+.018;
      function tone(offset,dur,a,b,amp,type='triangle'){const o=ctx.createOscillator(),g=ctx.createGain(),s=t+offset;o.type=type;o.frequency.setValueAtTime(a,s);o.frequency.exponentialRampToValueAtTime(b,s+dur);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(amp,s+.025);g.gain.exponentialRampToValueAtTime(.0001,s+dur);o.connect(g);g.connect(bus);o.start(s);o.stop(s+dur+.01);o.onended=()=>{o.disconnect();g.disconnect();};}
      function noise(offset,dur,amp,hz){const s=t+offset,buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*dur),ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(.65+.35*Math.sin(i*.051));const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buf;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=1.4;g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(amp,s+.025);g.gain.exponentialRampToValueAtTime(.0001,s+dur);src.connect(filter);filter.connect(g);g.connect(bus);src.start(s);src.stop(s+dur);src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect();};}
      if(kind==='reject'){tone(0,.29,238,142,.36);tone(0,.23,337,191,.23,'sawtooth');noise(.02,.18,.20,950);tone(.31,.26,190,89,.31);tone(.31,.21,271,126,.19,'triangle');}
      else if(kind==='conflict'){tone(0,.32,370,300,.25);tone(0,.33,392,318,.21);noise(.22,.18,.19,1400);tone(.40,.27,205,112,.35,'triangle');tone(.43,.21,289,145,.18,'sawtooth');}
      else if(kind==='failure'){for(let i=0;i<3;i++){const q=i*.30;tone(q,.25,440-i*46,250-i*36,.28,'triangle');tone(q,.21,622-i*58,280-i*35,.16,'sawtooth');noise(q+.025,.15,.23,1100+i*150);}tone(.92,.40,132,48,.40,'sine');noise(.94,.22,.22,760);}
      else if(kind==='lost'){noise(0,.20,.16,800);tone(0,.34,125,45,.28,'sine');}
      document.dispatchEvent(new CustomEvent('null:entry-audio',{detail:kind}));setTimeout(()=>{if(activeBus===bus){bus.disconnect();activeBus=null;}},1450);
    }catch(_){} };if(ctx.state==='running')render();else ctx.resume().then(render).catch(()=>{});
  }
  document.getElementById('retry')?.addEventListener('click',unlock,true);
  document.addEventListener('null:mute',e=>{muted=!!e.detail;if(muted)stopAudio();});
  document.addEventListener('null:pause',e=>{paused=!!e.detail;if(paused){clearVisual();stopAudio();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearVisual();stopAudio();}});
  window.addEventListener('pagehide',()=>{clearVisual();stopAudio();if(ctx?.state==='running')ctx.suspend().catch(()=>{});});
  window.addEventListener('pageshow',()=>{muted=ui?.isMuted?.()??(read('null-archive-muted-v1')==='1');});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')clearVisual();});
  window.NULL_ENTRY_INTERFERENCE={burst,cue,clear:clearVisual,stop:stopAudio};
})();
