"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";

import PageContainer from "@/components/layout/Page/PageContainer";
import PageMain from "@/components/layout/Page/PageMain";

import Button from "@/components/ui/Button/Button";
import ErrorState from "@/components/ui/ErrorState/ErrorState";
import Loading from "@/components/ui/Loading/Loading";
import { useToast } from "@/components/ui/Toast/ToastProvider";

import CareRequestForm from "@/features/care-requests/owner/components/CareRequestForm/CareRequestForm";

import {
  useActiveCareRequest,
  useUpdateCareRequest,
} from "@/features/care-requests/owner/hooks/useCareRequests";

import type {
  ActiveCareRequestResponse,
  CreateCareRequestInput,
} from "@/features/care-requests/owner/types/careRequest";

import { useActiveQuotes } from "@/features/quotes/owner/hooks/useActiveQuotes";

import styles from "../new/page.module.css";

interface ApiErrorResponse {
  code?: string;
  message?: string;
}

type EditableCareRequest = NonNullable<ActiveCareRequestResponse["careRequest"]>;

export default function EditCareRequestPage() {
  const router = useRouter();
  const { showToast } = useToast();

  // 최초 접근이 허용된 요청을 보존하여 재조회 시 작성값 유실 방지
  const [editableRequest, setEditableRequest] = useState<EditableCareRequest | null>(null);

  const activeRequestQuery = useActiveCareRequest();
  const activeRequest = activeRequestQuery.data;

  const careRequest =
    activeRequest?.hasActiveCareRequest === true ? activeRequest.careRequest : null;

  const canCheckQuotes =
    activeRequestQuery.isFetchedAfterMount && activeRequestQuery.isSuccess && Boolean(careRequest);

  const activeQuotesQuery = useActiveQuotes(canCheckQuotes);
  const activeQuotes = activeQuotesQuery.data;

  const quoteCount =
    activeQuotesQuery.isFetchedAfterMount &&
    activeQuotesQuery.isSuccess &&
    careRequest?.id &&
    activeQuotes?.careRequest?.id === careRequest.id &&
    Array.isArray(activeQuotes.quotes)
      ? activeQuotes.quotes.length
      : null;

  const { mutateAsync: updateCareRequest, isPending: isUpdating } = useUpdateCareRequest();

  // 최초 진입 시에만 수정 가능 여부 검증 및 초기값 확정
  if (
    !editableRequest &&
    careRequest &&
    canCheckQuotes &&
    quoteCount === 0 &&
    !activeRequestQuery.isFetching &&
    !activeQuotesQuery.isFetching
  ) {
    setEditableRequest(careRequest);
  }

  const handleSubmit = async (values: CreateCareRequestInput): Promise<void> => {
    if (!editableRequest || isUpdating) {
      return;
    }

    // 기존 요청이 종료되거나 다른 요청으로 변경된 경우
    if (activeRequestQuery.isSuccess && careRequest?.id !== editableRequest.id) {
      showToast({
        message: "현재 상태에서는 돌봄 요청을 수정할 수 없습니다.",
      });
      return;
    }

    // 수정 페이지 진입 이후 실제 견적이 도착한 경우
    if (quoteCount !== null && quoteCount > 0) {
      showToast({
        message: "견적을 받은 돌봄 요청은 수정할 수 없습니다.",
      });
      return;
    }

    try {
      // 조회 오류나 상태 변경 가능성에 대해서는 기존 서버 검증 유지
      await updateCareRequest({
        careRequestId: editableRequest.id,
        input: values,
      });

      showToast({
        message: "돌봄 요청이 수정되었습니다.",
      });

      router.push("/owner/quotes");
    } catch (error) {
      if (isAxiosError<ApiErrorResponse>(error)) {
        const status = error.response?.status;
        const code = error.response?.data?.code;

        if (status === 401) {
          showToast({
            message: "로그인 상태를 확인해 주세요.",
          });
          return;
        }

        if (status === 403) {
          showToast({
            message: "돌봄 요청을 수정할 권한이 없습니다.",
          });
          return;
        }

        if (code === "CARE_REQUEST_NOT_FOUND" || status === 404) {
          showToast({
            message: "수정할 돌봄 요청을 찾을 수 없습니다.",
          });
          return;
        }

        if (code === "CARE_REQUEST_EDIT_NOT_ALLOWED") {
          showToast({
            message: "견적을 받은 돌봄 요청은 수정할 수 없습니다.",
          });
          return;
        }

        if (code === "CARE_REQUEST_STATUS_NOT_EDITABLE") {
          showToast({
            message: "진행 중인 돌봄 요청만 수정할 수 있습니다.",
          });
          return;
        }

        if (status === 409) {
          showToast({
            message: "현재 상태에서는 돌봄 요청을 수정할 수 없습니다.",
          });
          return;
        }

        if (code === "INVALID_CARE_DATE") {
          showToast({
            message: "돌봄 일정을 다시 확인해 주세요.",
          });
          return;
        }

        if (code === "INVALID_SERVICE_TYPE") {
          showToast({
            message: "돌봄 방식을 다시 선택해 주세요.",
          });
          return;
        }

        if (code === "INVALID_REGION") {
          showToast({
            message: "돌봄 장소를 다시 확인해 주세요.",
          });
          return;
        }

        if (status === 400) {
          showToast({
            message: "입력 정보를 다시 확인해 주세요.",
          });
          return;
        }
      }

      showToast({
        message: "돌봄 요청 수정에 실패했습니다. 다시 시도해 주세요.",
      });
    }
  };

  const renderFeedback = (
    title: string,
    description: string,
    actionLabel?: string,
    onAction?: () => void,
  ) => (
    <PageMain>
      <PageContainer>
        <div className={styles.careRequestWrap}>
          <section className={styles.feedbackSection}>
            <h1 className={styles.title}>{title}</h1>

            <p className={styles.description}>{description}</p>

            {actionLabel && onAction && (
              <Button variant="solid" size="md" className={styles.actionButton} onClick={onAction}>
                {actionLabel}
              </Button>
            )}
          </section>
        </div>
      </PageContainer>
    </PageMain>
  );

  // 최초 접근이 허용되기 전까지만 접근 제한 UI 표시
  if (!editableRequest) {
    const isCheckingAccess =
      !activeRequestQuery.isFetchedAfterMount ||
      activeRequestQuery.isFetching ||
      (canCheckQuotes && (!activeQuotesQuery.isFetchedAfterMount || activeQuotesQuery.isFetching));

    if (isCheckingAccess) {
      return (
        <PageMain variant="fullWidth">
          <Loading variant="full" message="돌봄 요청을 확인하고 있어요" />
        </PageMain>
      );
    }

    const hasNoActiveRequest =
      activeRequest?.hasActiveCareRequest === false && activeRequest.careRequest === null;

    if (!activeRequestQuery.isSuccess || (!hasNoActiveRequest && quoteCount === null)) {
      return (
        <PageMain variant="fullWidth">
          <ErrorState
            variant="page"
            title="돌봄 요청을 수정할 수 없어요"
            description="현재 인증 또는 요청 상태를 확인할 수 없어요."
            onAction={() => {
              void activeRequestQuery.refetch();

              if (canCheckQuotes) {
                void activeQuotesQuery.refetch();
              }
            }}
          />
        </PageMain>
      );
    }

    if (!careRequest) {
      return renderFeedback(
        "수정할 돌봄 요청이 없어요",
        "진행 중인 돌봄 요청이 없습니다.",
        "돌봄 요청하러 가기",
        () => router.push("/owner/requests/new"),
      );
    }

    if (quoteCount !== null && quoteCount > 0) {
      return renderFeedback(
        "돌봄 요청을 수정할 수 없어요",
        "견적이 도착한 돌봄 요청은 수정할 수 없어요.",
        "요청한 견적 현황으로 돌아가기",
        () => router.push("/owner/quotes"),
      );
    }

    return (
      <PageMain variant="fullWidth">
        <Loading variant="full" message="돌봄 요청을 확인하고 있어요" />
      </PageMain>
    );
  }

  return (
    <PageMain>
      <PageContainer>
        <div className={styles.careRequestWrap}>
          <header className={styles.header}>
            <h1 className={styles.title}>돌봄 요청 수정</h1>

            <p className={styles.description}>돌봄 요청 정보를 수정해 주세요.</p>
          </header>

          <CareRequestForm
            key={editableRequest.id}
            mode="edit"
            initialValues={editableRequest}
            isSubmitting={isUpdating}
            onSubmit={handleSubmit}
          />
        </div>
      </PageContainer>
    </PageMain>
  );
}
