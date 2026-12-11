// NULL ARCHIVE / STEP 13 / 문서 확장 데이터
// records.js의 문서번호와 아래 키를 일치시키세요.
// 미등록 문서는 기본 문서 양식으로 열립니다.
// 검열: [[REDACT:8]] (길이만 지정, 비밀 원문은 입력하지 않음)
// 취소선: [[DEL:이전 문구]] / 추가: [[ADD:새 문구]] / 강조: [[B:문구]]
window.NULL_DOCUMENT_DATA = {
  "Ø-001": {
    categories: ["OPS", "NKE"], risk: "III", preservation: "QUARANTINED",
    revision: "REV.04", integrity: "UNVERIFIED",
    notes: ["귀환 개체 중 식별번호 [[REDACT:8]]에 대한 원본 대조를 불허합니다."],
    transcript: {
      code: "OPS-001 / GATE INTERCOM", label: "귀환 검문소 교신 기록",
      rows: [
        { time: "00:00:03", speaker: "검문 담당", text: "귀환 인원을 진술하십시오." },
        { time: "00:00:08", speaker: "지휘관", text: "다섯 기입니다." },
        { time: "00:00:11", speaker: "검문 담당", text: "확인된 개체는 여섯 기입니다." },
        { time: "00:00:18", speaker: "미식별 음성", text: "처음부터 그랬습니다." }
      ],
      end: "이후 교신 기록은 보존되지 않았다."
    },
    attachments: [{ code: "ATT-001-A", src: "evidence-001.svg", alt: "검문소 센서 도식. 01부터 05까지의 인원 표식과 별도의 미식별 표식 하나가 표시되어 있다.", caption: "귀환 검문소 인원 식별 센서 출력 / 원본 영상 말소. 도식으로 대체.", status: "PARTIAL" }],
    history: [
      { rev: "REV.01", time: "기록 말소", by: "작전통제실", text: "최초 보고서 등록." },
      { rev: "REV.03", time: "기록 말소", by: "ENIKK", text: "귀환 영상 원본에 대한 접근 권한 회수." },
      { rev: "REV.04", time: "확인 불가", by: "ENIKK", text: "기록 격리 결정. [[DEL:재집계 허용]] [[ADD:재집계 불허]]" }
    ]
  },
  "Ø-002": {
    categories: ["NMP", "EXP"], risk: "III", preservation: "QUARANTINED",
    revision: "REV.02", integrity: "UNVERIFIED",
    notes: ["소거 대상 기억의 식별자: [[REDACT:12]]. 원문 복원 요청을 불허합니다."],
    history: [{rev:"REV.01", time:"확인 불가", by:"연구시설", text:"기억 소거 절차 결과 등록."},{rev:"REV.02",time:"확인 불가",by:"ENIKK",text:"추가 소거 절차 중단. 기록 격리."}]
  },
  "Ø-003": {
    categories: ["SYS", "UNK"], risk: "Ø", preservation: "SELF-MODIFYING",
    revision: "UNDEFINED", integrity: "FAILED",
    notes: ["기등록 세션의 식별자는 [[REDACT:10]]입니다. 해당 값의 확인을 불허합니다."],
    history: [{rev:"—",time:"최초 접속 이전",by:"확인 불가",text:"유효한 개정 기록이 존재하지 않습니다."}]
  },
  "Ø-000": {
    categories: ["SYS", "UNK"], risk: "Ø", preservation: "RESTORED",
    revision: "UNDEFINED", integrity: "FAILED",
    notes: ["해당 복구 기록의 승인 주체를 검증할 수 없습니다."],
    history: [{rev:"—",time:"최초 접속 이전",by:"확인 불가",text:"복구 승인 기록과 세션 생성 순서가 일치하지 않습니다."}]
  }
};
