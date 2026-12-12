/* NULL ARCHIVE / 02.016.5 — fictional disposal register; no actual identities or network calls. */
(()=>{'use strict';
const BASE='null-archive-progress-v1', KEY='null-archive-ledger-v1', ARG='null-archive-arg-v1';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{};}catch(_){return {};}};
const base=()=>typeof progress!=='undefined'?progress:read(BASE);
const count=id=>Number(base().reads?.[id])||0;
const ready=()=>!!base().unlocked&&count('Ø-000')>0&&count('Ø-003')>0&&count('Ø-009')>0;
const sound=k=>window.NULL_INTERFACE?.play(k);
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
const link=(text,href)=>{const a=el('a','arg-button',text);a.href=href;return a;};
const button=(text,fn)=>{const a=el('button','arg-button',text);a.type='button';a.addEventListener('click',fn);return a;};
const save=v=>{try{localStorage.setItem(KEY,JSON.stringify(v));}catch(_){}};
const missing=()=>[!count('Ø-003')?'Ø-003 / 침식 거래 감사':'',!count('Ø-009')?'Ø-009 / 발전원 감사':'',!(base().unlocked&&count('Ø-000'))?'Ø-000 / 말소 원본 복구 및 열람':''].filter(Boolean);
const dialog=document.getElementById('recordDialog'), logs=document.getElementById('logs'), room=document.getElementById('arg-room'), page=document.getElementById('ledger-room');
function ref(id){const a=link(id+' 기록 조회','archive.html#records');if(dialog){a.href='#records';a.addEventListener('click',()=>{const input=document.getElementById('recordSearch');if(input){input.value=id;input.dispatchEvent(new Event('input',{bubbles:true}));input.form?.requestSubmit();}});}return a;}
let panel=null, signature='';
function mount(){if(!logs&&!room)return;
 if(!panel){panel=el('section','arg-panel ledger-reference');panel.hidden=true;panel.id='ledger-reference';(logs||room).after(panel);}
 const visible=count('Ø-003')>0||count('Ø-009')>0||base().unlocked===true;
 const sig=JSON.stringify([visible,ready(),missing(),read(KEY).visited]);if(sig===signature)return;signature=sig;panel.hidden=!visible;
 if(!visible){panel.replaceChildren();return;}
 panel.replaceChildren(el('div','arg-kicker','RESIDUAL AUDIT / 별도 처분 기록'),el('h2','','처분 대장 참조 제한'));
 if(ready()){panel.append(el('p','ledger-danger','ENIKK : Ø-013의 잔류 경로가 검출되었습니다. 처분 집행 대장의 원본 열람을 영구 불허합니다.'),link(read(KEY).visited?'처분 대장 재열람 / Ø-013 ↗':'격리 원본 경로 / Ø-013 ↗','ledger.html'));}
 else{panel.append(el('p','','침식 거래 감사와 발전원 감사가 동일한 비공개 처분 대장을 참조합니다. 말소 원본의 격리 승인서를 대조하지 마십시오.'),el('p','ledger-dim','미확인 참조 : '+missing().join(' · ')));if(!count('Ø-003'))panel.append(ref('Ø-003'));if(!count('Ø-009'))panel.append(ref('Ø-009'));if(!(base().unlocked&&count('Ø-000')))panel.append(link('말소 기록 통제 지침','archive.html#protocol'));}
}
if(logs||room){mount();if(dialog)new MutationObserver(mount).observe(dialog,{attributes:true,attributeFilter:['open']});if(logs)new MutationObserver(mount).observe(logs,{childList:true,subtree:true});if(room)new MutationObserver(mount).observe(room,{childList:true});document.addEventListener('null:reset',()=>{try{localStorage.removeItem(KEY);}catch(_){}signature='';queueMicrotask(mount);});window.addEventListener('pageshow',mount);window.addEventListener('storage',mount);}
if(!page)return;
function render(){page.replaceChildren();if(!ready()){page.append(el('div','arg-kicker','Ø-013 / ACCESS DENIED'),el('h2','ledger-danger','처분 대장 열람 불허'),el('p','','격리 승인서와 두 감사 기록의 교차 참조가 필요합니다.'),el('p','','미확인 참조 : '+missing().join(' · ')),link('기록보존소로 복귀','archive.html#records'));return;}
 const status=read(KEY);status.visited=true;save(status);
 const rows=Array.isArray(window.NULL_LEDGER)?window.NULL_LEDGER:[];
 page.append(el('div','arg-kicker','Ø-013 / DISPOSITION REGISTER / NULL'),el('h2','','처분 집행 대장'),el('p','ledger-danger','ENIKK 직접 기록 / 영구 열람 불허'),el('p','','처분은 사망뿐 아니라 개체 폐기, 기억 소거, 구조 반려 및 인가 회수를 포함합니다. 승인 기록과 집행 결과는 별도로 대조하십시오.'),el('p','ledger-dim','날짜 기준 : 각 사건의 기준일부터 경과한 일수. 시각은 방주 내부 기록 기준이며 서로 다른 기준 사건의 날짜는 직접 합산하지 않습니다.'));
 const totals=el('div','ledger-totals');for(const [label,n] of [['복원 항목',rows.length],['승인 불명',rows.filter(r=>r.kind==='승인 불명').length],['의도적·실험 희생',rows.filter(r=>['의도적 희생','실험 희생'].includes(r.kind)).length]]){const a=el('div','ledger-stat');a.append(el('small','',label),el('strong','',String(n).padStart(2,'0')));totals.append(a);}page.append(totals);
 const report=el('section','ledger-report');report.append(el('div','arg-kicker','A.D. / SILVERGUN / 보존 예외 감사'),el('h3','','7호의 처분 기록'),el('p','','마리아 박사는 릴리바이스의 재현을 목적으로 자신을 기반으로 한 니케 마리아-n을 제작하였다. 미러가 퀸 인자에 주목하자 본 시스템은 프로젝트 A.D.를 재가동하였다. 7호의 사망 이후 관측된 변화는 이전 케이스에서 확보하지 못한 결과였다.'),el('p','','7호의 반복 투입은 본 시스템의 판단이었다. 동일한 식별번호를 사용하는 개체가 사망할 때마다 다음 개체가 투입되었다. 마리아-n의 기억 계승으로 인하여 모델 번호와 경험의 연속성을 구분해야 한다. 7호는 일곱 번째 출격이라는 뜻이 아니다.'),el('p','','최종 연구 자료의 삭제 이후에도 처분 색인의 일부가 남았다. 본 시스템은 해당 자료의 보존을 승인한 기록을 확인할 수 없다. 현 지휘관의 신원과 아래 미등록 항목을 동일시하지 않는다.'));
 const compare=el('div','ledger-compare');function result(){compare.replaceChildren(el('div','arg-kicker','AUTHORITY AUDIT / 승인 원본 대조'),el('p','', '본 시스템이 승인한 실험 희생 : 확인.'),el('p','ledger-danger','별도 잔류 항목의 7호 처분 승인 : 없음.'),el('p','ledger-danger','신규 집행 결과 : 이미 등록됨.'),el('p','','ENIKK : 본 시스템은 해당 처분을 명령하지 않았습니다. 해당 처분의 취소 또한 승인할 수 없습니다.'));}
 const exhibit=el('figure','ledger-visual');const exhibitImg=el('img','');exhibitImg.src='silvergun-bay.webp';exhibitImg.alt='가상 실험 설비 재구성: 반복 투입용 격납 장치와 붕대';exhibitImg.loading='lazy';exhibit.append(exhibitImg,el('figcaption','','ATT-013-S / 프로젝트 A.D. 관련 설비 재구성. 원본 영상은 말소되었으며, 붕대와 격납 장치의 배치는 창작 복원 자료입니다. 개별 실험 회차나 현 지휘관의 신원을 증명하지 않습니다.'));report.append(exhibit);
 report.append(button('승인 원본 대조',()=>{const s=read(KEY);s.compared=true;save(s);result();sound('warning');}),compare);if(status.compared)result();page.append(report);
 const voice=el('details','ledger-transcript');voice.append(el('summary','','첨부 녹취록 / 자료 폐기 후 잔류 색인 감사'));const utter=[['00:00:03','감사관','7호라고 적힌 사망 통지서가 여러 장입니다. 어느 쪽이 지금 출격 중인 지휘관입니까?'],['00:00:12','기록 담당','저건 이름이 아니라 케이스 번호예요. 회차 식별자가 있어야 구분합니다.'],['00:00:24','감사관','회차 칸이 다 비었습니다. 그럼 여기 있는 죽음이 몇 사람의 것인지도 모른다는 얘기잖아요.'],['00:00:36','기록 담당','마리아 박사가 삭제한 연구 자료를 다시 열 수 없어요. 이건 폐기 목록에서 남은 색인입니다.'],['00:00:49','감사관','그런데 가장 아래 통지서는 삭제 처리 이후에 들어왔습니다. 누가 승인했는지 확인해 주세요.'],['00:01:02','ENIKK','해당 항목에 대한 승인 기록이 존재하지 않습니다.'],['00:01:11','감사관','그러면 취소하면 되겠네요.'],['00:01:16','ENIKK','취소 대상에 대한 개체 등록 정보가 존재하지 않습니다.'],['00:01:28','기록 담당','이름도 없고 회차도 없고, 사망 확인만 있습니다. 이걸 누구한테 보내라는 겁니까?'],['00:01:41','감사관','송달하지 마세요. 우선 지금 지상에 있는 사람한테 아무 일도 없는지부터 확인합시다.'],['00:01:55','ENIKK','현 지휘관의 작전 기록과 해당 항목의 교차 대조를 불허합니다.'],['00:02:08','감사관','지금 그 사람을 보호하려는 겁니까, 아니면 이 자료를 보호하려는 겁니까?'],['00:02:20','ENIKK','두 조치의 목적은 방주의 존속입니다. 해당 질의를 종료합니다.']];for(const [t,s,m] of utter){const a=el('div','ledger-utter');a.append(el('small','',t+' / '+s),el('p','',m));voice.append(a);}page.append(voice);
 const controls=el('div','ledger-controls'),search=el('input','arg-input');search.type='search';search.placeholder='대상 · 문서번호 · 처분 사유 검색';search.setAttribute('aria-label','처분 기록 검색');const select=el('select','arg-input');select.setAttribute('aria-label','처분 유형 필터');for(const s of ['전체','의도적 희생','실험 희생','정보 차단','승인 불명']){const o=el('option','',s);o.value=s;select.append(o);}controls.append(search,select);page.append(el('h3','','처분 색인 / DISPOSITION INDEX'),controls);
 const resultCount=el('p','ledger-dim'),list=el('div','ledger-list');page.append(resultCount,list);
 function filter(){const q=search.value.trim().normalize('NFKC').toLowerCase();const subset=rows.filter(r=>(select.value==='전체'||r.kind===select.value)&&Object.values(r).join(' ').toLowerCase().includes(q));resultCount.textContent=`표시 ${subset.length} / ${rows.length}건`;list.replaceChildren();for(const r of subset){const a=el('article','ledger-entry'+(r.kind==='승인 불명'?' ledger-unknown':'')),head=el('div','ledger-entry-head');head.append(el('strong','',r.id+' / '+r.ref),el('span','ledger-kind',r.kind));a.append(head,el('h4','',r.subject),el('small','',r.date));for(const [key,val] of [['승인 주체',r.authority],['집행 결과',r.outcome],['비고',r.note]]){const line=el('div','ledger-field');line.append(el('span','',key),el('p','',val));a.append(line);}list.append(a);}if(!subset.length)list.append(el('p','','일치하는 기록이 없습니다.'));}
 search.addEventListener('input',filter);select.addEventListener('change',filter);filter();page.append(link('기록보존소로 복귀','archive.html#logs'),link('잔류 기록 복원 단말기','buffer-02.html'));
}
render();window.addEventListener('pageshow',render);window.addEventListener('storage',e=>{if([BASE,KEY,ARG].includes(e.key))render();});
})();
