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
let consoleHost=null, terminalOut=null, relayLink=null, guide=null, clueShelf=null, commandInput=null, logBox=document.querySelector('.log-box');
function log(text){if(logBox&&!Array.from(logBox.querySelectorAll('.arg-log')).some(n=>n.textContent===text))logBox.append(el('p','arg-log danger',text));}
function sync(){if(!dialog)return;document.querySelectorAll('.arg-log').forEach(n=>n.remove());for(const id of Object.keys(episodes))if(state.observed[id])log(`[ERR] ${id} / SECONDARY OBSERVATION RETAINED`);if(Object.keys(state.clues).length)log('[WARN] RESIDUAL INDEX / QUERY CHANNEL DETECTED');if(gate())log('[ERR] UNREGISTERED RELAY / ACCESS RESTORED');if(state.revision)log('[ERR] REV.02 / RESTORED');if(state.camera)log('[ERR] CAM_00 / FRAME 000183 RETAINED');if(state.last)log(`[ERR] DIRECTIVE / ${state.last} / RESULT RETAINED`);if(consoleHost)consoleHost.hidden=!Object.keys(state.clues).length; if(relayLink)relayLink.hidden=!gate();refreshGuide();}
function textOut(lines,bad=false){if(!terminalOut)return;terminalOut.replaceChildren(...lines.map(t=>el('p',bad?'arg-error':'',t)));sound(bad?'deny':'recover');}
function terminalCommand(input){const raw=input.trim().normalize('NFKC');let q=raw.toUpperCase().replace(/\s+/g,' ');if(!q)return;
 if(/^(도움말|도움|명령어|명령 목록)$/.test(q))q='HELP';
 if(/^(상태|상태 확인|진행 상태)$/.test(q))q='STATUS';
 if(/^(연결|열기|경로|경로 연결|경로 조회)$/.test(q))q='OPEN';
 q=q.replace(/^(검증|인증|확인)\s+/,'VERIFY ');
 if(/^[A-Z0-9]+(?:[-–—\s][A-Z0-9]+){2}$/.test(q))q='VERIFY '+q;
 if(q==='HELP'){textOut(['AVAILABLE COMMANDS / 명령 목록','상태 (STATUS) : 확보한 색인과 접근 상태 확인','검증 [식별자] (VERIFY) : 식별자만 입력해도 검증합니다.','연결 (OPEN) : 인증된 잔류 경로 조회','결합 순서는 말소 경로 보고서 및 잔류 색인에 남아 있습니다.']);return;}
 if(q==='STATUS'){textOut([`RESIDUAL INDEX : ${Object.keys(fragments).filter(id=>state.clues[id]).length}/3 · 잔류 색인 확보`, `RELAY : ${gate()?'RESTORED / 경로 복구 완료':'DENIED / 경로 접근 불허'}`,`PRIMARY RECORD : ${coreReady()?'OBSERVED / 최종 기록 열람 확인':'UNVERIFIED / 최종 기록 미열람'}`]);return;}
 if(q.startsWith('VERIFY ')){const value=q.slice(7).trim().replace(/[-–—\s]+/g,'-');if(!ready()){textOut(['[DENIED] RESIDUAL INDEX INCOMPLETE','잔류 색인이 부족합니다. 아래의 미확보 기록 참조를 대조하십시오.'],true);return;}if(value!=='CAM-183-012'){textOut(['[DENIED] IDENTIFIER VALIDATION FAILED','색인은 모두 확보되었습니다. 시설 → 프레임 → 교대 순서와 구분 기호를 확인하십시오.'],true);return;}state.access=true;save();sync();textOut(['[OK] RESIDUAL INDEX MATCH / 잔류 색인 일치','[ERR] UNREGISTERED RELAY / buffer-02.html','미등록 경로가 복구되었습니다. 아래 잔류 경로로 연결하십시오.']);return;}
 if(q==='OPEN'){if(!gate()){textOut(['[DENIED] RELAY NOT AUTHORIZED','잔류 식별자 검증이 선행되어야 합니다.'],true);return;}textOut(['[OK] ROUTE RESOLVED / buffer-02.html','아래의 잔류 경로를 통해 연결하십시오.']);relayLink.focus();return;}
 textOut(['[DENIED] UNKNOWN DIRECTIVE','등록되지 않은 명령입니다. 상태 또는 도움말을 입력하십시오.'],true);
}
const names={'Ø-000':'복구된 최종 기록','Ø-001':'귀환 인원 불일치 보고서','Ø-002':'기억 소거 실패 보고서','Ø-003':'열람자 식별 오류','Ø-005':'방주 지하 0층','Ø-007':'전파 수신 금지 지침','Ø-012':'기록보존소 내부 근무 지침'};
function recordLink(id){const a=link(id+' / '+(names[id]||'관련 기록'),'#records');a.classList.add('arg-reference');a.addEventListener('click',()=>{const search=document.getElementById('recordSearch');if(search){search.value=id;search.dispatchEvent(new Event('input',{bubbles:true}));search.form?.requestSubmit();}});return a;}
function refreshGuide(){if(!guide)return;const r=base().reads||{}, refs=[];let message='';
 if(!r['Ø-001']){message='최초 불일치는 귀환 인원 보고에서 확인되었습니다. 해당 기록의 원본을 대조하지 마십시오.';refs.push('Ø-001');}
 else if(r['Ø-001']<2){message='최초 열람 기록과 현재 보존본의 무결성 값이 일치하지 않습니다. 동일 문서의 재열람을 금지합니다.';refs.push('Ø-001');}
 else if(!r['Ø-002']||!r['Ø-003']){message='귀환 기록의 불일치는 기억 소거 및 열람자 식별 기록에서도 확인됩니다. 관련 기록의 교차 대조를 금지합니다.';if(!r['Ø-002'])refs.push('Ø-002');if(!r['Ø-003'])refs.push('Ø-003');}
 else if(!base().unlocked){message='열람 통제 지침의 기존 항목 수와 현재 항목 수가 일치하지 않습니다. 추가 항목에 기재된 식별자를 조회하지 마십시오.';}
 else if(!coreReady()){message='말소 기록의 복구가 확인되었습니다. 원본 열람을 불허합니다.';refs.push('Ø-000');}
 else {message='최종 원본 기록의 열람이 확인되었습니다. 잔류 경로의 통제 명령과 대조하지 마십시오.';}
 guide.replaceChildren(el('div','arg-kicker','CROSS-REFERENCE / 잔류 참조 기록'),el('p','arg-guide-text',message));refs.forEach(id=>guide.append(recordLink(id)));
 if(r['Ø-001']>=2&&r['Ø-002']&&r['Ø-003']&&!base().unlocked)guide.append(link('변경된 통제 지침 확인','#protocol'));
 if(!ready()){const next=Object.keys(fragments).find(id=>!state.clues[id]);guide.append(el('p','arg-guide-note',Object.keys(state.clues).length?'잔류 색인 간 참조 관계가 확인되었습니다. 다음 기록과의 대조를 금지합니다.':'별도 참조 기록: 등록되지 않은 정차 위치에서 미확인 감시 장치의 식별자가 확인되었습니다.'));guide.append(recordLink(next));}
 if(Object.keys(state.clues).length)guide.append(link('미등록 질의 채널 확인','#arg-terminal'));
 if(gate())guide.append(link('복구된 잔류 경로 연결','buffer-02.html'));
 if(!clueShelf)return;clueShelf.replaceChildren(el('div','arg-kicker','RESIDUAL INDEX / 확보된 잔류 색인'));
 Object.entries(fragments).forEach(([id,[label,token]])=>{const row=el('div','arg-index-row');row.append(el('span','',label+' · '+id));if(state.clues[id]){row.append(btn(token+' 삽입',()=>{const val=commandInput.value.trim();commandInput.value=val?val.replace(/[-\s]+$/,'')+'-'+token:token;commandInput.focus();}));}else row.append(recordLink(id));clueShelf.append(row);});
 clueShelf.append(el('p','arg-guide-note','확보된 값을 01 → 02 → 03 순으로 연결하십시오. 값만 입력해도 검증됩니다.'));
}

