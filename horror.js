// NULL ARCHIVE / BUILD 02.014 / ANOMALY OBSERVATION MODULE
// Local fictional effects only. Does not modify original document data or progress.
(() => {
  'use strict';
  const KEY = 'null-archive-anomaly-v1';
  const BASE = 'null-archive-progress-v1';
  const ids = ['Ø-001', 'Ø-002', 'Ø-003', 'Ø-000'];
  const fresh = () => ({ seen: {}, prediction: '', ending: false, paused: false });
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; } };
  function load() {
    const s = read(KEY), result = fresh();
    if (s && typeof s === 'object') {
      for (const id of ids) if (s.seen?.[id] === true) result.seen[id] = true;
      if (['pending','confirmed'].includes(s.prediction)) result.prediction = s.prediction;
      result.ending = s.ending === true; result.paused = s.paused === true;
    }
    return result;
  }
  let state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} }
  function el(tag, text, cls) {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function button(text, action) {
    const b = el('button', text, 'anomaly-button'); b.type = 'button'; b.addEventListener('click', action); return b;
  }
  const dialog = document.getElementById('recordDialog');
  const entry = document.getElementById('terminal');
  const footer = document.querySelector('.system-footer');
  const controls = [];
  function updateControls() {
    for (const b of controls) {
      b.textContent = state.paused ? '시간 기반 연출 켜기' : '시간 기반 연출 끄기';
      b.setAttribute('aria-pressed', String(!state.paused));
    }
  }
  function toggle() {
    state.paused = !state.paused; save(); updateControls();
    if (dialog) {
      if (state.paused) { clearEffect(); stopAudio(); }
      else if (dialog.open) begin();
    } else if (entry) entryTrace();
  }
  if (footer) {
    const settings = el('div', null, 'anomaly-settings');
    const b = button('', toggle); controls.push(b);
    settings.append(b, el('small', '시간 기반 연출은 선택 사항입니다. 음향은 재생 버튼을 누를 때만 작동합니다.', 'anomaly-caption'));
    footer.append(settings);
  }
  updateControls();
  // Entry terminal: only display remembered fictional observations; leave the existing controls alone.
  const initialVisitor = document.getElementById('visitor')?.textContent;
  const initialLabel = document.getElementById('sessionLabel')?.textContent;
  function entryTrace() {
    if (!entry || entry.dataset.phase !== '0') return;
    const visitor = document.getElementById('visitor');
    const log = document.getElementById('eventLog');
    const label = document.getElementById('sessionLabel');
    if (!visitor || !log || !label) return;
    log.querySelectorAll('.anomaly-entry-log').forEach(n => n.remove());
    visitor.textContent = initialVisitor;
    label.textContent = initialLabel;
    if (state.paused) return;
    if (state.ending && read(BASE)?.unlocked === true) {
      visitor.textContent = '세션 종료 기록 : 존재함 / 종료 요청 : 미수신';
      label.textContent = 'SESSION / TERMINATION CONFLICT';
      log.append(el('li', '[ERR] NULL-E004 / SESSION CLOSED BEFORE OPEN', 'err anomaly-entry-log'));
      log.append(el('li', '[ERR] NULL-E009 / TERMINATION ALREADY RECORDED', 'err anomaly-entry-log'));
    } else if (Object.keys(state.seen).length) {
      visitor.textContent = '이전 관측 기록 : 보존 / 종료 시점 : 확인 불가';
      label.textContent = 'SESSION / OBSERVATION RETAINED';
      log.append(el('li', '[WARN] ANOMALOUS OBSERVATION RETAINED', 'err anomaly-entry-log'));
    }
  }
  if (entry) {
    entryTrace();
    window.addEventListener('pageshow', () => { state = load(); updateControls(); entryTrace(); });
  }
  // Explicitly requested signal playback. No microphone, network or automatic sound.
  let audio = null, audioTimer = null, playingButton = null;
  function stopAudio() {
    clearTimeout(audioTimer); audioTimer = null;
    if (audio) { const old = audio; audio = null; old.close().catch(() => {}); }
    if (playingButton) { playingButton.textContent = '손상 신호 재생'; playingButton = null; }
  }
  async function playSignal(b) {
    if (audio) { stopAudio(); return; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { b.textContent = '이 브라우저에서 재생 불가'; return; }
    try {
      const ctx = new Audio(); audio = ctx; playingButton = b; b.textContent = '신호 재생 중지';
      await ctx.resume(); if (audio !== ctx) return;
      const start = ctx.currentTime + .04;
      [[0, 420, .19], [.36, 310, .16], [.75, 420, .23]].forEach(([offset, freq, duration]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = start + offset;
        o.type = 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(.035, t+.04); g.gain.linearRampToValueAtTime(0, t+duration);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t+duration+.01);
      });
      audioTimer = setTimeout(stopAudio, 1300);
    } catch (_) { stopAudio(); b.textContent = '신호 재생 불가'; }
  }
  window.addEventListener('pagehide', stopAudio);
  if (!dialog) return;
  const body = document.getElementById('documentBody');
  const meta = document.getElementById('documentMeta');
  const logBox = document.querySelector('.log-box');
  const warning = dialog.querySelector('.document-warning');
  if (!body || !meta || !logBox || !warning) return;
  const toggleInDoc = button('', toggle); controls.push(toggleInDoc);
  toggleInDoc.classList.add('anomaly-doc-toggle'); warning.after(toggleInDoc); updateControls();
  let timer = null, generation = 0, activeId = '', effect = null, restore = null, warningText = null;
  const delays = { 'Ø-001': 8, 'Ø-002': 10, 'Ø-003': 9, 'Ø-000': 12 };
  function field(label) {
    return [...meta.querySelectorAll('.metadata-row')].find(r => r.querySelector('.metadata-label')?.textContent.trim() === label)?.querySelector('.metadata-value')?.textContent.trim() || '';
  }
  function clearEffect() {
    ++generation; clearInterval(timer); timer = null;
    if (restore) { restore(); restore = null; }
    if (effect) { effect.remove(); effect = null; }
    if (warningText !== null) { warning.textContent = warningText; warningText = null; }
    stopAudio();
  }
  function updateLogs() {
    logBox.querySelectorAll('.anomaly-log').forEach(n => n.remove());
    const lines = [];
    if (state.seen['Ø-001']) lines.push('[ERR] NULL-E002 / LIVE RECORD CHECKSUM MISMATCH');
    if (state.seen['Ø-002']) lines.push('[ERR] NULL-E006 / DELETION SOURCE NOT FOUND');
    if (state.seen['Ø-003']) lines.push('[ERR] NULL-E007 / TWO VALID DIRECTIVES');
    if (state.prediction) lines.push(state.prediction === 'confirmed' ? '[ERR] NULL-E004 / PREDICTED CLOSE EVENT CONFIRMED' : '[ERR] NULL-E004 / DOCUMENT CLOSE EVENT RECORDED BEFORE REQUEST');
    if (state.ending && read(BASE)?.unlocked === true) lines.push('[ERR] NULL-E000 / NEXT SESSION EXISTS BEFORE CREATION');
    for (const line of lines) logBox.append(el('p', line, 'danger anomaly-log'));
  }
  function setWarning(text) { warningText = warning.textContent; warning.textContent = text; }
  function makeEffect(code, title, text) {
    const panel = el('aside', null, 'anomaly-event');
    panel.setAttribute('role','status'); panel.setAttribute('aria-live','polite');
    panel.append(el('div', code, 'anomaly-kicker'), el('h3', title), el('p', text));
    effect = panel;
    const first = body.querySelector('.document-section');
    if (first) first.after(panel); else body.append(panel);
    return panel;
  }
  function replaceParagraph(target, replacement, masked = false) {
    if (!target) return;
    const original = [...target.childNodes];
    const oldClass = target.className;
    target.replaceChildren(el('span', replacement, masked ? 'anomaly-erased' : 'anomaly-altered'));
    restore = () => { if (target.isConnected) { target.replaceChildren(...original); target.className = oldClass; } };
  }
  function addSignal(panel) {
    const controls = el('div', null, 'anomaly-actions');
    const b = button('손상 신호 재생', () => playSignal(b));
    controls.append(b, el('small', '합성 신호 · 약 1초 · 선택 재생', 'anomaly-caption')); panel.append(controls);
  }
  function fire(id) {
    if (!dialog.open || state.paused || state.seen[id]) return;
    const first = body.querySelector('.document-section');
    const paragraphs = first ? [...first.querySelectorAll('p')] : [];
    if (id === 'Ø-001') {
      // Preserve the original five/six-count puzzle; only the witness sentence is affected.
      const witness = paragraphs.find(p => p.textContent.includes('지휘관'));
      replaceParagraph(witness, '해당 진술자의 귀환 기록은 존재하지 않는다.');
      setWarning('■ NULL-E002 / 기록 무결성 검증 실패');
      makeEffect('LIVE VALIDATION / NULL-E002', '검증 결과 불일치', '진술자의 신원 정보가 원본과 일치하지 않습니다. 기존 기록과의 대조를 금지합니다. 현 세션 수정 이력 : 없음.');
    } else if (id === 'Ø-002') {
      const target = paragraphs.at(-1);
      replaceParagraph(target, '████████████████████', true);
      setWarning('■ NULL-E006 / 문단 말소 처리');
      const panel = makeEffect('DELETION REPORT / NULL-E006', '말소 요청 처리 결과', '삭제 대상 기억의 원본을 확인할 수 없습니다. 해당 문단에 대한 열람 인가를 회수합니다.');
      const recover = button('잔류 버퍼 확인', () => {
        if (restore) { restore(); restore = null; }
        recover.disabled = true; recover.textContent = '잔류 버퍼 복원 완료';
        panel.append(el('p', (state.seen['Ø-001'] || (read(BASE)?.reads?.['Ø-001'] || 0) > 0) ? '잔류 데이터 / 출처 Ø-001 : 해당 진술자의 귀환 기록은 존재하지 않는다.' : '잔류 데이터 / 출처 미확정 : 해당 기록은 소거 절차 이전에 작성되지 않았습니다.', 'anomaly-cross'));
      });
      panel.append(recover); addSignal(panel);
    } else if (id === 'Ø-003') {
      setWarning('■ NULL-E007 / 인증 명령 상충');
      const panel = makeEffect('AUTHORITY CONFLICT / NULL-E007', '동일 인증 주체의 통제 명령', '두 명령의 인증 결과가 일치합니다. 우선순위를 결정할 수 없습니다.');
      for (const [n, text] of [['A','현재 문서의 열람을 종료하십시오.'],['B','현재 문서의 열람을 종료하지 마십시오.']]) {
        const order = el('div', null, 'anomaly-order'); order.append(el('span', `ENIKK / DIRECTIVE ${n} / AUTH VALID`, 'anomaly-kicker'), el('p', text)); panel.append(order);
      }
      panel.append(el('p', '이벤트 버퍼 : 문서 종료 처리 완료. / 종료 명령 수신 여부 : 미수신.', 'anomaly-cross'));
      state.prediction = 'pending'; addSignal(panel);
    } else if (id === 'Ø-000') {
      // Never bypass the original unlock condition or expose its content before recovery.
      if (field('보존 상태') === '말소' || body.querySelector(':scope > h3')?.textContent === '기록 복구 실패') return;
      setWarning('■ NULL-E000 / 세션 종료 시점 정의 불가');
      const panel = makeEffect('TERMINATION BUFFER / NULL-E000', '종료 처리 결과', '현재 세션의 종료 기록이 확인되었습니다. 다음 세션은 이미 생성되었습니다. 종료 명령에 대한 이행 결과를 검증할 수 없습니다.');
      panel.append(el('p','ENIKK : 방주의 존속을 우선합니다. 본 기록에 대한 추가 열람을 불허합니다.','anomaly-cross'));
      state.ending = true;
    }
    state.seen[id] = true; save(); updateLogs();
  }
  function begin() {
    clearEffect(); activeId = '';
    if (!dialog.open || state.paused) return;
    const id = field('문서 식별번호');
    if (!ids.includes(id) || field('보존 상태') === '말소' || body.querySelector(':scope > h3')?.textContent === '기록 복구 실패') return;
    activeId = id;
    if (state.seen[id]) return;
    const myGeneration = generation;
    let elapsed = 0, last = performance.now();
    timer = setInterval(() => {
      const now = performance.now(), delta = Math.min(1000, now-last); last = now;
      if (generation !== myGeneration || !dialog.open || state.paused) return;
      if (document.visibilityState === 'visible') elapsed += delta;
      if (elapsed >= delays[id]*1000) { clearInterval(timer); timer = null; fire(id); }
    }, 250);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAudio(); });
  // STEP 13's observer decorates first; our observer is registered after it.
  function finishDocument() {
    if (activeId === 'Ø-003' && state.prediction === 'pending') { state.prediction = 'confirmed'; save(); }
    activeId = ''; clearEffect(); updateLogs();
  }
  new MutationObserver(() => { if (dialog.open) begin(); else finishDocument(); }).observe(dialog, {attributes:true,attributeFilter:['open']});
  // Existing reset handler asks for confirmation. Observe its actual state replacement, not the click alone.
  const reset = document.querySelector('.reset-progress');
  if (reset) {
    let before = null, beforeSaved = null;
    reset.addEventListener('click', () => {
      before = typeof progress !== 'undefined' ? progress : null;
      beforeSaved = JSON.stringify(read(BASE));
    }, true);
    // Registered after the original bubble listener, which performs the confirmed reset.
    reset.addEventListener('click', () => {
      const accepted = before ? (typeof progress !== 'undefined' && progress !== before) : beforeSaved !== JSON.stringify(read(BASE));
      if (!accepted) return;
      const paused = state.paused; state = fresh(); state.paused = paused; save(); clearEffect(); activeId = ''; updateControls(); updateLogs();
    });
  }
  // Restore extension-only log lines after the original module refreshes its own dynamic lines.
  updateLogs();
  if (dialog.open) begin();
})();
