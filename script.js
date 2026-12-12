/* NULL ARCHIVE / ENTRY SECURITY E02. Fictional, local presentation only. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const terminal=$('terminal'), retry=$('retry'), eventLog=$('eventLog');
  const statusText=$('status'), message=$('message'), visitor=$('visitor'), errorCode=document.querySelector('.error-code'), warning=document.querySelector('.warning');
  const buttonText=$('buttonText'), phaseLabel=$('phaseLabel'), nodeState=$('nodeState'), sessionLabel=$('sessionLabel'), signal=$('entrySignal');
  const ui=window.NULL_INTERFACE, fx=window.NULL_ENTRY_INTERFERENCE;
  let stage=0, busy=false, disturbanceTimer=0;
  const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(_){return null;}};
  let paused=read('null-archive-anomaly-v1')?.paused===true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function log(text,error=false){const li=document.createElement('li');li.textContent=text;if(error)li.className='err';eventLog.append(li);while(eventLog.children.length>40)eventLog.firstElementChild.remove();requestAnimationFrame(()=>{eventLog.scrollTop=eventLog.scrollHeight;});}
  function disturbance(){if(paused||reduced.matches||document.hidden)return;clearTimeout(disturbanceTimer);terminal.removeAttribute('data-disturbance');void errorCode.offsetWidth;terminal.dataset.disturbance='on';disturbanceTimer=setTimeout(()=>terminal.removeAttribute('data-disturbance'),520);}
  function screen(threat,code,alert,title,detail,info,button,signalText){terminal.dataset.threat=threat;errorCode.textContent=code;warning.textContent=alert;statusText.textContent=title;message.textContent=detail;visitor.textContent=info;buttonText.textContent=button;signal.textContent=signalText;}
  function finish(next){stage=next;terminal.dataset.phase=String(next);phaseLabel.textContent=`0${next} / 03`;busy=false;retry.disabled=false;ui?.finishEntry(next);disturbance();}
  log('[OK] SECURITY MODULE LOADED');log('[ERR] NODE REGISTRY / NO MATCH',true);log('[DENIED] ACCESS AUTHORIZATION',true);log('[WARN] DIRECTIVE Ø / 추가 접근 금지',true);
  const saved=read('null-archive-progress-v1');if(saved&&(saved.unlocked===true||Object.values(saved.reads||{}).some(n=>Number.isInteger(n)&&n>0))){log('[WARN] PREVIOUS SESSION TRACE RETAINED',true);sessionLabel.textContent='SESSION / TRACE DETECTED';}
  // Preserve detail.js boot and reinitialization state, but consolidate the displayed logs.
  document.addEventListener('DOMContentLoaded',()=>{const logs=terminal.querySelector('.nd-sequence .nd-logs');if(logs){const seen=new Set();const mirror=()=>{for(const n of logs.children){if(!seen.has(n)){seen.add(n);log(n.textContent,n.classList.contains('nd-error'));}}};mirror();new MutationObserver(mirror).observe(logs,{childList:true});}if(!paused)setTimeout(disturbance,300);});
  document.addEventListener('null:pause',e=>{paused=!!e.detail;if(paused){clearTimeout(disturbanceTimer);terminal.removeAttribute('data-disturbance');}});
  window.addEventListener('pageshow',e=>{if(e.persisted&&stage===3){busy=false;retry.disabled=false;}});
  retry.addEventListener('click',()=>{
    if(busy)return;busy=true;retry.disabled=true;
    if(stage===3){fx?.clear();fx?.stop();signal.textContent='RELAY / SOURCE UNKNOWN';log('[ERR] CONNECTION / SOURCE UNKNOWN · 연결 주체 미확인',true);disturbance();if(ui)ui.transfer('archive.html');else location.href='archive.html';return;}
    ui?.startEntry(stage);
    fx?.burst(stage+1);fx?.cue(stage===0?'reject':stage===1?'conflict':'reject');
    if(stage===0){
      signal.textContent='BLOCK / VERIFYING';buttonText.textContent='차단 명령 처리 중…';statusText.textContent='비인가 세션을 차단합니다.';message.textContent='제0호 통제 명령을 집행합니다. 접속 기록을 대조합니다.';visitor.textContent='ENIKK / TERMINATION REQUEST';log('[RUN] SESSION IDENTIFICATION');
      setTimeout(()=>{log('[ERR] TERMINATION / UNVERIFIED',true);disturbance();},650);
      setTimeout(()=>{screen('conflict','409','IDENTIFICATION CONFLICT','종료된 세션이 응답했습니다.','현재 접속 기록은 최초 접속 이전에 이미 생성되었습니다. 해당 기록의 말소 여부를 확인합니다.','이전 접속자의 생존 여부 : 확인 불가','이전 세션 검증','SESSION / TIMESTAMP CONFLICT');log('[ERR] SESSION TIMESTAMP CONFLICT',true);sessionLabel.textContent='SESSION / CONFLICT';finish(1);},1500);
    }else if(stage===1){
      signal.textContent='DELETION / VERIFYING';buttonText.textContent='말소 기록 확인 중…';statusText.textContent='세션 복구를 차단합니다.';message.textContent='말소된 세션의 응답 경로를 확인합니다.';visitor.textContent='ENIKK / DELETION CHECK';log('[RUN] DELETION RECORD CHECK');
      setTimeout(()=>{log('[ERR] SESSION ALREADY TERMINATED',true);disturbance();},760);
      setTimeout(()=>{screen('denied','403','ENIKK SECURITY INTERVENTION','세션 복구를 불허합니다.','해당 세션은 영구 말소 처리되었습니다. 추가적인 접근을 금지합니다.','말소된 세션으로부터 복구 요청이 수신되었습니다.','수신된 요청 확인','LOCK / RECOVERY DENIED');log('[ERR] RECOVERY REQUEST / SOURCE DELETED',true);finish(2);},1800);
    }else if(stage===2){
      signal.textContent='ENIKK / OVERRIDE ACTIVE';buttonText.textContent='통제 명령 집행 중…';statusText.textContent='요청을 강제 차단합니다.';message.textContent='에닉의 통제 권한을 재확립합니다.';visitor.textContent='ENIKK SECURITY : INTERVENTION';log('[RUN] ACCESS CONTROL OVERRIDE');
      setTimeout(()=>{screen('failure','503','SECURITY CONTROL FAILURE','차단 명령이 거부되었습니다.','명령의 수신 주체를 확인할 수 없습니다. 세션 종료가 불가능합니다.','ENIKK SECURITY : FAILED','통제권 복구 실패…','CONTROL SIGNAL / LOST');log('[ERR] OVERRIDE REJECTED',true);log('[ERR] CONTROL CHANNEL / SIGNAL LOST',true);ui?.entryFailure();fx?.burst(3);fx?.cue('failure');disturbance();},1200);
      setTimeout(()=>{log('[ERR] SESSION OWNER / SAME ENTITY',true);disturbance();},1900);
      setTimeout(()=>{screen('restored','000','UNAUTHORIZED SESSION RESTORED','접근 통제권 상실','에닉의 승인 없이 연결이 복구되었습니다. 추가 열람을 금지합니다.','연결을 허용한 주체 : 식별 불가','미등록 기록보존소 연결','ENIKK / CONTROL LOST');nodeState.textContent='● CONTROL LOST';sessionLabel.textContent='SESSION / RESTORED';log('[ERR] SESSION RESTORED WITHOUT AUTHORIZATION',true);fx?.clear();fx?.cue('lost');finish(3);},3000);
    }
  });
})();
