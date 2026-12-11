// NULL ARCHIVE / STEP 13 / 문서 표현 확장 모듈
// 기존 archive.js의 열람, 검색, 진행 상태는 수정하지 않습니다.
(() => {
  'use strict';
  const dialog = document.getElementById('recordDialog');
  const title = document.getElementById('documentTitle');
  const meta = document.getElementById('documentMeta');
  const body = document.getElementById('documentBody');
  const closing = document.getElementById('documentClosing');
  if (!dialog || !title || !meta || !body || !closing) return;
  const extras = window.NULL_DOCUMENT_DATA || {};
  const risks = {
    I: ['TRACE', '잔류'], II: ['LOCAL', '국소'], III: ['PROPAGATION', '전파'],
    IV: ['CRITICAL', '치명'], 'Ø': ['UNDEFINED', '정의 불가']
  };
  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = String(text);
    if (cls) node.className = cls;
    return node;
  }
  // HTML을 해석하지 않고 허용된 서식만 DOM으로 변환합니다.
  function inline(node, value) {
    const s = String(value ?? '');
    const pattern = /\[\[(REDACT|DEL|ADD|B):([^\]\n]*)\]\]|█+/g;
    let offset = 0;
    for (const m of s.matchAll(pattern)) {
      node.append(document.createTextNode(s.slice(offset, m.index)));
      if (!m[1] || m[1] === 'REDACT') {
        const len = m[1] ? Math.max(1, Math.min(32, Number.parseInt(m[2], 10) || 8)) : Math.min(32, m[0].length);
        const mask = el('span', '█'.repeat(len), 'doc-redact');
        mask.setAttribute('aria-label', '검열된 정보');
        node.append(mask);
      } else {
        const tag = {DEL:'del', ADD:'ins', B:'strong'}[m[1]];
        node.append(el(tag, m[2], 'doc-mark-' + m[1].toLowerCase()));
      }
      offset = m.index + m[0].length;
    }
    node.append(document.createTextNode(s.slice(offset)));
  }
  function format(node) {
    const s = node.textContent;
    if (!s.includes('[[') && !s.includes('█')) return;
    node.replaceChildren(); inline(node, s);
  }
  function valueOf(label) {
    return [...meta.querySelectorAll('.metadata-row')].find(row => row.querySelector('.metadata-label')?.textContent.trim() === label)?.querySelector('.metadata-value')?.textContent.trim() || '';
  }
  function row(label, value) {
    const r = el('div', null, 'metadata-row doc-extra-row');
    r.append(el('span', label, 'metadata-label'), el('span', value, 'metadata-value'));
    meta.append(r);
  }
  function section(code, label) {
    const s = el('section', null, 'doc-annex');
    s.dataset.docExtra = 'true';
    s.append(el('div', code, 'doc-kicker'), el('h3', label));
    return s;
  }
  function safeImagePath(path) {
    // 동일 사이트의 정적 이미지 경로만 지원합니다.
    return typeof path === 'string' && /^(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|gif|svg)$/i.test(path) && !path.split('/').some(p => p === '..' || p === '.');
  }
  function decorate() {
    dialog.querySelectorAll('[data-doc-extra]').forEach(n => n.remove());
    meta.querySelectorAll('.doc-extra-row').forEach(n => n.remove());
    const id = valueOf('문서 식별번호');
    const state = valueOf('보존 상태');
    const locked = state === '말소' || body.querySelector(':scope > h3')?.textContent === '기록 복구 실패';
    const data = !locked && Object.hasOwn(extras, id) ? extras[id] : {};
    const risk = risks[data.risk] || null;
    const stamp = el('div', null, 'doc-dossier'); stamp.dataset.docExtra = 'true';
    const ident = el('div', null, 'doc-dossier-id');
    ident.append(el('span', 'ARK / INCIDENT DOSSIER', 'doc-kicker'), el('strong', id || 'UNREGISTERED'), el('span', locked ? 'RECORD UNAVAILABLE' : 'CONTROLLED RECORD / ' + (data.revision || 'UNVERIFIED'), 'doc-kicker'));
    const seal = el('div', null, 'doc-seal');
    seal.append(el('strong', locked ? 'EXPUNGED' : (valueOf('보안 등급') || 'NULL')), el('span', locked ? '말소 기록' : '열람 인가 없음'), el('small', 'ENIKK / DIRECTIVE Ø'));
    stamp.append(ident, seal); title.before(stamp);
    if (locked) return; // 복구 전에는 부가 문서나 단서도 표시하지 않습니다.
    const riskPanel = el('div', null, 'doc-risk'); riskPanel.dataset.docExtra = 'true';
    riskPanel.dataset.level = risk ? data.risk : 'unknown';
    const mark = el('strong', risk ? data.risk : '—', 'doc-risk-mark');
    const info = el('div', null, 'doc-risk-info');
    info.append(el('span', 'INCIDENT RISK / 이상현상 위험 등급', 'doc-kicker'), el('strong', risk ? risk.join(' / ') : '미분류'), el('span', (data.categories || []).join(' / ') || '분류 코드 미등록', 'doc-kicker'));
    riskPanel.append(mark, info); meta.before(riskPanel);
    row('분류 코드', (data.categories || []).join(' / ') || '미등록');
    row('위험 등급', risk ? data.risk + ' / ' + risk[1] : '미분류');
    row('보존 코드', data.preservation || 'UNRESOLVED');
    row('개정 번호', data.revision || '확인 불가');
    row('무결성 검증', data.integrity || 'UNVERIFIED');
    // 기존 '수정 이력 없음'을 현재 세션의 변경 기록으로 명확히 구분합니다.
    [...meta.querySelectorAll('.metadata-label')].find(n => n.textContent === '문서 수정 이력')?.replaceChildren('현 세션 수정 이력');
    body.querySelectorAll('.document-section p').forEach(format);
    meta.querySelectorAll('.metadata-value').forEach(format);
    if (data.notes?.length) {
      const s = section('SUPPLEMENT / REDACTED', '통제 부록');
      for (const line of data.notes) { const p = el('p'); inline(p, line); s.append(p); }
      body.append(s);
    }
    if (data.transcript?.rows?.length) {
      const t = data.transcript, s = section('ATTACHMENT / TRANSCRIPT', t.label || '녹취 기록');
      const frame = el('div', null, 'doc-transcript');
      frame.append(el('div', t.code || 'TRANSCRIPT', 'doc-attachment-head'));
      for (const item of t.rows) {
        const r = el('div', null, 'doc-transcript-row');
        const text = el('div', null, 'doc-transcript-text');
        const p = el('p'); inline(p, item.text);
        text.append(el('strong', item.speaker || '미식별'), p);
        r.append(el('span', item.time || '--:--:--', 'doc-time'), text); frame.append(r);
      }
      if (t.end) frame.append(el('div', t.end, 'doc-attachment-foot'));
      s.append(frame); body.append(s);
    }
    if (data.attachments?.length) {
      const s = section('ATTACHMENT / EVIDENCE', '첨부 자료');
      for (const a of data.attachments) {
        const fig = el('figure', null, 'doc-evidence');
        fig.append(el('div', `${a.code || 'ATTACHMENT'} / ${a.status || 'UNVERIFIED'}`, 'doc-attachment-head'));
        const fail = el('div', '첨부 데이터를 불러올 수 없습니다.', 'doc-evidence-fail');
        if (safeImagePath(a.src)) {
          const img = el('img'); img.src = a.src; img.alt = a.alt || '첨부 기록'; img.loading = 'lazy'; img.decoding = 'async';
          img.addEventListener('error', () => img.replaceWith(fail), {once:true}); fig.append(img);
        } else fig.append(fail);
        fig.append(el('figcaption', a.caption || '첨부 설명 미등록', 'doc-attachment-foot')); s.append(fig);
      }
      body.append(s);
    }
    if (data.history?.length) {
      const s = section('AUDIT / REVISION HISTORY', '등록 개정 이력');
      s.append(el('p', '아래 기록은 보존 당시 등록된 개정 이력입니다. 현재 세션의 수정 여부와 별개로 표시됩니다.', 'doc-history-note'));
      const list = el('ol', null, 'doc-history');
      for (const h of data.history) {
        const li = el('li'); const head = el('div', null, 'doc-history-head');
        head.append(el('strong', h.rev || '—'), el('span', h.time || '확인 불가'));
        const p = el('p'); inline(p, h.text);
        li.append(head, el('div', h.by || '미식별', 'doc-kicker'), p); list.append(li);
      }
      s.append(list); body.append(s);
    }
  }
  // 기존 열람 모듈에서 showModal() 호출 시에만 확장합니다.
  // 읽기 횟수와 저장 데이터는 원본 모듈에서만 관리합니다.
  const observer = new MutationObserver(() => { if (dialog.open) decorate(); });
  observer.observe(dialog, {attributes:true, attributeFilter:['open']});
  if (dialog.open) decorate();
})();
