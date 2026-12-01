import type { UserRole } from "@/features/auth/types/auth";
import type { NotificationType, NotificationRelatedStatus } from "../types/notification";

const DEFAULT_MESSAGE = "현재 이동할 수 없는 알림입니다.";
const CANCELED_MESSAGE = "이미 취소된 돌봄 요청이에요.";
const DELETED_REVIEW_MESSAGE = "이미 삭제된 리뷰예요.";

export function getNotificationUnavailableMessage(
  type: NotificationType,
  role: UserRole,
  relatedStatus: NotificationRelatedStatus,
): string {
  const { careRequestStatus, quoteId, rejectedRequestId, reviewStatus } = relatedStatus;

  if (role === "OWNER") {
    switch (type) {
      case "QUOTE_RECEIVED":
      case "QUOTE_UPDATED":
      case "DESIGNATED_REQUEST_REJECTED":
      case "CARE_REQUEST_EXPIRING":
        if (careRequestStatus === "CANCELED") {
          return CANCELED_MESSAGE;
        }
        break;

      case "REVIEW_AVAILABLE":
        if (reviewStatus === "DELETED") {
          return DELETED_REVIEW_MESSAGE;
        }

        if (reviewStatus === "UNAVAILABLE") {
          return "현재 리뷰를 작성할 수 없어요.";
        }
        break;
    }
  }

  if (role === "SITTER") {
    switch (type) {
      case "DESIGNATED_REQUEST_RECEIVED":
        if (rejectedRequestId) {
          break;
        }

        if (careRequestStatus === "CANCELED") {
          return CANCELED_MESSAGE;
        }

        if (!quoteId) {
          if (careRequestStatus === "MATCHED") {
            return "이미 돌봄 매칭이 완료된 요청이에요.";
          }

          if (careRequestStatus === "EXPIRED") {
            return "이미 만료된 돌봄 요청이에요.";
          }
        }
        break;

      case "CARE_REQUEST_CANCELED":
        if (careRequestStatus === "CANCELED") {
          return CANCELED_MESSAGE;
        }
        break;

      case "REVIEW_RECEIVED":
        if (reviewStatus === "DELETED") {
          return DELETED_REVIEW_MESSAGE;
        }
        break;
    }
  }

  return DEFAULT_MESSAGE;
}
