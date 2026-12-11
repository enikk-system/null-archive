// NULL ARCHIVE / PHASE II / ACCESS CONTROL
// 화면상의 보안 메시지는 허구입니다. 외부 서버 조회나 개인정보 수집은 없습니다.
const retry = document.getElementById('retry');
const terminal = document.getElementById('terminal');
const statusText = document.getElementById('status');
const message = document.getElementById('message');
const visitor = document.getElementById('visitor');
const errorCode = document.querySelector('.error-code');
const warning = document.querySelector('.warning');
const buttonText = document.getElementById('buttonText');
const phaseLabel = document.getElementById('phaseLabel');
const controlState = document.getElementById('controlState');
const nodeState = document.getElementById('nodeState');
const sessionLabel = document.getElementById('sessionLabel');
const eventLog = document.getElementById('eventLog');
let stage = 0;
function log(text, error = false) {
  const li = document.createElement('li');
  li.textContent = text;
  if (error) li.className = 'err';
  eventLog.appendChild(li);
  eventLog.scrollTop = eventLog.scrollHeight;
}
function updateScreen(code, alert, title, detail, info, button) {
  errorCode.textContent = code;
  warning.textContent = alert;
  statusText.textContent = title;
  message.textContent = detail;
  visitor.textContent = info;
  buttonText.textContent = button;
}
function finish(nextStage) {
  stage = nextStage;
  terminal.dataset.phase = String(stage);
  phaseLabel.textContent = `0${stage} / 03`;
  retry.disabled = false;
  window.NULL_INTERFACE?.finishEntry(nextStage);
}
log('[OK] SECURITY MODULE LOADED');
log('[ERR] NODE REGISTRY / NO MATCH', true);
log('[DENIED] ACCESS AUTHORIZATION', true);
// STEP 8과 동일한 브라우저 저장 키를 읽기만 합니다.
try {
  const saved = JSON.parse(localStorage.getItem('null-archive-progress-v1'));
  if (saved && (saved.unlocked === true || Object.values(saved.reads || {}).some(n => Number.isInteger(n) && n > 0))) {
    log('[WARN] PREVIOUS SESSION TRACE RETAINED', true);
    sessionLabel.textContent = 'SESSION / TRACE DETECTED';
  }
} catch (error) { /* 저장소가 차단된 환경에서도 계속 진행 */ }
retry.addEventListener('click', () => {
  if (stage === 3) {
    retry.disabled = true;
    if (window.NULL_INTERFACE) window.NULL_INTERFACE.transfer('archive.html');
    else window.location.href = 'archive.html';
    return;
  }
  retry.disabled = true;
  window.NULL_INTERFACE?.startEntry(stage);
  if (stage === 0) {
    buttonText.textContent = '접속 정보 검증 중...';
    statusText.textContent = '접속자의 식별 정보를 검증합니다.';
    message.textContent = '중앙정부 인가 데이터베이스와 대조 중입니다.';
    visitor.textContent = 'ENIKK SECURITY : PROCESSING';
    log('[RUN] SESSION IDENTIFICATION');
    setTimeout(() => {
      updateScreen('409','■ IDENTIFICATION CONFLICT','비정상 접속 이력이 확인되었습니다.','해당 접속 이력은 최초 접속 이전에 생성되었습니다.','이전 접속자의 생존 여부 : 확인 불가','이전 세션 검증');
      log('[ERR] SESSION TIMESTAMP CONFLICT',true);
      sessionLabel.textContent = 'SESSION / CONFLICT';
      finish(1);
    },1500);
  } else if (stage === 1) {
    buttonText.textContent = '이전 세션 검증 중...';
    statusText.textContent = '기등록 세션을 확인합니다.';
    message.textContent = '말소 기록과 접속 정보를 대조합니다.';
    visitor.textContent = 'ENIKK SECURITY : VERIFYING';
    log('[RUN] DELETION RECORD CHECK');
    setTimeout(() => {
      updateScreen('403','■ ENIKK SECURITY INTERVENTION','세션 복구를 불허합니다.','해당 세션은 영구 말소 처리되었습니다. 추가적인 접근을 금지합니다.','말소된 세션으로부터 복구 요청이 수신되었습니다.','수신된 요청 확인');
      log('[ERR] RECOVERY REQUEST / SOURCE DELETED',true);
      finish(2);
    },1800);
  } else if (stage === 2) {
    buttonText.textContent = '비인가 요청 처리 중...';
    statusText.textContent = '요청을 차단합니다.';
    message.textContent = '접근 통제 권한을 재확립합니다.';
    visitor.textContent = 'ENIKK SECURITY : INTERVENTION';
    log('[RUN] ACCESS CONTROL OVERRIDE');
    setTimeout(() => {
      updateScreen('503','■ SECURITY CONTROL FAILURE','요청 차단에 실패하였습니다.','비인가 세션의 복구를 중단할 수 없습니다.','ENIKK SECURITY : FAILED','비인가 요청 처리 중...');
      log('[ERR] OVERRIDE REJECTED',true);
      controlState.textContent = 'FAILED';
      window.NULL_INTERFACE?.entryFailure();
    },1200);
    setTimeout(() => {
      updateScreen('000','■ UNAUTHORIZED SESSION RESTORED','접근 통제에 실패하였습니다.','등록되지 않은 기록보존소로의 연결이 확인되었습니다.','ENIKK 접근 통제 권한 : 상실','기록보존소 연결');
      controlState.textContent = 'LOST';
      nodeState.textContent = '● CONTROL LOST';
      sessionLabel.textContent = 'SESSION / RESTORED';
      log('[ERR] SESSION RESTORED WITHOUT AUTHORIZATION',true);
      finish(3);
    },3000);
  }
});
