 
// ========================================
// NULL ARCHIVE
// ENIKK SECURITY CONTROL SYSTEM
// ========================================

const retry = document.getElementById("retry");
const statusText = document.getElementById("status");
const message = document.getElementById("message");
const visitor = document.getElementById("visitor");
const errorCode = document.querySelector(".error-code");
const warning = document.querySelector(".warning");

let stage = 0;

// 화면 변경 함수

function updateScreen(code, alert, title, detail, info, button) {
    errorCode.textContent = code;
    warning.textContent = alert;
    statusText.textContent = title;
    message.textContent = detail;
    visitor.textContent = info;
    retry.textContent = button;
}

// 접속 통제 버튼

retry.addEventListener("click", function () {

    // 기록보존소 연결

    if (stage === 3) {
        window.location.href = "archive.html";
        return;
    }

    retry.disabled = true;

    // STAGE 01 : 접속 기록 검증

    if (stage === 0) {

        retry.textContent = "접속 정보 검증 중...";
        statusText.textContent = "접속자의 식별 정보를 검증합니다.";
        message.textContent = "중앙정부 인가 데이터베이스와 대조 중입니다.";
        visitor.textContent = "ENIKK SECURITY : PROCESSING";

        setTimeout(function () {

            updateScreen(
                "409",
                "■ IDENTIFICATION CONFLICT",
                "비정상 접속 이력이 확인되었습니다.",
                "해당 접속 이력은 최초 접속 이전에 생성되었습니다.",
                "이전 접속자의 생존 여부 : 확인 불가",
                "이전 세션 검증"
            );

            stage = 1;
            retry.disabled = false;

        }, 1500);

    }

    // STAGE 02 : 이전 세션 확인

    else if (stage === 1) {

        retry.textContent = "이전 세션 검증 중...";
        statusText.textContent = "기등록 세션을 확인합니다.";
        message.textContent = "말소 기록과 접속 정보를 대조합니다.";
        visitor.textContent = "ENIKK SECURITY : VERIFYING";

        setTimeout(function () {

            updateScreen(
                "403",
                "■ ENIKK SECURITY INTERVENTION",
                "세션 복구를 불허합니다.",
                "해당 세션은 영구 말소 처리되었습니다. 추가적인 접근을 금지합니다.",
                "말소된 세션으로부터 복구 요청이 수신되었습니다.",
                "수신된 요청 확인"
            );

            visitor.style.color = "#cf6868";

            stage = 2;
            retry.disabled = false;

        }, 1800);

    }

    // STAGE 03 : 접근 통제 실패

    else if (stage === 2) {

        retry.textContent = "비인가 요청 처리 중...";
        statusText.textContent = "요청을 차단합니다.";
        message.textContent = "접근 통제 권한을 재확립합니다.";
        visitor.textContent = "ENIKK SECURITY : INTERVENTION";

        setTimeout(function () {

            updateScreen(
                "503",
                "■ SECURITY CONTROL FAILURE",
                "요청 차단에 실패하였습니다.",
                "비인가 세션의 복구를 중단할 수 없습니다.",
                "ENIKK SECURITY : FAILED",
                "비인가 요청 처리 중..."
            );

        }, 1200);

        setTimeout(function () {

            updateScreen(
                "000",
                "■ UNAUTHORIZED SESSION RESTORED",
                "접근 통제에 실패하였습니다.",
                "존재하지 않는 기록보존소로의 연결이 확인되었습니다.",
                "ENIKK 접근 통제 권한 : 상실",
                "기록보존소 연결"
            );

            stage = 3;
            retry.disabled = false;

        }, 3000);

    }

});
