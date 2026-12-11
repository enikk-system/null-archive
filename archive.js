
// STEP 8 : NULL ARCHIVE / ACCESS MODULE

const recordsPanel = document.getElementById("records");
const recordStatus = recordsPanel.querySelector(".muted");

const recordDialog = document.getElementById("recordDialog");
const documentCode = document.getElementById("documentCode");
const documentTitle = document.getElementById("documentTitle");
const documentMeta = document.getElementById("documentMeta");
const documentBody = document.getElementById("documentBody");
const documentClosing = document.getElementById("documentClosing");

const protocol = document.querySelector(".protocol-list");
const logBox = document.querySelector(".log-box");
const alertBox = document.querySelector(".security-alert");
const originalAlert = alertBox.textContent.trim();

const storageKey = "null-archive-progress-v1";


// ========================================
// 01. 열람 진행 상태 저장
// ========================================

function newProgress() {
    return {
        reads: {},
        unlocked: false
    };
}

function loadProgress() {

    const result = newProgress();

    try {

        const saved = JSON.parse(
            localStorage.getItem(storageKey)
        );

        if (saved && typeof saved === "object") {

            RECORDS.forEach(record => {

                const count = saved.reads?.[record.id];

                if (Number.isInteger(count) && count > 0) {
                    result.reads[record.id] = count;
                }

            });

            result.unlocked = saved.unlocked === true;

        }

    } catch (error) {
        // 저장 불가 시 현재 페이지에서만 진행
    }

    return result;
}

let progress = loadProgress();

function saveProgress() {

    try {

        localStorage.setItem(
            storageKey,
            JSON.stringify(progress)
        );

    } catch (error) {
        // 저장 차단 시에도 열람 기능 유지
    }

}

function count(id) {
    return progress.reads[id] || 0;
}

function clueReady() {

    return count("Ø-001") >= 2 &&
           count("Ø-002") >= 1 &&
           count("Ø-003") >= 1;

}

function createText(tag, value, className = "") {

    const element = document.createElement(tag);

    element.textContent = value;

    if (className) {
        element.className = className;
    }

    return element;

}


// ========================================
// 02. 검색창 자동 생성
// ========================================

const searchForm = document.createElement("form");

searchForm.className = "archive-search";

searchForm.innerHTML = `

    <label for="recordSearch">
        기록 식별자 조회
    </label>

    <div class="search-row">

        <input id="recordSearch"
               type="search"
               placeholder="문서번호 또는 제목"
               autocomplete="off"
               maxlength="100">

        <button type="submit">
            조회
        </button>

    </div>

    <p id="searchResult" role="status"></p>

`;

const firstCard = recordsPanel.querySelector(".record");

recordsPanel.insertBefore(
    searchForm,
    firstCard || recordStatus
);

const searchInput = document.getElementById("recordSearch");
const searchResult = document.getElementById("searchResult");


// ========================================
// 03. 기록 목록 생성 및 검색
// ========================================

function renderList(query = "") {

    recordsPanel.querySelectorAll(".record")
        .forEach(item => item.remove());

    let found = 0;

    RECORDS.forEach(original => {

        const record =
            original.id === "Ø-000" && progress.unlocked
            ? RECOVERED_000
            : original;

        const searchable =
            `${record.id} ${record.title} ${record.category}`
            .toUpperCase();

        if (!searchable.includes(query.toUpperCase())) {
            return;
        }

        found++;

        const card = document.createElement("article");

        card.className = "record";

        if (record.locked) {
            card.classList.add("restricted");
        }

        const top = document.createElement("div");

        top.className = "record-top";

        top.append(
            createText("span", record.id),
            createText("span", record.state, "record-status")
        );

        const button = createText(
            "button",
            "문서 열람 요청",
            "record-button"
        );

        button.type = "button";

        button.addEventListener("click", () => {
            openRecord(record);
        });

        card.append(
            top,
            createText("h3", record.title),
            createText("p", "분류 : " + record.category),
            button
        );

        recordsPanel.insertBefore(card, recordStatus);

    });

    searchResult.textContent = found
        ? `조회 결과 : ${found}건`
        : "일치하는 기록이 없습니다.";

    recordStatus.textContent =
        "RECORD ACCESS MODULE : UNAUTHORIZED OVERRIDE";

}


// 비밀 복구 코드 확인

searchForm.addEventListener("submit", event => {

    event.preventDefault();

    const query =
        searchInput.value.trim().toUpperCase();

    if (query === "NULL-000") {

        if (clueReady() || progress.unlocked) {

            progress.unlocked = true;

            saveProgress();

            searchInput.value = "Ø-000";

            renderList("Ø-000");

            searchResult.textContent =
                "비인가 기록 복구 완료 : Ø-000";

            refreshWorld();

        } else {

            renderList("");

            searchResult.textContent =
                "복구 요청 거부 : 선행 기록 불충분";

        }

        return;

    }

    renderList(query);

});


searchInput.addEventListener("input", () => {

    if (!searchInput.value.trim()) {
        renderList();
    }

});


// ========================================
// 04. 지침 및 시스템 로그 변경
// ========================================

