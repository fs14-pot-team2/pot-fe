import test from "node:test";
import assert from "node:assert/strict";
import { getNotificationRoute } from "../src/features/notifications/utils/getNotificationRoute.ts";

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

// 상태별 이동 경로 검증
function verifyRoutes(role, types, cases) {
  for (const type of types) {
    for (const [status, expected] of cases) {
      test(`${role} / ${type} / ${JSON.stringify(status)}`, () => {
        assert.equal(getNotificationRoute(type, role, createStatus(status)), expected);
      });
    }
  }
}

// 팟오너: 견적 및 돌봄 요청 관련 알림
verifyRoutes(
  "OWNER",
  ["QUOTE_RECEIVED", "QUOTE_UPDATED", "DESIGNATED_REQUEST_REJECTED", "CARE_REQUEST_EXPIRING"],
  [
    [{ careRequestStatus: "OPEN" }, "/owner/quotes"],
    [{ careRequestStatus: "MATCHED" }, "/owner/quotes/history"],
    [{ careRequestStatus: "EXPIRED" }, "/owner/quotes/history"],
    [{ careRequestStatus: "CANCELED" }, null],
  ],
);

// 팟오너: 돌봄 시작 및 종료 임박
verifyRoutes(
  "OWNER",
  ["OWNER_CARE_STARTED", "OWNER_CARE_ENDING"],
  [
    [{ careRequestStatus: "OPEN" }, null],
    [{ careRequestStatus: "MATCHED" }, "/owner/quotes/history"],
    [{ careRequestStatus: "EXPIRED" }, null],
    [{ careRequestStatus: "CANCELED" }, null],
  ],
);

// 팟오너: 리뷰 작성 가능 알림
verifyRoutes(
  "OWNER",
  ["REVIEW_AVAILABLE"],
  [
    [{ careRequestStatus: "MATCHED", reviewStatus: "AVAILABLE" }, "/owner/reviews/available"],
    [{ careRequestStatus: "MATCHED", reviewStatus: "WRITTEN" }, "/owner/reviews/written"],
    [{ careRequestStatus: "MATCHED", reviewStatus: "DELETED" }, null],
    [{ reviewStatus: "UNAVAILABLE" }, null],
    [{ reviewStatus: null }, null],
  ],
);

// 팟트너: 지정 요청 수신 알림
for (const careRequestStatus of ["OPEN", "MATCHED", "EXPIRED", "CANCELED"]) {
  verifyRoutes(
    "SITTER",
    ["DESIGNATED_REQUEST_RECEIVED"],
    [
      [{ careRequestStatus }, careRequestStatus === "OPEN" ? "/sitter/requests" : null],
      [
        { careRequestStatus, quoteId: "100" },
        careRequestStatus === "CANCELED" ? null : "/sitter/quotes?tab=sent",
      ],
      [{ careRequestStatus, rejectedRequestId: "200" }, "/sitter/quotes?tab=rejected"],
    ],
  );
}

// 팟트너: 견적 확정 및 돌봄 일정 알림
verifyRoutes(
  "SITTER",
  ["QUOTE_CONFIRMED", "SITTER_CARE_STARTED", "SITTER_CARE_ENDING"],
  [
    [{ careRequestStatus: "OPEN" }, null],
    [{ careRequestStatus: "MATCHED" }, "/sitter/quotes?tab=sent"],
    [{ careRequestStatus: "EXPIRED" }, null],
    [{ careRequestStatus: "CANCELED" }, null],
  ],
);

// 팟트너: 돌봄 요청 만료
verifyRoutes(
  "SITTER",
  ["CARE_REQUEST_EXPIRED"],
  [
    [{ careRequestStatus: "OPEN" }, null],
    [{ careRequestStatus: "MATCHED" }, null],
    [{ careRequestStatus: "EXPIRED" }, "/sitter/quotes?tab=sent"],
    [{ careRequestStatus: "CANCELED" }, null],
  ],
);

// 팟트너: 돌봄 요청 취소
verifyRoutes(
  "SITTER",
  ["CARE_REQUEST_CANCELED"],
  [
    [{ careRequestStatus: "OPEN" }, null],
    [{ careRequestStatus: "MATCHED" }, null],
    [{ careRequestStatus: "EXPIRED" }, null],
    [{ careRequestStatus: "CANCELED" }, null],
  ],
);

// 팟트너: 리뷰 수신 알림
verifyRoutes(
  "SITTER",
  ["REVIEW_RECEIVED"],
  [
    [{ careRequestStatus: "MATCHED", reviewStatus: "WRITTEN" }, "/sitter/my"],
    [{ reviewStatus: "AVAILABLE" }, null],
    [{ reviewStatus: "DELETED" }, null],
    [{ reviewStatus: "UNAVAILABLE" }, null],
    [{ reviewStatus: null }, null],
  ],
);

// 사용자 역할과 알림 유형 불일치
verifyRoutes("OWNER", ["DESIGNATED_REQUEST_RECEIVED"], [[{}, null]]);
verifyRoutes("SITTER", ["QUOTE_RECEIVED"], [[{}, null]]);
