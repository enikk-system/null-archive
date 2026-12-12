/* NULL ARCHIVE / 02.016.3 — view state and fictional revocation only. */
(()=>{'use strict';
const BASE='null-archive-progress-v1',AN='null-archive-anomaly-v1',ARG='null-archive-arg-v1',KEY='null-archive-revocation-v1';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{};}catch(_){return {};}};
let revoked=read(KEY);const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(revoked));}catch(_){}};
const base=()=>typeof progress!=='undefined'?progress:read(BASE);
const records=document.getElementById('records'), dialog=document.getElementById('recordDialog'), log=document.querySelector('.log-box');if(!records||!dialog)return;
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
const field=label=>[...document.querySelectorAll('#documentMeta .metadata-row')].find(r=>r.querySelector('.metadata-label')?.textContent.trim()===label)?.querySelector('.metadata-value')?.textContent.trim()||'';
const readCount=id=>Number(base().reads?.[id])||0;
const observed=id=>Boolean(read(AN).seen?.[id]||read(ARG).observed?.[id]);
const ids=Array.from({length:12},(_,i)=>'Ø-'+String(i+1).padStart(3,'0')).concat('Ø-000');
const descriptions={"Ø-001": "마리안 사건 이후 별도 귀환 검문 절차가 시행되었다는 별도 기록.", "Ø-002": "NIMPH 문제와 기억 소거 이후의 별도 연구 사고.", "Ø-003": "에닉의 과거 거래 기록에 접근한 감사 세션에 대한 후속 기록.", "Ø-004": "방주 봉쇄 직후 남은 구조 작전 편성표.", "Ø-005": "지상에서 발견된 설비를 조사한 방주 시설반의 후속 사고.", "Ø-006": "방주 진입이 거부된 시기의 별도 구조 교신 보존본.", "Ø-007": "침공 당시 대피 방송을 보존하던 방송국의 잔류 신호.", "Ø-008": "옛 연구시설의 자료가 발굴된 뒤 생긴 제조 이력 사고.", "Ø-009": "두 차례의 대피 명부 대조에서 확인된 인구 오류.", "Ø-010": "방주가 지상으로 나아가는 시기의 환경 출력 점검 기록.", "Ø-011": "에닉의 판단 체계를 사후 검토하던 보안반의 사고 기록.", "Ø-012": "방주 폐쇄 시기와 지상 이동 이후 자료가 섞여 발견된 인계 지침.", "Ø-000": "말소 처리된 기록의 원본 확인 불가"};
const risks={I:'잔류',II:'국소',III:'전파',IV:'치명','Ø':'정의 불가'};
const bar=make('div','ops-index-bar'), counter=make('div','ops-counter'), filters=make('div','ops-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','기록 목록 열람 상태 필터');bar.append(counter,filters);const search=records.querySelector('.archive-search');(search||records.querySelector('.section-intro')).after(bar);
let filter='all';const labels={all:'전체',unread:'미열람',read:'열람 이력',observed:'이상현상',revoked:'강제 종료'};
for(const [key,label] of Object.entries(labels)){const b=make('button','ops-filter',label);b.type='button';b.dataset.filter=key;b.addEventListener('click',()=>{filter=key;refresh();});filters.append(b);}
const report=make('div','ops-termination-report');report.hidden=true;report.setAttribute('role','status');bar.after(report);
function syncLog(){if(!log)return;for(const id of Object.keys(revoked)){if(!revoked[id]||log.querySelector(`[data-revocation="${id}"]`))continue;const p=make('p','ops-revocation-log danger',`[DENIED] ${id} / ACCESS REVOKED — 열람 인가가 회수되어 문서가 강제 종료되었습니다. 재열람 요청은 가능합니다.`);p.dataset.revocation=id;log.append(p);}}
function refresh(){const all=ids.filter(id=>readCount(id)>0).length;const text=`열람 이력 ${all} / ${ids.length} · 등록 색인 ${ids.length}`;if(counter.textContent!==text)counter.textContent=text;for(const b of filters.children)b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
for(const card of records.querySelectorAll(':scope > .record')){const id=card.querySelector('.record-top > span')?.textContent.trim();if(!ids.includes(id))continue;const n=readCount(id),obs=observed(id),cut=!!revoked[id],clue=!!read(ARG).clues?.[id],restored=id==='Ø-000'&&base().unlocked;const locked=id==='Ø-000'&&!restored;const risk=window.NULL_DOCUMENT_DATA?.[id]?.risk;const signature=JSON.stringify([n,obs,cut,clue,restored,risk]);if(card.dataset.opsSignature!==signature){card.dataset.opsSignature=signature;card.dataset.read=n?'yes':'no';card.dataset.revoked=cut?'yes':'no';card.querySelector('.ops-record-state')?.remove();card.querySelector('.ops-record-desc')?.remove();const tags=make('div','ops-record-state');const tag=(t,c)=>tags.append(make('span','ops-tag '+c,t));tag(locked?'말소 / 미열람':n?`열람 이력 ${n}회`:'미열람',n?'is-read':'is-unread');if(!locked&&risk&&risks[risk])tag(`위험 ${risk} / ${risks[risk]}`,'risk-'+(risk==='Ø'?'unknown':risk));if(obs)tag('이상현상 관측','is-observed');if(clue)tag('잔류 색인 확보','is-observed');if(restored)tag('비인가 복구','is-observed');if(cut)tag('강제 종료 이력','is-revoked');const action=card.querySelector('.record-button');if(action)action.textContent=cut?'문서 재열람 요청':'문서 열람 요청';card.querySelector('.record-top').after(tags);const desc=make('div','ops-record-desc',restored?'비인가 복구된 원본 기록':descriptions[id]);card.querySelector('p')?.after(desc);}
card.hidden=!(filter==='all'||filter==='read'&&n>0||filter==='unread'&&!n||filter==='observed'&&obs||filter==='revoked'&&cut);}
const shown=[...records.querySelectorAll(':scope > .record')].filter(c=>!c.hidden).length;const visible=`${labels[filter]} · 표시 ${shown}건`;if(counter.dataset.visible!==visible)counter.dataset.visible=visible;syncLog();}
// A reference/search always starts from the full status filter; existing query handler stays intact.
window.addEventListener('submit',e=>{if(e.target===search){filter='all';queueMicrotask(refresh);}},true);
let scheduled=false;const schedule=()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;refresh();});};
new MutationObserver(schedule).observe(records,{childList:true});if(log)new MutationObserver(schedule).observe(log,{childList:true});
const camera=document.getElementById('null-surveillance'),slot=document.getElementById('ops-camera-slot');if(camera&&slot)slot.append(camera); // arg.js has already mounted its guide.
const guide=document.querySelector('#overview > .arg-guide'),summary=document.querySelector('.ops-summary');if(guide&&summary)summary.append(guide);
const cuts={'Ø-006':'종료된 교신에 대한 연속 열람을 불허합니다. 수신 기록을 격리합니다.','Ø-011':'상충하는 통제 명령 중 열람 인가 회수 명령이 이행되었습니다.'};
let active='',timer=null,elapsed=0,last=0,notice=null,phase=0;
function stop(){clearInterval(timer);timer=null;notice?.remove();notice=null;dialog.classList.remove('ops-revoking');phase=0;active='';}
function start(){stop();if(!dialog.open)return;const id=field('문서 식별번호');active=id;schedule();if(!cuts[id]||revoked[id]||read(AN).paused||field('보존 상태')==='말소')return;elapsed=0;last=performance.now();timer=setInterval(()=>{const now=performance.now(),dt=Math.min(now-last,300);last=now;if(!dialog.open||active!==id||read(AN).paused){stop();return;}if(document.hidden)return;elapsed+=dt;
// First access is revoked before the ARG observation; the next access allows the observation.
if(!phase&&elapsed>=2400){phase=1;elapsed=0;dialog.classList.add('ops-revoking');notice=make('aside','ops-cut-notice');notice.setAttribute('role','alert');notice.append(make('div','ops-cut-code','ENIKK / NULL-E009 / ACCESS REVOKED'),make('div','ops-cut-symbol','!'),make('strong','','접근 불허'),make('div','ops-cut-sub','열람 권한이 회수되었습니다'),make('p','',cuts[id]),make('div','ops-cut-count','문서 종료까지 2초'));const header=dialog.querySelector('.document-header');dialog.append(notice);window.NULL_INTERFACE?.play('revocation');}
else if(phase){const label=notice?.querySelector('.ops-cut-count');if(label){const t=`문서 종료까지 ${Math.max(0,Math.ceil((2000-elapsed)/1000))}초`;if(label.textContent!==t)label.textContent=t;}if(elapsed>=2000){revoked[id]=true;persist();stop();dialog.close();report.hidden=false;report.textContent=`ENIKK / ${id} 열람 인가가 회수되어 문서가 종료되었습니다. 원본은 보존되어 있습니다. 잔류 기록의 재열람 요청이 가능합니다. 미관측 상태라면 재열람 후 관측을 완료하십시오.`;refresh();}}
},100);}
new MutationObserver(()=>{if(dialog.open)start();else{stop();schedule();}}).observe(dialog,{attributes:true,attributeFilter:['open']});
document.addEventListener('null:pause',e=>{if(e.detail)stop();else if(dialog.open)start();});
document.addEventListener('null:reset',()=>{stop();revoked={};persist();log?.querySelectorAll('.ops-revocation-log').forEach(p=>p.remove());report.hidden=true;filter='all';refresh();});
window.addEventListener('pageshow',()=>{revoked=read(KEY);schedule();});window.addEventListener('storage',e=>{if(e.key===KEY)revoked=read(KEY);if([KEY,BASE,AN,ARG].includes(e.key))schedule();});refresh();
})();