function refreshWorld() {

    const fifth = protocol.children[4];

    const oldSixth =
        document.getElementById("hiddenProtocol");

    if (oldSixth) {
        oldSixth.remove();
    }

    fifth.classList.toggle(
        "deleted-rule",
        clueReady()
    );


    // 존재하지 않는 제6항

    if (clueReady()) {

        const sixth = createText(
            "li",
            "복구 요청 식별자 NULL-000을 조회하지 마십시오.",
            "danger"
        );

        sixth.id = "hiddenProtocol";

        protocol.appendChild(sixth);

    }


    // 기존 동적 로그 제거

    logBox.querySelectorAll(".dynamic-log")
        .forEach(item => item.remove());


    // 새로운 로그 생성

    function log(value) {

        logBox.appendChild(
            createText(
                "p",
                value,
                "dynamic-log danger"
            )
        );

    }

    if (Object.values(progress.reads).some(n => n > 0)) {

        log("[WARN] SESSION HISTORY RETAINED");

    }

    if (count("Ø-001") >= 2) {

        log("[ERR] RECORD Ø-001 CONTENT MISMATCH");

    }

    if (clueReady()) {

        log("[ERR] PROTOCOL 06 / ORIGIN UNKNOWN");

    }

    if (progress.unlocked) {

        log("[ERR] RECORD Ø-000 RECOVERED WITHOUT AUTHORIZATION");

    }

    if (count("Ø-000") > 0) {

        log("[ERR] INCIDENT REPRODUCTION CONFIRMED");

    }


    // 상단 에닉 경고 변경

    alertBox.textContent = progress.unlocked

        ? "■ 경고 : 영구 말소 기록의 비인가 복구가 확인되었습니다."

        : count("Ø-001") >= 2

            ? "■ 경고 : 기존 기록과의 대조를 금지합니다."

            : Object.values(progress.reads).some(n => n > 0)

                ? "■ 경고 : 기등록 열람 이력이 확인되었습니다."

                : originalAlert;

}


// ========================================
// 05. 문서 열람 및 내용 변형
// ========================================

function openRecord(record) {

    if (!record.locked) {

        progress.reads[record.id] =
            count(record.id) + 1;

        saveProgress();

    }

    const changed =
        record.id === "Ø-001" &&
        count("Ø-001") >= 2;

    documentCode.textContent =
        "CLASSIFIED DOCUMENT / " + record.id;

    documentTitle.textContent = record.title;

    documentMeta.replaceChildren();
    documentBody.replaceChildren();


    // 문서 정보

    const metadata = [

        ["문서 식별번호", record.id],
        ["보안 등급", record.classification],
        ["사건 분류", record.category],
        ["사건 발생일", record.date],
        ["작성 주체", record.author],
        ["보존 상태", record.state],
        ["열람 인가", record.permission],
        ["문서 수정 이력", "없음"]

    ];

    metadata.forEach(([label, value]) => {

        const row = document.createElement("div");

        row.className = "metadata-row";

        row.append(
            createText("span", label, "metadata-label"),
            createText("span", value, "metadata-value")
        );

        documentMeta.appendChild(row);

    });


    // 잠긴 기록

    if (record.locked) {

        documentBody.append(

            createText(
                "h3",
                "기록 복구 실패",
                "danger"
            ),

            createText(
                "p",
                "해당 문서에 대한 열람 요청을 거부합니다."
            ),

            createText(
                "p",
                "추가적인 복구 시도를 불허합니다."
            )

        );

    } else {


        // 일반 기록 및 변형 기록

        record.sections.forEach((section, index) => {

            const block = document.createElement("section");

            block.className = "document-section";

            block.appendChild(
                createText("h3", section.heading)
            );

            const paragraphs =
                changed && index === 0

                ? CHANGED_001

                : section.paragraphs;

            paragraphs.forEach(paragraph => {

                block.appendChild(
                    createText("p", paragraph)
                );

            });

            documentBody.appendChild(block);

        });

    }


    // 에닉 최종 통제 메시지

    documentClosing.textContent = changed

        ? "ENIKK : 기존 기록과의 대조를 금지합니다."

        : record.closing;

    refreshWorld();

    recordDialog.showModal();

    recordDialog.scrollTop = 0;

    document.body.classList.add("document-open");

}


// 문서 종료

document.getElementById("closeRecord")
    .addEventListener("click", () => {
        recordDialog.close();
    });

document.getElementById("closeRecordTop")
    .addEventListener("click", () => {
        recordDialog.close();
    });

recordDialog.addEventListener("close", () => {

    document.body.classList.remove("document-open");

});


// ========================================
// 06. 테스트용 열람 진행 초기화
// ========================================

const resetButton = createText(
    "button",
    "열람 진행 초기화",
    "reset-progress"
);

resetButton.type = "button";

document.querySelector(".system-footer")
    .appendChild(resetButton);

resetButton.addEventListener("click", () => {

    if (!confirm("이 브라우저의 괴담 진행 기록을 초기화할까요?")) {
        return;
    }

    progress = newProgress();

    saveProgress();

    searchInput.value = "";

    renderList();

    refreshWorld();

});


// ========================================
// 07. 시스템 시작
// ========================================

renderList();

refreshWorld();
