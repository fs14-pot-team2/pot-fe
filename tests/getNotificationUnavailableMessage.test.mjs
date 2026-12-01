import test from "node:test";
import assert from "node:assert/strict";
import { getNotificationUnavailableMessage } from "../src/features/notifications/utils/getNotificationUnavailableMessage.ts";

const DEFAULT_MESSAGE = "현재 이동할 수 없는 알림입니다.";
const CANCELED_MESSAGE = "이미 취소된 돌봄 요청이에요.";
const DELETED_REVIEW_MESSAGE = "이미 삭제된 리뷰예요.";

// 기본 관련 상태 생성
function createStatus(overrides = {}) {
  return {
    careRequestStatus: "OPEN",
    quoteId: null,
    rejectedRequestId: null,
    reviewStatus: null,
    ...overrides,
  };
}

// 상태별 안내 문구 검증
function verifyMessages(role, types, cases) {
  for (const type of types) {
    for (const [status, expected] of cases) {
      test(`${role} / ${type} / ${JSON.stringify(status)}`, () => {
        assert.equal(getNotificationUnavailableMessage(type, role, createStatus(status)), expected);
      });
    }
  }
}

// 팟오너: 취소된 돌봄 요청
verifyMessages(
  "OWNER",
  ["QUOTE_RECEIVED", "QUOTE_UPDATED", "DESIGNATED_REQUEST_REJECTED", "CARE_REQUEST_EXPIRING"],
  [
    [{ careRequestStatus: "CANCELED" }, CANCELED_MESSAGE],
    [{ careRequestStatus: "OPEN" }, DEFAULT_MESSAGE],
    [{ careRequestStatus: "MATCHED" }, DEFAULT_MESSAGE],
    [{ careRequestStatus: "EXPIRED" }, DEFAULT_MESSAGE],
  ],
);

// 팟오너: 리뷰 삭제 및 작성 불가
verifyMessages(
  "OWNER",
  ["REVIEW_AVAILABLE"],
  [
    [{ reviewStatus: "DELETED" }, DELETED_REVIEW_MESSAGE],
    [{ reviewStatus: "UNAVAILABLE" }, "현재 리뷰를 작성할 수 없어요."],
    [{ reviewStatus: "AVAILABLE" }, DEFAULT_MESSAGE],
    [{ reviewStatus: "WRITTEN" }, DEFAULT_MESSAGE],
    [{ reviewStatus: null }, DEFAULT_MESSAGE],
  ],
);

// 팟트너: 미응답 상태의 지정 요청
verifyMessages(
  "SITTER",
  ["DESIGNATED_REQUEST_RECEIVED"],
  [
    [{ careRequestStatus: "MATCHED" }, "이미 돌봄 매칭이 완료된 요청이에요."],
    [{ careRequestStatus: "EXPIRED" }, "이미 만료된 돌봄 요청이에요."],
    [{ careRequestStatus: "CANCELED" }, CANCELED_MESSAGE],
    [{ careRequestStatus: "OPEN" }, DEFAULT_MESSAGE],
  ],
);

// 팟트너: 견적 제출 및 반려 이력이 존재하는 경우
for (const careRequestStatus of ["OPEN", "MATCHED", "EXPIRED", "CANCELED"]) {
  verifyMessages(
    "SITTER",
    ["DESIGNATED_REQUEST_RECEIVED"],
    [
      [
        { careRequestStatus, quoteId: "100" },
        careRequestStatus === "CANCELED" ? CANCELED_MESSAGE : DEFAULT_MESSAGE,
      ],
      [{ careRequestStatus, rejectedRequestId: "200" }, DEFAULT_MESSAGE],
    ],
  );
}

// 팟트너: 돌봄 요청 취소
verifyMessages(
  "SITTER",
  ["CARE_REQUEST_CANCELED"],
  [
    [{ careRequestStatus: "CANCELED" }, CANCELED_MESSAGE],
    [{ careRequestStatus: "OPEN" }, DEFAULT_MESSAGE],
    [{ careRequestStatus: "MATCHED" }, DEFAULT_MESSAGE],
    [{ careRequestStatus: "EXPIRED" }, DEFAULT_MESSAGE],
  ],
);

// 팟트너: 리뷰 삭제
verifyMessages(
  "SITTER",
  ["REVIEW_RECEIVED"],
  [
    [{ reviewStatus: "DELETED" }, DELETED_REVIEW_MESSAGE],
    [{ reviewStatus: "WRITTEN" }, DEFAULT_MESSAGE],
    [{ reviewStatus: "AVAILABLE" }, DEFAULT_MESSAGE],
    [{ reviewStatus: "UNAVAILABLE" }, DEFAULT_MESSAGE],
    [{ reviewStatus: null }, DEFAULT_MESSAGE],
  ],
);

// 사용자 역할과 알림 유형 불일치
verifyMessages(
  "OWNER",
  ["DESIGNATED_REQUEST_RECEIVED", "CARE_REQUEST_CANCELED"],
  [[{ careRequestStatus: "CANCELED" }, DEFAULT_MESSAGE]],
);

verifyMessages(
  "SITTER",
  ["QUOTE_RECEIVED", "QUOTE_UPDATED"],
  [[{ careRequestStatus: "CANCELED" }, DEFAULT_MESSAGE]],
);

// 정책상 예상하지 못한 상태 조합
verifyMessages(
  "OWNER",
  ["OWNER_CARE_STARTED", "OWNER_CARE_ENDING"],
  [[{ careRequestStatus: "OPEN" }, DEFAULT_MESSAGE]],
);

verifyMessages(
  "SITTER",
  ["QUOTE_CONFIRMED", "SITTER_CARE_STARTED", "SITTER_CARE_ENDING"],
  [[{ careRequestStatus: "OPEN" }, DEFAULT_MESSAGE]],
);