if(dialog){
 consoleHost=el('section','arg-panel');consoleHost.id='arg-terminal';consoleHost.hidden=true;
 consoleHost.append(el('div','arg-kicker','05 / RESIDUAL QUERY CHANNEL'),el('h2','','미등록 질의 채널'),el('p','','ENIKK : 본 단말기의 질의 기능은 승인되지 않았습니다.'));
 const form=el('form','arg-form'), label=el('label','','명령 입력'), input=el('input','arg-input');input.id='arg-command';input.type='text';input.autocomplete='off';input.maxLength=100;input.placeholder='식별자 또는 한국어 명령';commandInput=input;label.htmlFor=input.id;const send=el('button','arg-button','전송');send.type='submit';form.append(label,input,send);form.addEventListener('submit',e=>{e.preventDefault();terminalCommand(input.value);input.value='';});
 terminalOut=el('div','arg-output');terminalOut.setAttribute('role','status');terminalOut.append(el('p','','[IDLE] 명령 대기 / 도움말 · 상태'));
 relayLink=link('잔류 경로 연결 ↗','buffer-02.html');relayLink.hidden=true;clueShelf=el('div','arg-index');const commands=el('div','arg-quick');commands.append(btn('상태 확인',()=>terminalCommand('상태')),btn('명령 목록',()=>terminalCommand('도움말')));consoleHost.append(clueShelf,form,commands,terminalOut,relayLink,link('말소 경로 보고서 / 404','404.html'));document.getElementById('logs').after(consoleHost);guide=el('aside','arg-guide');document.getElementById('overview').insertBefore(guide,document.getElementById('null-surveillance')); 
 let timer=null,active='',elapsed=0,last=0;
 function stop(){clearInterval(timer);timer=null;active='';}
 function open(){stop();if(!dialog.open)return;const id=field('문서 식별번호');if(field('보존 상태')==='말소')return; if(id==='Ø-001'&&state.revision){const history=dialog.querySelector('.doc-history');if(history&&!history.querySelector('.arg-restored-rev')){const li=el('li','arg-restored-rev');li.append(el('strong','arg-error','REV.02 / RESTORED'),el('p','','검문 담당자의 서명은 여섯 번째 개체의 귀환 이전에 등록되었습니다. 개정 요청 주체는 작성 사실을 부인합니다.'));history.insertBefore(li,history.children[1]||null);}}if(!episodes[id])return;active=id;
 const host=document.getElementById('documentBody');if(!state.observed[id]&&!host.querySelector('.arg-observation-note')){const note=el('p','arg-guide-note arg-observation-note',paused()?'부차 관측이 중지되어 있습니다. 시간 기반 연출 설정을 확인하십시오.':'부차 관측 결과 : 확인 중. 검증 결과가 확정될 때까지 기록을 유지하십시오.');host.prepend(note);}if(fragments[id]){const [label,token,hint]=fragments[id];const clue=el('aside','arg-clue');clue.append(el('div','arg-kicker','RESIDUAL INDEX / '+label),el('p','',hint),el('strong','arg-token',token));host.append(clue);if(!host.querySelector('.arg-clue-pointer')){const pointer=el('a','arg-guide-note arg-clue-pointer','잔류 색인 검출 / 본문 하단의 참조 기록');clue.id='arg-current-clue';pointer.href='#arg-current-clue';pointer.addEventListener('click',e=>{e.preventDefault();clue.scrollIntoView({block:'start'});});host.prepend(pointer);}state.clues[id]=true;save();sync();}
 if(state.observed[id]||paused())return;elapsed=0;last=performance.now();timer=setInterval(()=>{const now=performance.now(),delta=Math.min(now-last,300);last=now;if(!dialog.open||active!==id||paused()){stop();return;}if(document.hidden)return;elapsed+=delta;if(elapsed<5000)return;clearInterval(timer);timer=null;const [title,before,after,detail]=episodes[id];const panel=el('aside','arg-event');panel.setAttribute('role','status');panel.append(el('div','arg-kicker','SECONDARY OBSERVATION / '+id),el('h3','',title),el('p','arg-before',before),el('p','arg-error',after),el('p','',detail));const first=host.querySelector('.document-section');if(first)first.after(panel);else host.append(panel);state.observed[id]=true;host.querySelector('.arg-observation-note')?.remove();save();sync();sound('warning');},250);
 }
 new MutationObserver(()=>{if(dialog.open)open();else stop();sync();}).observe(dialog,{attributes:true,attributeFilter:['open']});
 document.addEventListener('null:pause',e=>{if(e.detail){stop();document.querySelectorAll('.arg-event').forEach(n=>n.remove());}else if(dialog.open){document.querySelectorAll('.arg-clue,.arg-clue-pointer,.arg-observation-note').forEach(n=>n.remove());open();}});
 document.addEventListener('null:reset',()=>{stop();state=fresh();save();terminalOut.replaceChildren(el('p','','[IDLE] 명령 대기 / 도움말 · 상태'));sync();});
 const resultNode=document.getElementById('searchResult');if(resultNode)new MutationObserver(refreshGuide).observe(resultNode,{childList:true,characterData:true,subtree:true});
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
 if(!coreReady())control.append(el('p','arg-error','원본 Ø-000의 복구 및 열람 기록이 필요합니다. Ø-001의 귀환 인원 불일치, Ø-002의 기억 소거, Ø-003의 식별 오류를 대조한 뒤 열람 통제 지침을 확인하십시오.'));
 else {control.append(btn('명령 A / 격리 유지',()=>choose('A')),btn('명령 B / 기록 보존',()=>choose('B')));if(fullReady())control.append(btn('명령 C / 동시 판정',()=>choose('C')));else {control.append(el('p','','동시 판정은 모든 부차 관측과 두 잔류 기록의 복원 이후에만 요청할 수 있습니다. 문서를 열어 두고 관측 결과가 갱신될 때까지 확인하십시오.'));const missing=Object.keys(episodes).filter(id=>!state.observed[id]);if(missing.length)control.append(el('p','arg-guide-note','미관측 기록 : '+missing.join(' / ')));if(!state.revision||!state.camera)control.append(el('p','arg-guide-note','미복원 기록 : '+[!state.revision?'REV.02':'',!state.camera?'CAM_00':''].filter(Boolean).join(' / ')));}}
 if(state.last&&endings[state.last]){const [t,a,b]=endings[state.last];const result=el('div','arg-event');result.setAttribute('role','status');result.append(el('div','arg-kicker',`RESULT / ${state.last}`),el('h3','',t),el('p','',a),el('p','arg-error',b));control.append(result);}
 control.append(el('p','arg-kicker',`보존된 판정 : ${state.endings.length}/3`));room.append(control,link('기록보존소로 복귀','archive.html#logs'));
 };render();
 // Reuse the original audio system and add its existing mute control on this page.
 window.addEventListener('pageshow',()=>{state=Object.assign(fresh(),read(KEY));render();});
}
})();
