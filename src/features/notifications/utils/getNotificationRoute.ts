import type { UserRole } from "@/features/auth/types/auth";
import type { NotificationType, NotificationRelatedStatus } from "../types/notification";

export function getOwnerNotificationRoute(
  type: NotificationType,
  relatedStatus: NotificationRelatedStatus,
): string | null {
  const { careRequestStatus, reviewStatus } = relatedStatus;

  switch (type) {
    case "QUOTE_RECEIVED":
    case "QUOTE_UPDATED":
    case "DESIGNATED_REQUEST_REJECTED":
    case "CARE_REQUEST_EXPIRING":
      if (careRequestStatus === "OPEN") {
        return "/owner/quotes";
      }

      if (careRequestStatus === "MATCHED" || careRequestStatus === "EXPIRED") {
        return "/owner/quotes/history";
      }

      return null;

    case "OWNER_CARE_STARTED":
    case "OWNER_CARE_ENDING":
      return careRequestStatus === "MATCHED" ? "/owner/quotes/history" : null;

    case "REVIEW_AVAILABLE":
      if (reviewStatus === "AVAILABLE") {
        return "/owner/reviews/available";
      }

      if (reviewStatus === "WRITTEN") {
        return "/owner/reviews/written";
      }

      return null;

    default:
      return null;
  }
}

export function getSitterNotificationRoute(
  type: NotificationType,
  relatedStatus: NotificationRelatedStatus,
): string | null {
  const { careRequestStatus, quoteId, rejectedRequestId, reviewStatus } = relatedStatus;

  switch (type) {
    case "DESIGNATED_REQUEST_RECEIVED":
      if (rejectedRequestId) {
        return "/sitter/quotes?tab=rejected";
      }

      if (careRequestStatus === "CANCELED") {
        return null;
      }

      if (
        quoteId &&
        (careRequestStatus === "OPEN" ||
          careRequestStatus === "MATCHED" ||
          careRequestStatus === "EXPIRED")
      ) {
        return "/sitter/quotes?tab=sent";
      }

      if (careRequestStatus === "OPEN" && !quoteId) {
        return "/sitter/requests";
      }

      return null;

    case "QUOTE_CONFIRMED":
    case "SITTER_CARE_STARTED":
    case "SITTER_CARE_ENDING":
      return careRequestStatus === "MATCHED" ? "/sitter/quotes?tab=sent" : null;

    case "CARE_REQUEST_EXPIRED":
      return careRequestStatus === "EXPIRED" ? "/sitter/quotes?tab=sent" : null;

    case "CARE_REQUEST_CANCELED":
      return null;

    case "REVIEW_RECEIVED":
      return reviewStatus === "WRITTEN" ? "/sitter/my" : null;

    default:
      return null;
  }
}

export function getNotificationRoute(
  type: NotificationType,
  role: UserRole,
  relatedStatus: NotificationRelatedStatus,
): string | null {
  return role === "OWNER"
    ? getOwnerNotificationRoute(type, relatedStatus)
    : getSitterNotificationRoute(type, relatedStatus);
}
