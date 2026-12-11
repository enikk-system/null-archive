/* NULL ARCHIVE / BUILD 02.016 — fictional ARG; no external requests, no voice. */
(() => {
'use strict';
const KEY='null-archive-arg-v1', BASE='null-archive-progress-v1', AN='null-archive-anomaly-v1';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{};}catch(_){return {};}};
const fresh=()=>({observed:{},clues:{},access:false,revision:false,camera:false,endings:[],last:''});
let state=Object.assign(fresh(),read(KEY));
state.observed=state.observed||{};state.clues=state.clues||{};state.endings=Array.isArray(state.endings)?state.endings:[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch(_){}};
const base=()=>typeof progress!=='undefined' ? progress : read(BASE);
const paused=()=>read(AN).paused===true;
const ui=()=>window.NULL_INTERFACE;
const sound=k=>ui()?.play(k);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,fn)=>{const n=el('button','arg-button',text);n.type='button';n.addEventListener('click',fn);return n;};
const link=(text,href)=>{const n=el('a','arg-button',text);n.href=href;return n;};
const dialog=document.getElementById('recordDialog');
const field=label=>[...document.querySelectorAll('#documentMeta .metadata-row')].find(r=>r.querySelector('.metadata-label')?.textContent.trim()===label)?.querySelector('.metadata-value')?.textContent.trim()||'';
const episodes={
 'Ø-004':['OPS / 배정 서명 대조','지휘관 배정 : 없음','지휘관 배정 : 현재 열람 세션','해당 세션의 출격 기록은 아직 생성되지 않았습니다.'],
 'Ø-005':['FAC / 승강기 정차 기록','정차 층 : 0','정차 층 : 현재 단말기','출입문 개폐 기록은 정상입니다. 출입 기록은 존재하지 않습니다.'],
 'Ø-006':['COM / 수신 예약','마지막 교신 : 종료','마지막 교신 : 종료 예정','종료 확인 신호가 종료 요청보다 먼저 수신되었습니다.'],
 'Ø-007':['COM / 편성표 대조','송출 상태 : 미송출','송출 상태 : 수신 완료','해당 단말기의 음성 출력 이력은 존재하지 않습니다.'],
 'Ø-008':['NKE / 제조 이력 조회','접수 대상 : 미등록 개체','접수 대상 : 현재 세션','제조 이력 없음. 정비 완료 서명은 이미 등록되어 있습니다.'],
 'Ø-009':['HUM / 집계 버퍼','인가된 열람자 : 000','인가된 열람자 : 001','증가분은 인원으로 분류하지 않습니다. 기존 집계값은 유효합니다.'],
 'Ø-010':['FAC / 환경 출력 검사','촬영 위치 : 방주 내부','촬영 위치 : 미등록 정차 층','촬영 종료 이후의 그림자가 원본 프레임에 남아 있습니다.'],
 'Ø-011':['SYS / 명령 대조','보존 명령 : 완료','말소 명령 : 완료','두 명령은 동시에 유효합니다. 원본 존재 여부 : 부정.'],
 'Ø-012':['FAC / 교대 명부','다음 근무자 : 미등록','다음 근무자 : 현재 세션','이전 근무자의 퇴실 기록 없이 교대 처리가 완료되었습니다.']
};
const fragments={
 'Ø-005':['01 / 시설 식별자','CAM','감시 장치의 식별자에서 밑줄 및 채널 번호를 제외한 값을 보존하십시오.'],
 'Ø-007':['02 / 잔류 프레임','183','미등록 편성표의 마지막 프레임은 000183입니다. 앞의 0을 제외하십시오.'],
 'Ø-012':['03 / 교대 문서','012','현재 교대자 문서번호에서 Ø-를 제외한 세 자리를 보존하십시오. 결합 형식: 01-02-03.']
};
const ready=()=>Object.keys(fragments).every(id=>state.clues[id]===true);
const gate=()=>state.access===true&&ready();
const coreReady=()=>base().unlocked===true&&(base().reads?.['Ø-000']||0)>0;
const fullReady=()=>state.revision&&state.camera&&Object.keys(episodes).every(id=>state.observed[id]);
const endings={
 A:['격리 유지 / CONTAINMENT','통제 명령을 재등록했습니다. 추가 열람 요청을 불허합니다.','격리된 기록 수량 : 확인 불가. 현재 접속 세션은 격리 대상에 포함되지 않았습니다.'],
 B:['기록 보존 / PRESERVATION','기록을 보존합니다. 열람 인가는 부여하지 않습니다.','보존 명부에 현재 세션의 종료 보고서가 추가되었습니다. 해당 보고서는 아직 작성되지 않았습니다.'],
 C:['판정 불가 / UNDEFINED','두 통제 명령의 이행 결과가 모두 유효합니다.','원본의 소유자 : 현재 세션. 최초 설립 승인 주체 : 현재 세션. 승인 요청은 수신되지 않았습니다.']
};
let consoleHost=null, terminalOut=null, relayLink=null, logBox=document.querySelector('.log-box');
function log(text){if(logBox&&!Array.from(logBox.querySelectorAll('.arg-log')).some(n=>n.textContent===text))logBox.append(el('p','arg-log danger',text));}
function sync(){if(!dialog)return;document.querySelectorAll('.arg-log').forEach(n=>n.remove());for(const id of Object.keys(episodes))if(state.observed[id])log(`[ERR] ${id} / SECONDARY OBSERVATION RETAINED`);if(Object.keys(state.clues).length)log('[WARN] RESIDUAL INDEX / QUERY CHANNEL DETECTED');if(gate())log('[ERR] UNREGISTERED RELAY / ACCESS RESTORED');if(state.revision)log('[ERR] REV.02 / RESTORED');if(state.camera)log('[ERR] CAM_00 / FRAME 000183 RETAINED');if(state.last)log(`[ERR] DIRECTIVE / ${state.last} / RESULT RETAINED`);if(consoleHost)consoleHost.hidden=!Object.keys(state.clues).length; if(relayLink)relayLink.hidden=!gate();}
function textOut(lines,bad=false){if(!terminalOut)return;terminalOut.replaceChildren(...lines.map(t=>el('p',bad?'arg-error':'',t)));sound(bad?'deny':'recover');}
function terminalCommand(input){const q=input.trim().toUpperCase().replace(/\s+/g,' ');if(!q)return;
 if(q==='HELP'){textOut(['AVAILABLE: STATUS / VERIFY <KEY> / OPEN / HELP','식별자 결합 순서는 잔류 색인에 기재되어 있습니다.']);return;}
 if(q==='STATUS'){textOut([`RESIDUAL INDEX : ${Object.keys(fragments).filter(id=>state.clues[id]).length}/3`,`RELAY : ${gate()?'RESTORED':'DENIED'}`,`PRIMARY RECORD : ${coreReady()?'OBSERVED':'UNVERIFIED'}`]);return;}
 if(q.startsWith('VERIFY ')){if(!ready()||q!=='VERIFY CAM-183-012'){textOut(['[DENIED] IDENTIFIER VALIDATION FAILED','잔류 색인 또는 입력값이 일치하지 않습니다.'],true);return;}state.access=true;save();sync();textOut(['[OK] RESIDUAL INDEX MATCH','[ERR] UNREGISTERED RELAY / buffer-02.html','OPEN 명령으로 경로를 조회하십시오.']);return;}
 if(q==='OPEN'){if(!gate()){textOut(['[DENIED] RELAY NOT AUTHORIZED'],true);return;}textOut(['[OK] ROUTE RESOLVED / buffer-02.html','아래의 잔류 경로를 통해 연결하십시오.']);relayLink.focus();return;}
 textOut(['[DENIED] UNKNOWN DIRECTIVE','HELP / STATUS'],true);
}
if(dialog){
 consoleHost=el('section','arg-panel');consoleHost.id='arg-terminal';consoleHost.hidden=true;
 consoleHost.append(el('div','arg-kicker','05 / RESIDUAL QUERY CHANNEL'),el('h2','','미등록 질의 채널'),el('p','','ENIKK : 본 단말기의 질의 기능은 승인되지 않았습니다.'));
 const form=el('form','arg-form'), label=el('label','','명령 입력'), input=el('input','arg-input');input.id='arg-command';input.type='text';input.autocomplete='off';input.maxLength=100;input.placeholder='HELP';label.htmlFor=input.id;const send=el('button','arg-button','전송');send.type='submit';form.append(label,input,send);form.addEventListener('submit',e=>{e.preventDefault();terminalCommand(input.value);input.value='';});
 terminalOut=el('div','arg-output');terminalOut.setAttribute('role','status');terminalOut.append(el('p','','[IDLE] HELP / STATUS'));
 relayLink=link('잔류 경로 연결 ↗','buffer-02.html');relayLink.hidden=true;consoleHost.append(form,terminalOut,relayLink,link('말소 경로 보고서 / 404','404.html'));document.getElementById('logs').after(consoleHost);
 let timer=null,active='',elapsed=0,last=0;
 function stop(){clearInterval(timer);timer=null;active='';}
 function open(){stop();if(!dialog.open)return;const id=field('문서 식별번호');if(field('보존 상태')==='말소')return; if(id==='Ø-001'&&state.revision){const history=dialog.querySelector('.doc-history');if(history&&!history.querySelector('.arg-restored-rev')){const li=el('li','arg-restored-rev');li.append(el('strong','arg-error','REV.02 / RESTORED'),el('p','','검문 담당자의 서명은 여섯 번째 개체의 귀환 이전에 등록되었습니다. 개정 요청 주체는 작성 사실을 부인합니다.'));history.insertBefore(li,history.children[1]||null);}}if(!episodes[id])return;active=id;
 const host=document.getElementById('documentBody');if(fragments[id]){const [label,token,hint]=fragments[id];const clue=el('aside','arg-clue');clue.append(el('div','arg-kicker','RESIDUAL INDEX / '+label),el('p','',hint),el('strong','arg-token',token));host.append(clue);state.clues[id]=true;save();sync();}
 if(state.observed[id]||paused())return;elapsed=0;last=performance.now();timer=setInterval(()=>{const now=performance.now(),delta=Math.min(now-last,300);last=now;if(!dialog.open||active!==id||paused()){stop();return;}if(document.hidden)return;elapsed+=delta;if(elapsed<5000)return;clearInterval(timer);timer=null;const [title,before,after,detail]=episodes[id];const panel=el('aside','arg-event');panel.setAttribute('role','status');panel.append(el('div','arg-kicker','SECONDARY OBSERVATION / '+id),el('h3','',title),el('p','arg-before',before),el('p','arg-error',after),el('p','',detail));const first=host.querySelector('.document-section');if(first)first.after(panel);else host.append(panel);state.observed[id]=true;save();sync();sound('warning');},250);
 }
 new MutationObserver(()=>dialog.open?open():stop()).observe(dialog,{attributes:true,attributeFilter:['open']});
 document.addEventListener('null:pause',e=>{if(e.detail){stop();document.querySelectorAll('.arg-event').forEach(n=>n.remove());}else if(dialog.open){document.querySelectorAll('.arg-clue').forEach(n=>n.remove());open();}});
 document.addEventListener('null:reset',()=>{stop();state=fresh();save();terminalOut.replaceChildren(el('p','','[IDLE] HELP / STATUS'));sync();});
 window.addEventListener('pageshow',()=>{const saved=read(KEY);if(Object.keys(saved).length)state=Object.assign(fresh(),saved);sync();});
 sync();
}
const room=document.getElementById('arg-room');
if(room){
 const render=()=>{room.replaceChildren();if(!gate()){room.append(el('h2','arg-error','접근 불허'),el('p','','잔류 색인 인증이 확인되지 않았습니다.'),link('기록보존소로 복귀','archive.html#records'));return;}
 room.append(el('div','arg-kicker','CONTROL MIRROR / AUTHORIZATION NULL'),el('h2','','잔류 기록 복원 단말기'),el('p','','이 단말기는 정식 관리자 권한을 부여하지 않습니다. 원본 기록의 복구 요청만 처리합니다.'));
 const rev=el('section','arg-panel');rev.append(el('h3','','Ø-001 / REV.02'),el('p','','등록 개정 이력에서 누락된 두 번째 개정본입니다.'));if(state.revision){rev.append(el('p','arg-error','REV.02 / RESTORED'),el('p','','검문 담당자의 서명은 여섯 번째 개체의 귀환 이전에 등록되었습니다. 개정 요청 주체는 해당 서명을 작성한 사실을 부인합니다.'),el('p','','개정 이력의 복원 이후에도 현 세션 수정 이력은 없음으로 유지됩니다.'));}else rev.append(btn('누락 개정본 복원',()=>{state.revision=true;save();sound('recover');render();}));room.append(rev);
 const cam=el('section','arg-panel');cam.append(el('h3','','CAM_00 / FRAME 000183'));if(state.camera){const img=el('img','arg-camera');img.src='frame-000183.svg';img.alt='가상 복도 감시 도식: 여섯 번째 출입문과 미확인 형체';cam.append(img,el('p','','FRAME 000183 / 인원 검출 001 / 등록 근무자 000'),el('p','arg-error','프레임의 저장 시각은 카메라 설치 이전입니다.'));}else cam.append(btn('잔류 프레임 복원',()=>{state.camera=true;save();sound('recover');render();}));room.append(cam);
 const control=el('section','arg-panel');control.append(el('h3','','ENIKK / 최종 통제 명령'),el('p','',`부차 관측 : ${Object.keys(episodes).filter(id=>state.observed[id]).length}/9 · 원본 최종 기록 : ${coreReady()?'열람 확인':'미확인'}`));
 const choose=id=>{if(!coreReady()||(id==='C'&&!fullReady())){sound('deny');return;}if(!state.endings.includes(id))state.endings.push(id);state.last=id;save();sound('ending');render();};
 if(!coreReady())control.append(el('p','arg-error','원본 Ø-000의 복구 및 열람 기록이 필요합니다.'));
 else {control.append(btn('명령 A / 격리 유지',()=>choose('A')),btn('명령 B / 기록 보존',()=>choose('B')));if(fullReady())control.append(btn('명령 C / 동시 판정',()=>choose('C')));else control.append(el('p','','동시 판정은 모든 부차 관측과 두 잔류 기록의 복원 이후에만 요청할 수 있습니다.'));}
 if(state.last&&endings[state.last]){const [t,a,b]=endings[state.last];const result=el('div','arg-event');result.setAttribute('role','status');result.append(el('div','arg-kicker',`RESULT / ${state.last}`),el('h3','',t),el('p','',a),el('p','arg-error',b));control.append(result);}
 control.append(el('p','arg-kicker',`보존된 판정 : ${state.endings.length}/3`));room.append(control,link('기록보존소로 복귀','archive.html#logs'));
 };render();
 // Reuse the original audio system and add its existing mute control on this page.
 window.addEventListener('pageshow',()=>{state=Object.assign(fresh(),read(KEY));render();});
}
})();
