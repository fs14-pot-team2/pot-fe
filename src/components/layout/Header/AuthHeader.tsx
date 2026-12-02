"use client";

import { useEffect, useMemo } from "react";
import { useRouter, useSelectedLayoutSegments } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import type { NotificationItem } from "@/components/common/NotificationPanel/NotificationPanel";
import { useToast } from "@/components/ui/Toast/ToastProvider";

import AuthStatusFallback from "@/features/auth/components/AuthStatusFallback/AuthStatusFallback";
import { useLogoutMutation } from "@/features/auth/hooks/useAuthMutations";

import {
  useNotifications,
  useReadAllNotifications,
  useReadNotification,
  useUnreadNotification,
} from "@/features/notifications/hooks/useNotifications";

import { getNotificationRoute } from "@/features/notifications/utils/getNotificationRoute";
import { getNotificationUnavailableMessage } from "@/features/notifications/utils/getNotificationUnavailableMessage";

import { messageKeys, useUnreadMessageStatus } from "@/features/messages/hooks/useMessages";

import { useMessagePanel } from "@/features/messages/context/MessagePanelProvider";
import { useOwnerProfile } from "@/features/profiles/owner/hooks/useOwnerProfile";
import { usePartnerProfile } from "@/features/profiles/sitter/hooks/usePartnerProfile";

import { useAuth } from "@/lib/auth/AuthProvider";
import { subscribeSse } from "@/lib/sse/sseSubscriptions";

import Header from "./Header";
import styles from "./Header.module.css";

export default function AuthHeader() {
  const { user, status } = useAuth();

  const isOwner = status === "authenticated" && user?.role === "OWNER";
  const isSitter = status === "authenticated" && user?.role === "SITTER";

  const { data: ownerProfile } = useOwnerProfile(isOwner);
  const { data: partnerProfile } = usePartnerProfile(isSitter);

  let profileImageUrl: string | null = null;

  if (isOwner) {
    profileImageUrl = ownerProfile?.profileImageUrl ?? null;
  } else if (isSitter) {
    profileImageUrl = partnerProfile?.profileImageUrl ?? null;
  }

  const router = useRouter();
  const queryClient = useQueryClient();
  const [rootSegment, childSegment] = useSelectedLayoutSegments();

  const logoutMutation = useLogoutMutation();
  const { showToast } = useToast();
  const { closePanel } = useMessagePanel();

  // 페이지별 인증 가드 적용 여부
  const hasPageAuthGuard =
    rootSegment === "owner" ||
    rootSegment === "sitter" ||
    (rootSegment === "(public)" && childSegment === "sitters") ||
    (rootSegment === "(auth)" && (childSegment === "login" || childSegment === "signup"));

  // 알림 목록 조회
  const {
    data: notificationData,
    isPending: isNotificationLoading,
    isError: isNotificationError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    refetch: refetchNotifications,
  } = useNotifications();

  // 알림 전체 읽음 처리
  const { mutate: markAllNotificationsAsRead, isPending: isMarkingAllNotificationsAsRead } =
    useReadAllNotifications();

  // 알림 개별 읽음 처리
  const { mutateAsync: markNotificationAsRead, isPending: isReadingNotification } =
    useReadNotification();

  // 미확인 알림 상태
  const { data: unreadNotificationData } = useUnreadNotification();

  const hasUnreadNotification = unreadNotificationData?.hasUnreadNotification ?? false;

  // 미확인 쪽지 상태
  const { data: unreadMessageData } = useUnreadMessageStatus();

  const hasUnreadMessage = unreadMessageData?.hasUnreadMessage ?? false;

  // 기존 SSE 연결 재사용
  // 새 쪽지 수신 시 관련 React Query 캐시 갱신
  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }

    const unsubscribe = subscribeSse("message.created", () => {
      void queryClient.invalidateQueries({
        queryKey: messageKeys.all,
      });
    });

    return unsubscribe;
  }, [status, queryClient]);

  // 알림 목록 데이터 가공
  const notifications = useMemo<NotificationItem[]>(() => {
    const notificationMap = new Map<string, NotificationItem>();

    notificationData?.pages.forEach((page) => {
      page.items.forEach((notification) => {
        notificationMap.set(notification.id, {
          id: notification.id,
          type: notification.type,
          content: notification.message,
          createdAt: notification.createdAt,
          isRead: notification.readAt !== null,
        });
      });
    });

    return Array.from(notificationMap.values());
  }, [notificationData]);

  // 알림 목록 추가 불러오기
  const handleNotificationLoadMore = () => {
    if (!hasNextPage || isFetchingNextPage) {
      return;
    }

    void fetchNextPage();
  };

  // 알림 목록 재조회
  const handleNotificationRetry = () => {
    void refetchNotifications();
  };

  // 알림 클릭
  const handleNotificationClick = async (
    notification: NotificationItem,
    canNavigate: () => boolean,
  ) => {
    if (!user || isReadingNotification) {
      return false;
    }

    try {
      const { relatedStatus } = await markNotificationAsRead(notification.id);

      if (!canNavigate()) {
        return false;
      }

      if (!relatedStatus) {
        showToast({
          message: "알림의 최신 상태를 확인하지 못했습니다.",
        });

        return false;
      }

      const route = getNotificationRoute(notification.type, user.role, relatedStatus);

      if (!route) {
        showToast({
          message: getNotificationUnavailableMessage(notification.type, user.role, relatedStatus),
        });

        return false;
      }

      router.push(route);

      return true;
    } catch {
      if (!canNavigate()) {
        return false;
      }

      showToast({
        message: "알림 정보를 확인하지 못했습니다.",
      });

      return false;
    }
  };

  // 알림 전체 읽음 처리
  const handleMarkAllNotificationsAsRead = () => {
    if (isMarkingAllNotificationsAsRead || !hasUnreadNotification) {
      return;
    }

    markAllNotificationsAsRead(undefined, {
      onError: () => {
        showToast({
          message: "알림을 모두 읽음 처리하지 못했습니다.",
        });
      },
    });
  };

  // 로그아웃
  const handleLogout = () => {
    if (logoutMutation.isPending) {
      return;
    }

    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        closePanel();
      },
      onError: () => {
        showToast({
          message: "로그아웃에 실패했습니다. 잠시 후 다시 시도해 주세요.",
        });
      },
    });
  };

  // 인증 상태 확인 중 또는 오류
  if (status === "checking" || status === "error") {
    if (hasPageAuthGuard) {
      return <div className={styles.header} aria-hidden="true" />;
    }

    return <AuthStatusFallback status={status} />;
  }

  const isLoggedIn = status === "authenticated" && user !== null;

  return (
    <Header
      isLoggedIn={isLoggedIn}
      userRole={user?.role}
      nickname={user?.nickname}
      profileImageUrl={profileImageUrl}
      notifications={notifications}
      isNotificationLoading={isNotificationLoading}
      hasUnreadNotification={hasUnreadNotification}
      hasUnreadMessage={hasUnreadMessage}
      hasNextNotificationPage={hasNextPage}
      isFetchingNextNotificationPage={isFetchingNextPage}
      onNotificationLoadMore={handleNotificationLoadMore}
      onNotificationClick={handleNotificationClick}
      isMarkingAllNotificationsAsRead={isMarkingAllNotificationsAsRead}
      onMarkAllNotificationsAsRead={handleMarkAllNotificationsAsRead}
      hasNotificationError={isNotificationError && notifications.length === 0}
      hasNextNotificationError={isFetchNextPageError}
      onNotificationRetry={handleNotificationRetry}
      onLogout={handleLogout}
    />
  );
}
