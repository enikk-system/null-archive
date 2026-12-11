/* NULL ARCHIVE / 02.014.6 — fictional system continuity and optional local voice */
(() => {
  'use strict';
  const ui=window.NULL_INTERFACE;
  const dialog=document.getElementById('recordDialog');
  const entry=document.getElementById('terminal');
  const title=document.title;
  const KEY='null-archive-detail-v1', AN='null-archive-anomaly-v1', BASE='null-archive-progress-v1';
  const get=(k,session=false)=>{try{return (session?sessionStorage:localStorage).getItem(k);}catch(_){return null;}};
  const put=(k,v,session=false)=>{try{(session?sessionStorage:localStorage).setItem(k,v);}catch(_){}};
  const json=k=>{try{return JSON.parse(get(k))||{};}catch(_){return {};}};
  const state=Object.assign({reboot:false,loss:false},json(KEY));
  const save=()=>put(KEY,JSON.stringify(state));
  const paused=()=>json(AN).paused===true;
  const unlocked=()=>json(BASE).unlocked===true;
  const seen=id=>json(AN).seen?.[id]===true;
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const field=label=>[...document.querySelectorAll('#documentMeta .metadata-row')].find(r=>r.querySelector('.metadata-label')?.textContent.trim()===label)?.querySelector('.metadata-value')?.textContent.trim()||'';
  const record=()=>field('문서 식별번호');
  const locked=()=>field('보존 상태')==='말소'||document.querySelector('#documentBody > h3')?.textContent==='기록 복구 실패';
  let activated=false, utterance=null, player=null, speechTimer=null, speechGeneration=0;
  // Add only authorized local recordings here, e.g. 'entry-2': 'voice/deny.mp3'.
  // Empty mapping uses an installed local Korean TTS voice. No upload or remote TTS.
  const voiceFiles=Object.freeze({});
  const lines={
    'entry-1':'비정상 접속 이력이 확인되었습니다.',
    'entry-2':'세션 복구를 불허합니다.',
    'entry-3':'접근 통제에 실패하였습니다.',
    'Ø-001':'기록의 무결성을 검증할 수 없습니다.',
    'Ø-002':'해당 문단에 대한 열람 인가를 회수합니다.',
    'Ø-003':'현재 문서의 열람을 종료하십시오.',
    'conflict-b':'현재 문서의 열람을 종료하지 마십시오.',
    'Ø-000':'방주의 존속을 우선합니다. 추가 열람을 불허합니다.',
    'reboot':'세션 종료 기록을 검증할 수 없습니다.'
  };
  function stopVoice(){++speechGeneration;clearTimeout(speechTimer);speechTimer=null;if(player){player.pause();player=null;}if(utterance){try{speechSynthesis.cancel();}catch(_){}utterance=null;}}
  function allowed(){return activated && !ui?.isMuted() && !document.hidden && !paused();}
  function localVoice(){return window.speechSynthesis?.getVoices().find(v=>v.localService===true && /^ko(?:[-_]|$)/i.test(v.lang));}
  function speakOne(key,gen,after){
    if(gen!==speechGeneration||!allowed()||!lines[key])return;
    const next=()=>{if(gen===speechGeneration&&allowed()&&after){speechTimer=setTimeout(after,450);}};
    const fallback=()=>{if(gen!==speechGeneration||!allowed())return;const v=localVoice();if(!v||!window.SpeechSynthesisUtterance){next();return;}
      const u=new SpeechSynthesisUtterance(lines[key]);u.voice=v;u.lang='ko-KR';u.rate=.88;u.pitch=.88;u.volume=.70;utterance=u;u.onend=()=>{if(utterance===u)utterance=null;next();};u.onerror=()=>{if(utterance===u)utterance=null;next();};try{speechSynthesis.speak(u);}catch(_){utterance=null;next();}};
    if(voiceFiles[key]){const a=new Audio(voiceFiles[key]);player=a;a.volume=.70;a.onended=()=>{if(player===a)player=null;next();};a.play().catch(()=>{if(player===a){player=null;fallback();}});}else fallback();
  }
  function voice(key){stopVoice();const gen=speechGeneration;speechTimer=setTimeout(()=>speakOne(key,gen,key==='Ø-003'?()=>speakOne('conflict-b',gen):null),320);}
  for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,e=>{if(e.isTrusted)activated=true;},true);
  document.addEventListener('null:mute',e=>{if(e.detail)stopVoice();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice();});
  window.addEventListener('pagehide',()=>{stopVoice();ui?.setDrone(false);});
  // An inline, skippable boot/recovery sequence. Never intercept exit or navigation.
  let sequence=null;
  const nodeStatus=document.querySelector('.connection-status');
  const baseNodeStatus=nodeStatus?.textContent;
  function detailLog(text){const box=document.querySelector('.log-box');if(box&&!Array.from(box.querySelectorAll('.nd-log')).some(n=>n.textContent===text))box.append(el('p','nd-log danger',text));}
  function stopSequence(){if(!sequence)return;clearInterval(sequence.timer);sequence.panel.remove();sequence=null;if(nodeStatus)nodeStatus.textContent=baseNodeStatus;}
  function runSequence(anchor,kind,steps){
    stopSequence();if(paused()||!anchor)return;
    const panel=el('section','nd-sequence');panel.setAttribute('aria-label','가상 시스템 처리');
    const head=el('div','nd-head');head.append(el('span','',kind),el('span','nd-percent','00%'));
    const bar=el('progress','nd-progress');bar.max=100;bar.value=0;bar.setAttribute('aria-label','처리 진행률');
    const logs=el('div','nd-logs');const skip=el('button','nd-skip','처리 연출 건너뛰기');skip.type='button';skip.addEventListener('click',stopSequence);
    panel.append(head,bar,logs,skip);anchor.before(panel);
    let n=0;const tick=()=>{if(n>=steps.length){stopSequence();return;}const [text,bad]=steps[n];logs.append(el('div',bad?'nd-error':'',text));bar.value=Math.round((n+1)/steps.length*100);head.lastChild.textContent=String(bar.value).padStart(2,'0')+'%';if(activated)ui?.play(bad?'deny':'tick');n++;};
    sequence={panel,timer:setInterval(tick,420)};if(nodeStatus)nodeStatus.textContent=kind.includes('RESTART')?'● REINITIALIZING':'● CHANNEL DEGRADED';tick();
  }
  if(entry){
    if(get('null-archive-boot-v146',true)!=='1'){
      put('null-archive-boot-v146','1',true);
      runSequence(entry.querySelector('.workspace'),'ENIKK / NODE INITIALIZATION',[
        ['[OK] SECURITY KERNEL / LOADED'],['[OK] DIRECTIVE Ø / VERIFIED'],['[ERR] NODE REGISTRY / NO MATCH',true],['[OK] ACCESS CONTROL / ACTIVE']]);
    }else if(json(AN).ending&&unlocked()&&!paused()){
      runSequence(entry.querySelector('.workspace'),'ENIKK / SESSION REINITIALIZATION',[
        ['[RUN] PREVIOUS SESSION / TERMINATE'],['[ERR] SESSION ALREADY TERMINATED',true],['[RUN] LOCAL BUFFER / RECONSTRUCT'],['[ERR] SESSION OWNER / SAME ENTITY',true]]);
      document.title='NULL ARCHIVE | SESSION ALREADY EXISTS';
    }
    document.getElementById('retry')?.addEventListener('click',stopSequence,true);
  }
  // An original schematic surveillance feed, not captured real footage.
  let cctv=null, frame=null, camStatus=null, camCaption=null, signal=null;
  function createCCTV(){
    const host=document.getElementById('overview');if(!host)return;
    cctv=el('section','nd-cctv');cctv.id='null-surveillance';cctv.setAttribute('aria-label','가상 시설 감시 기록');
    const header=el('div','nd-head');header.append(el('span','','FACILITY / CAM_00'),camStatus=el('span','nd-error','SIGNAL / PARTIAL'));
    frame=el('div','nd-frame');frame.innerHTML=`<svg viewBox="0 0 640 260" role="img" aria-label="가상 지하 복도 감시 기록 도식" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="nd-floor" x2="0" y2="1"><stop stop-color="#283139"/><stop offset="1" stop-color="#080c0f"/></linearGradient><pattern id="nd-scan" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4" stroke="#93a9a9" stroke-opacity=".09"/></pattern></defs><rect width="640" height="260" fill="#10171c"/><path d="M0 0L245 75H395L640 0V260L395 170H245L0 260Z" fill="#20282d"/><path d="M0 260L245 170H395L640 260Z" fill="url(#nd-floor)"/><rect x="245" y="75" width="150" height="95" fill="#0b1014" stroke="#465258"/><path d="M0 0L245 75M640 0L395 75M0 260L245 170M640 260L395 170M320 170V260" stroke="#4c5a5e" fill="none"/><g stroke="#445055" fill="none"><path d="M90 28V229M550 28V229M155 48V204M485 48V204M208 65V185M432 65V185"/></g><path d="M225 0H415L365 45H275Z" fill="#84918e" opacity=".32"/><path d="M280 74H360" stroke="#85938f" stroke-width="3" opacity=".48"/><g class="nd-shadow" fill="#020405"><circle cx="338" cy="116" r="8"/><path d="M330 125H346L350 153H342L345 169H338L335 151L332 169H325L329 150Z"/></g><rect width="640" height="260" fill="url(#nd-scan)"/><g class="nd-corruption" fill="#64737b"><rect x="0" y="101" width="640" height="3" opacity=".26"/><rect x="260" y="187" width="380" height="5" opacity=".2"/></g><path d="M12 35V12H35M605 12H628V35M12 225V248H35M605 248H628V225" fill="none" stroke="#839193" opacity=".65"/><text x="20" y="29" fill="#a5b0b0" font-size="11" font-family="monospace">CAM_00 / RECONSTRUCTED</text><text x="20" y="241" fill="#a5b0b0" font-size="11" font-family="monospace">LOCATION / NOT REGISTERED</text></svg>`;
    camCaption=el('p','nd-caption','물리적 소재지 : 확인 불가 / 원본 영상 말소 · 복원 도식');cctv.append(header,frame,camCaption);host.append(cctv);
    syncCamera();
  }
  function syncCamera(){if(!frame)return;const anomaly=!paused()&&seen('Ø-001');frame.classList.toggle('nd-altered',anomaly);camStatus.textContent=anomaly?'FRAME / 000184 → 000183':'SIGNAL / PARTIAL';camCaption.textContent=anomaly?'복원 프레임의 인원 검출 결과가 일치하지 않습니다. 영상 수정 이력 : 없음.':'물리적 소재지 : 확인 불가 / 원본 영상 말소 · 복원 도식';}
  function communication(){if(!dialog?.open||locked())return;const host=dialog.querySelector('.anomaly-event')||document.getElementById('documentBody');if(!host||host.querySelector('.nd-communication'))return;
    const panel=el('aside','nd-communication');panel.append(el('div','nd-error','INCOMING / SOURCE Ø / AUTH UNKNOWN'),el('p','','본 시설에는 감시 장치가 존재하지 않습니다.'),el('p','','영상 기록의 송신 주체 : 현재 세션 이전'),el('small','','수신 확인 요청은 생성되지 않았습니다.'));host.append(panel);
  }
  let codeBefore=null;
  function corruptCode(){const code=document.getElementById('documentCode');if(!code||!dialog?.open||locked())return;codeBefore=code.textContent;code.textContent='CLASSIFIED DOCUMENT / Ø-003 → Ø-00?';code.classList.add('nd-error');}
  function restoreCode(){const code=document.getElementById('documentCode');if(codeBefore!==null&&code){code.textContent=codeBefore;code.classList.remove('nd-error');}codeBefore=null;}
  function syncDrone(){const risk=field('위험 등급');ui?.setDrone(!!(dialog?.open&&!locked()&&!paused()&&(record()==='Ø-003'||record()==='Ø-000'||/^IV\b|^Ø(?:\s|$)/.test(risk))));}
  function connection(){if(state.loss||paused())return;state.loss=true;save();detailLog('[ERR] NULL-E009 / CONTROL CHANNEL INTERRUPTION RECORDED');runSequence(document.getElementById('records'),'ENIKK / CHANNEL RECOVERY',[
    ['[ERR] CONTROL CHANNEL / SIGNAL LOST',true],['[RUN] LOCAL RECORD BUFFER / RETAIN'],['[RUN] ALTERNATE CHANNEL / CHECK'],['[OK] CONNECTION / RESTORED']]);}
  function reboot(){if(state.reboot||paused()||!unlocked())return;state.reboot=true;save();detailLog('[ERR] NULL-E000 / REINITIALIZED WITH PREVIOUS SESSION OWNER');runSequence(document.getElementById('records'),'ENIKK / VIRTUAL SYSTEM RESTART',[
    ['[ERR] TERMINATION / UNVERIFIED',true],['[RUN] VOLATILE BUFFER / REBUILD'],['[OK] RECORD INDEX / RETAINED'],['[ERR] SESSION OWNER / UNCHANGED',true]]);voice('reboot');document.title='NULL ARCHIVE | REINITIALIZED';}
  let active='';
  if(dialog){createCCTV();if(state.loss)detailLog('[ERR] NULL-E009 / CONTROL CHANNEL INTERRUPTION RECORDED');if(state.reboot)detailLog('[ERR] NULL-E000 / REINITIALIZED WITH PREVIOUS SESSION OWNER');new MutationObserver(()=>{
    if(dialog.open){active=record();syncDrone();}
    else{const previous=active;active='';stopVoice();restoreCode();ui?.setDrone(false);document.title=title;syncCamera();if(previous==='Ø-003'&&seen('Ø-003'))connection();if(previous==='Ø-000'&&json(AN).ending)reboot();}
  }).observe(dialog,{attributes:true,attributeFilter:['open']});}
  document.addEventListener('null:scene',e=>{const key=e.detail;if(paused())return;voice(key);
    if(key==='Ø-001'){syncCamera();document.title='NULL ARCHIVE | CHECKSUM MISMATCH';}
    if(key==='Ø-002'){communication();document.title='NULL ARCHIVE | SIGNAL CORRUPTED';}
    if(key==='Ø-003'){corruptCode();document.title='NULL ARCHIVE | TWO VALID DIRECTIVES';}
    if(key==='Ø-000'&&unlocked())document.title='NULL ARCHIVE | NEXT SESSION EXISTS';
  });
  document.addEventListener('null:pause',e=>{if(e.detail){stopSequence();stopVoice();restoreCode();document.title=title;document.querySelectorAll('.nd-communication').forEach(n=>n.remove());}syncCamera();syncDrone();});
  document.addEventListener('null:reset',()=>{state.loss=false;state.reboot=false;save();document.querySelectorAll('.nd-log').forEach(n=>n.remove());stopSequence();stopVoice();restoreCode();document.title=title;syncCamera();syncDrone();});
  window.addEventListener('pageshow',()=>{syncCamera();syncDrone();});
})();
