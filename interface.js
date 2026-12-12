/* NULL ARCHIVE / BUILD 02.014.5 — sound and staged interface feedback */
(() => {
  'use strict';
  const KEY = 'null-archive-muted-v1', ARRIVAL = 'null-archive-arrival-v1';
  const read = (key, store='localStorage') => { try { return window[store].getItem(key); } catch (_) { return null; } };
  const write = (key,value,store='localStorage') => { try { window[store].setItem(key,value); } catch (_) {} };
  const entry = document.getElementById('terminal');
  const dialog = document.getElementById('recordDialog');
  let muted = read(KEY) === '1', context = null, master = null, anomalyBus = null, lastClick = -Infinity;
  let pendingCue = null;
  let drone = null, droneWanted = false;
  let pendingArrival = read(ARRIVAL,'sessionStorage') === '1' && !!dialog;
  const controls = [];
  const Audio = window.AudioContext || window.webkitAudioContext;
  const palette = {
    click: [[0,880,.045,.10,'sine'],[.024,540,.035,.06,'triangle']],
    start: [[0,480,.10,.12,'sine'],[.12,680,.09,.09,'sine']],
    tick: [[0,1000,.035,.07,'sine']],
    revocation: [[0,760,.22,.42,'triangle'],[0,390,.19,.19,'square'],[.30,610,.22,.42,'triangle'],[.30,310,.20,.19,'square'],[.60,210,.32,.28,'triangle']],
    deny: [[0,210,.16,.20,'triangle'],[.19,155,.22,.18,'triangle']],
    warning: [[0,620,.12,.15,'triangle'],[.17,620,.12,.15,'triangle'],[.35,350,.20,.14,'sine']],
    recover: [[0,390,.12,.14,'sine'],[.13,520,.12,.14,'sine'],[.26,780,.23,.13,'sine']],
    open: [[0,330,.09,.12,'sine'],[.10,510,.14,.10,'sine']],
    close: [[0,480,.07,.10,'sine'],[.08,260,.11,.09,'sine']],
    corrupt: [[0,420,.18,.14,'triangle'],[.28,310,.10,.13,'triangle'],[.52,427,.22,.11,'triangle'],[.78,150,.18,.12,'sine']],
    conflict: [[0,440,.34,.10,'triangle'],[.12,465,.34,.09,'triangle'],[.56,225,.24,.14,'sine']],
    ending: [[0,160,.45,.14,'sine'],[.22,173,.40,.09,'sine'],[.75,110,.40,.12,'triangle']]
  };
  function make(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
  function syncMute(){
    for(const b of controls){b.textContent=muted?'음향 OFF':'음향 ON';b.setAttribute('aria-label',muted?'음향 켜기':'음소거');b.setAttribute('aria-pressed',String(muted));b.classList.toggle('is-muted',muted);}
    if(master && context) {const t=context.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(muted||document.hidden?0:.60,t);}
    document.dispatchEvent(new CustomEvent('null:mute',{detail:muted}));
    syncDrone();
  }
  function initialize(){
    if(!Audio || muted) return null;
    try {
      if(!context){context=new Audio(); master=context.createGain();master.gain.value=0;master.connect(context.destination);anomalyBus=context.createGain();anomalyBus.connect(master);syncMute();}
      if(context.state!=='running') context.resume().then(onRunning).catch(()=>{}); else onRunning();
      return context;
    } catch (_) {return null;}
  }
  function onRunning(){syncDrone();arrival();if(pendingCue){const cue=pendingCue;pendingCue=null;if(performance.now()-cue.at<500)play(cue.kind,cue.anomalous);}}
  function arrival(){if(pendingArrival && context?.state==='running' && !muted && !document.hidden){pendingArrival=false;write(ARRIVAL,'0','sessionStorage');play('recover');}}
  function play(kind, anomalous=false){
    if(muted || document.hidden || !context || !master) return;
    if(context.state!=='running'){pendingCue={kind,anomalous,at:performance.now()};return;}
    const tones=palette[kind];if(!tones)return;
    if(kind==='click'){const now=performance.now();if(now-lastClick<75)return;lastClick=now;}
    try {
      const start=context.currentTime+.015;
      // New bus for every anomaly: a close or mute can cancel it without affecting UI cues.
      if(anomalous){stopAnomaly();anomalyBus=context.createGain();anomalyBus.connect(master);}
      for(const [offset,hz,duration,volume,type] of tones){
        const o=context.createOscillator(),g=context.createGain(),t=start+offset;
        o.type=type;o.frequency.setValueAtTime(hz,t);
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+Math.min(.018,duration/3));g.gain.exponentialRampToValueAtTime(.0001,t+duration);
        o.connect(g);g.connect(anomalous?anomalyBus:master);o.start(t);o.stop(t+duration+.01);o.onended=()=>{o.disconnect();g.disconnect();};
      }
      document.dispatchEvent(new CustomEvent('null:audio-cue',{detail:kind}));
    } catch (_) {}
  }
  // Quiet original low-frequency signal. Shares the existing master gain/mute.
  function syncDrone(){
    const allowed=droneWanted && !muted && !document.hidden && context?.state==='running' && master;
    if(!allowed && drone){try{drone.g.disconnect();drone.os.forEach(o=>{o.stop();o.disconnect();});}catch(_){}drone=null;}
    if(!allowed || drone)return;
    try{const g=context.createGain();g.gain.value=.018;g.connect(master);const os=[72,76,113].map((hz,i)=>{const o=context.createOscillator();o.type='sine';o.frequency.value=hz;const level=context.createGain();level.gain.value=i===2?.23:.65;o.connect(level);level.connect(g);o.start();o.onended=()=>level.disconnect();return o;});drone={g,os};}catch(_){}
  }
  function setDrone(on){droneWanted=!!on;syncDrone();}
  function scene(kind){document.dispatchEvent(new CustomEvent('null:scene',{detail:kind}));}
  function stopAnomaly(){if(anomalyBus){try{anomalyBus.disconnect();}catch(_){}anomalyBus=null;}}
  function toggle(){muted=!muted;write(KEY,muted?'1':'0');if(muted){pendingCue=null;stopAnomaly();}syncMute();if(!muted){initialize();if(context?.state==='running')play('click');}}
  function muteButton(cls){const b=make('button','na-mute '+cls);b.type='button';b.addEventListener('click',toggle);controls.push(b);return b;}
  document.body.append(muteButton('na-mute-fixed'));
  if(dialog){const h=dialog.querySelector('.document-header');const x=document.getElementById('closeRecordTop');if(h&&x){const group=make('div','na-header-actions');h.insertBefore(group,x);group.append(muteButton('na-mute-document'),x);}}
  syncMute();
  window.addEventListener('storage',e=>{if(e.key===KEY){muted=e.newValue==='1';if(muted)stopAnomaly();syncMute();}});
  window.addEventListener('pageshow',()=>{muted=read(KEY)==='1';syncMute();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAnomaly();syncMute();});
  window.addEventListener('pagehide',()=>{stopAnomaly();setDrone(false);if(context&&context.state==='running')context.suspend().catch(()=>{});});
  // Browser autoplay rules: unlock from an actual gesture, never force playback.
  for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,e=>{if(e.isTrusted && !muted && !e.target.closest?.('.na-mute'))initialize();},true);
  // Only try the automatic arrival cue where the browser grants activation.
  if(pendingArrival && !muted)initialize();

  // ENTRY: existing script controls the actual phase changes. This module only adds feedback.
  let entryJob=null, entryPanel=null;
  const stages=[
    {title:'접속 식별 정보 검증',duration:1500,steps:['SESSION TOKEN / READ','AUTHORIZATION TABLE / COMPARE','TIMESTAMP / VALIDATE']},
    {title:'말소 세션 무결성 검증',duration:1800,steps:['SESSION INDEX / SEARCH','DELETION RECORD / VERIFY','RECOVERY REQUEST / INSPECT']},
    {title:'접근 통제 권한 재확립',duration:3000,steps:['CONTROL SIGNATURE / VERIFY','OVERRIDE REQUEST / BLOCK','CONTROL CHANNEL / RETRY','SESSION STATE / RECONCILE']}
  ];
  function buildLoader(title,cls,canCancel=false){
    const panel=make('section','na-loader '+cls);panel.setAttribute('aria-label','시스템 처리 상태');
    const head=make('div','na-loader-head');head.append(make('span','na-loader-kicker','ENIKK / PROCESSING'),make('span','na-loader-percent','00%'));
    const label=make('div','na-loader-title',title),bar=make('progress','na-loader-bar');bar.max=100;bar.value=0;bar.setAttribute('aria-label','연출 진행률');
    const log=make('div','na-loader-log','[RUN] INITIALIZING');log.setAttribute('aria-live','off');
    panel.append(head,label,bar,log);
    if(canCancel){const b=make('button','na-loader-cancel','요청 취소');b.type='button';panel.append(b);}
    return {panel,head,label,bar,log,percent:head.lastChild};
  }
  function animate(loader, steps, duration, finish){
    let index=-1;const start=performance.now();
    const frame=()=>{const ratio=Math.min(1,(performance.now()-start)/duration);const n=Math.min(steps.length-1,Math.floor(ratio*steps.length));
      const v=ratio>=1?100:Math.min(96,Math.floor((1-Math.pow(1-ratio,1.4))*100));loader.bar.value=v;loader.percent.textContent=String(v).padStart(2,'0')+'%';
      if(n!==index){index=n;loader.log.textContent='[RUN] '+steps[n];if(n>0)play('tick');}
      if(ratio>=1){clearInterval(timer);if(finish)finish();}
    };const timer=setInterval(frame,65);frame();return ()=>clearInterval(timer);
  }
  function endEntry(){if(entryJob){entryJob();entryJob=null;}if(entryPanel){entryPanel.panel.remove();entryPanel=null;}entry?.removeAttribute('aria-busy');}
  function startEntry(stage){if(!entry)return;endEntry();const config=stages[stage];if(!config)return;
    entryPanel=buildLoader(config.title,'na-entry-loader');document.getElementById('retry').before(entryPanel.panel);entry.setAttribute('aria-busy','true');play('start');entryJob=animate(entryPanel,config.steps,config.duration);
  }
  function finishEntry(stage){endEntry();play(stage===1?'warning':stage===2?'deny':'recover');scene('entry-'+stage);}
  function entryFailure(){play('deny');if(entryPanel){entryPanel.label.textContent='통제 명령 거부 / 재검증 중';entryPanel.panel.classList.add('na-loader-error');}}
  function transfer(path){endEntry();entryPanel=buildLoader('미인가 연결 경로 복구','na-entry-loader');document.getElementById('retry').before(entryPanel.panel);play('recover');entryJob=animate(entryPanel,['NODE / RESOLVE','SESSION / TRANSFER'],650,()=>{write(ARRIVAL,'1','sessionStorage');window.location.href=path;});}
  function anomaly(id){play(id==='Ø-001'?'warning':id==='Ø-002'?'corrupt':id==='Ø-003'?'conflict':'ending',true);scene(id);}
  window.NULL_INTERFACE={play,stopAnomaly,startEntry,finishEntry,entryFailure,transfer,anomaly,setDrone,isMuted:()=>muted};

  // ARCHIVE: defer the original record/search handler briefly, without changing it.
  let job=null,replaying=false;
  function cancelJob(focus=true){if(!job)return;const old=job;job=null;old.stop?.();old.loader.panel.remove();old.target.removeAttribute('aria-busy');if(focus&&old.target.isConnected)old.target.focus({preventScroll:true});}
  function request(target,title,steps,duration,action){
    if(job){play('deny');return;}
    const loader=buildLoader(title,'na-archive-loader',true);document.body.append(loader.panel);target.setAttribute('aria-busy','true');
    const cancel=loader.panel.querySelector('.na-loader-cancel');cancel.addEventListener('click',()=>{cancelJob();play('close');});
    const current={loader,target,stop:null};job=current;play('start');
    current.stop=animate(loader,steps,duration,()=>{if(job!==current)return;job=null;loader.panel.remove();target.removeAttribute('aria-busy');if(!target.isConnected)return;replaying=true;try{action();}finally{replaying=false;}});
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&job){e.preventDefault();cancelJob();play('close');}},true);
  document.addEventListener('click',e=>{
    const button=e.target.closest?.('button,a[href]');if(!button||button.disabled||replaying||button.closest('.na-mute,.na-loader'))return;
    if(button.id==='retry'||button.id==='closeRecord'||button.id==='closeRecordTop')return;
    if(dialog && button.matches('#records .record-button')){
      e.preventDefault();e.stopImmediatePropagation();
      request(button,'기밀 기록 열람 요청',['RECORD INDEX / READ','ACCESS SIGNATURE / CHECK','DOCUMENT BUFFER / PREPARE'],720,()=>button.click());return;
    }
    if(button.matches('.search-row button'))return;
    if(button.matches('.anomaly-button')&&button.textContent.includes('잔류 버퍼'))return;
    play('click');
  },true);
  document.addEventListener('input',e=>{if(job && e.target.matches?.('#recordSearch') && job.target.closest('.archive-search'))cancelJob(false);});
  document.addEventListener('submit',e=>{
    if(!dialog||!e.target.matches('.archive-search')||replaying)return;
    e.preventDefault();e.stopImmediatePropagation();const form=e.target,query=form.querySelector('input')?.value.trim()||'';
    const target=form.querySelector('button[type=submit]')||form;
    request(target,query.toUpperCase()==='NULL-000'?'말소 기록 복구 요청':'기록 식별자 조회',['INDEX / QUERY','RECORD REGISTRY / VERIFY'],query.toUpperCase()==='NULL-000'?950:420,()=>{
      form.requestSubmit();const result=document.getElementById('searchResult')?.textContent||'';
      play(/거부|없습니다/.test(result)?'deny':/복구 완료/.test(result)?'recover':'open');
    });
  },true);
  if(dialog){new MutationObserver(()=>{if(dialog.open){const locked=document.getElementById('documentBody')?.querySelector(':scope > h3')?.textContent==='기록 복구 실패';play(locked?'deny':'open');}else{stopAnomaly();play('close');}}).observe(dialog,{attributes:true,attributeFilter:['open']});}
})();
