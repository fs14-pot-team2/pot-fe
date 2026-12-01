"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { isAxiosError } from "axios";

import PageContainer from "@/components/layout/Page/PageContainer";
import PageMain from "@/components/layout/Page/PageMain";

import Button from "@/components/ui/Button/Button";
import CareInfo from "@/components/common/CareInfo/CareInfo";
import Modal from "@/components/ui/Modal/Modal";
import SocialShare from "@/components/common/SocialShare/SocialShare";
import ProfileImage from "@/components/ui/ProfileImage/ProfileImage";
import QuoteStatus from "@/components/ui/QuoteStatus/QuoteStatus";
import ErrorState from "@/components/ui/ErrorState/ErrorState";
import Loading from "@/components/ui/Loading/Loading";
import AccessDenied from "@/components/common/AccessDenied/AccessDenied";
import Tag from "@/components/ui/Tag/Tag";
import { useToast } from "@/components/ui/Toast/ToastProvider";

import { useMessagePanel } from "@/features/messages/context/MessagePanelProvider";

import { useConfirmQuote, useQuoteDetail } from "@/features/quotes/owner/hooks/useQuotes";

import type { QuoteDetailResponse } from "@/features/quotes/owner/types/quote";

import styles from "./page.module.css";

const REDIRECT_DELAY = 1500;
const SUCCESS_TOAST_DURATION = 1300;

const subscribe = () => () => {};

function useShareUrl() {
  return useSyncExternalStore(
    subscribe,
    () => window.location.href,
    () => "",
  );
}

function getErrorMessage(error: unknown): string | undefined {
  if (!isAxiosError(error)) {
    return undefined;
  }

  const code = error.response?.data?.code;

  switch (code) {
    case "UNAUTHORIZED":
    case "TOKEN_EXPIRED":
      return "로그인이 필요합니다.";

    case "SITTER_PROFILE_INCONSISTENT":
      return "팟트너 프로필 정보를 확인할 수 없습니다.";

    default:
      return undefined;
  }
}

function getConfirmErrorMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return "견적을 확정하지 못했습니다. 다시 시도해 주세요.";
  }

  const code = error.response?.data?.code;

  switch (code) {
    case "QUOTE_ALREADY_CONFIRMED":
      return "이미 확정된 견적입니다.";

    case "CARE_REQUEST_ALREADY_MATCHED":
      return "이미 다른 견적이 확정된 돌봄 요청입니다.";

    case "CARE_REQUEST_NOT_FOUND":
      return "확정할 수 없는 돌봄 요청입니다.";

    case "QUOTE_NOT_FOUND":
      return "견적을 찾을 수 없습니다.";

    case "INVALID_ID":
      return "올바르지 않은 견적 번호입니다.";

    case "UNAUTHORIZED":
    case "TOKEN_EXPIRED":
      return "로그인 상태를 확인해 주세요.";

    case "FORBIDDEN":
      return "견적을 확정할 권한이 없습니다.";

    default:
      return "견적을 확정하지 못했습니다. 다시 시도해 주세요.";
  }
}

function QuoteDetailContent({ data }: { data: QuoteDetailResponse }) {
  const router = useRouter();
  const { openConversation } = useMessagePanel();

  const { quote, designatedRequestId, careRequest, sitter } = data;

  const shareUrl = useShareUrl();
  const { showToast } = useToast();

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { mutateAsync: confirmQuote, isPending: isConfirming } = useConfirmQuote();

  // 페이지 이탈 시 예약된 타이머 정리
  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const isDesignated = designatedRequestId !== null;

  const isConfirmed = careRequest.confirmedQuoteId === quote.id;

  const isWaiting = careRequest.status === "OPEN" && careRequest.confirmedQuoteId === null;

  const quoteStatus: "waiting" | "confirmed" | "expired" | null =
    careRequest.status === "EXPIRED"
      ? "expired"
      : isConfirmed
        ? "confirmed"
        : isWaiting
          ? "waiting"
          : null;

  // 쪽지 버튼: 해당 팟트너 대화창 열기
  const handleOpenMessage = () => {
    if (!isWaiting || isConfirming || isRedirecting) {
      return;
    }

    openConversation({
      id: sitter.id,
      nickname: sitter.nickname,
      profileImageUrl: sitter.profileImageUrl,
    });
  };

  const openConfirmModal = () => {
    if (!isWaiting || isConfirming || isRedirecting) {
      return;
    }

    setIsConfirmModalOpen(true);
  };

  const closeConfirmModal = () => {
    if (isConfirming || isRedirecting) {
      return;
    }

    setIsConfirmModalOpen(false);
  };

  const handleConfirmQuote = async () => {
    if (!isWaiting || isConfirming || isRedirecting) {
      return;
    }

    try {
      await confirmQuote(quote.id);
    } catch (error) {
      showToast({
        message: getConfirmErrorMessage(error),
      });
      return;
    }

    // 확정 성공 후 중복 요청 방지
    setIsRedirecting(true);
    setIsConfirmModalOpen(false);

    showToast({
      message: "견적이 확정되었습니다.",
      duration: SUCCESS_TOAST_DURATION,
    });

    redirectTimerRef.current = setTimeout(() => {
      router.replace("/owner/quotes/history");
    }, REDIRECT_DELAY);
  };

  return (
    <>
      {/* 올리브색 영역 */}
      <div className={styles.hero} aria-hidden="true" />

      <PageContainer className={styles.content}>
        <div className={styles.layout}>
          <article className={styles.detail}>
            {/* 팟트너 프로필 */}
            <section className={styles.profile} aria-label="팟트너 프로필">
              {/* 지정 견적 요청 + 견적 상태 */}
              <div className={styles.profileTopWrap}>
                <div className={styles.designatedTag}>
                  {isDesignated && <Tag variant="designated" size="md" />}
                </div>

                {quoteStatus && (
                  <div className={styles.quoteStatus}>
                    <QuoteStatus status={quoteStatus} />
                  </div>
                )}
              </div>

              {/* 프로필 이미지 */}
              <div className={styles.avatar}>
                <ProfileImage
                  src={sitter.profileImageUrl}
                  alt={`${sitter.nickname} 프로필 이미지`}
                  sizes="84px"
                />
              </div>

              {/* 한 줄 소개 */}
              <div className={styles.introductionRow}>
                <p className={styles.introduction}>{sitter.shortIntroduction}</p>
              </div>

              {/* 팟트너 정보 */}
              <div className={styles.sitterInfo}>
                <div className={styles.nickname}>
                  <Image
                    src="/icons/ic_sitter.svg"
                    alt=""
                    width={24}
                    height={24}
                    className={styles.partnerIcon}
                  />

                  <strong>{sitter.nickname} 팟트너</strong>

                  <span className={styles.gender}>
                    {sitter.gender === "MALE" ? "남성" : "여성"}
                  </span>
                </div>

                {/* 별점 + 리뷰 + 확정 건수 */}
                <div className={styles.activity}>
                  <span className={styles.rating}>★ {sitter.averageRating.toFixed(1)}</span>

                  <span className={styles.reviewCount}>({sitter.reviewCount})</span>

                  <span className={styles.separator} aria-hidden="true" />

                  <span>확정 {sitter.confirmedQuoteCount}건</span>
                </div>
              </div>
            </section>

            {/* 견적 정보 */}
            <section className={styles.quoteSection}>
              <dl className={styles.priceWrap}>
                <dt>견적가</dt>
                <dd>{quote.price.toLocaleString("ko-KR")}원</dd>
              </dl>

              <div className={styles.comment}>
                <h2>견적 코멘트</h2>
                <p>{quote.comment}</p>
              </div>
            </section>

            {/* 돌봄 정보 */}
            <div className={styles.careInfo}>
              <CareInfo
                variant="detail"
                createdAt={careRequest.createdAt}
                serviceType={careRequest.serviceType}
                startDate={careRequest.startDate}
                endDate={careRequest.endDate}
                sido={careRequest.sido}
                sigungu={careRequest.sigungu}
                bname={careRequest.bname ?? ""}
                zonecode={careRequest.zonecode}
                address={careRequest.address}
                detailAddress={careRequest.detailAddress}
              />
            </div>
          </article>

          {/* 견적 확정 및 쪽지 버튼 */}
          <aside className={styles.shareArea}>
            {isWaiting && !isRedirecting && (
              <div className={styles.confirmArea}>
                <Button
                  variant="solid"
                  size="md"
                  className={styles.confirmButton}
                  onClick={openConfirmModal}
                  disabled={isConfirming}
                >
                  견적 확정하기
                </Button>

                <button
                  type="button"
                  className={styles.messageButton}
                  onClick={handleOpenMessage}
                  disabled={isConfirming}
                  aria-label={`${sitter.nickname} 팟트너에게 쪽지 보내기`}
                  title="쪽지 보내기"
                >
                  <Image src="/icons/ic_message.svg" alt="" width={24} height={24} />
                </button>
              </div>
            )}

            {/* 공유하기 */}
            {shareUrl && (
              <div className={styles.socialShare}>
                <SocialShare url={shareUrl} title="견적서 공유하기" />
              </div>
            )}
          </aside>
        </div>
      </PageContainer>

      {/* 견적 확정 확인 모달 */}
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={closeConfirmModal}
        title="견적 확정"
        footer={
          <div className={styles.confirmModalActions}>
            <Button
              variant="outlined"
              size="md"
              onClick={closeConfirmModal}
              disabled={isConfirming || isRedirecting}
            >
              취소
            </Button>

            <Button
              variant="solid"
              size="md"
              onClick={() => void handleConfirmQuote()}
              disabled={isConfirming || isRedirecting || !isWaiting}
            >
              {isConfirming ? "확정 중..." : "확정하기"}
            </Button>
          </div>
        }
      >
        <p>{sitter.nickname} 팟트너의 견적을 확정하시겠어요?</p>
        <p>확정 후에는 다른 견적을 선택할 수 없습니다.</p>
      </Modal>
    </>
  );
}

export default function OwnerQuoteDetailPage() {
  const params = useParams<{ quoteId: string }>();
  const router = useRouter();
  const quoteId = params.quoteId;

  // 양의 정수 형태의 견적 ID만 허용
  const isValidQuoteId = /^\d+$/.test(quoteId) && BigInt(quoteId) > 0n;

  const { data, isPending, isError, isFetching, error, refetch } = useQuoteDetail(quoteId);

  const isAccessForbidden =
    isAxiosError(error) &&
    (error.response?.status === 403 ||
      error.response?.data?.code === "QUOTE_ACCESS_FORBIDDEN" ||
      error.response?.data?.code === "FORBIDDEN");

  const isInvalidId = isAxiosError(error) && error.response?.data?.code === "INVALID_ID";

  const isQuoteNotFound =
    isAxiosError(error) &&
    (error.response?.data?.code === "QUOTE_NOT_FOUND" ||
      error.response?.data?.code === "RESOURCE_NOT_FOUND");
  return (
    <PageMain variant="fullWidth" className={styles.main}>
      <PageContainer>
        <header className={styles.pageHeader}>
          <h1>견적 상세</h1>
        </header>
      </PageContainer>

      {/* 견적 상세 조회 상태 */}
      {!isValidQuoteId || (isError && !isFetching && (isInvalidId || isQuoteNotFound)) ? (
        <PageContainer>
          <ErrorState
            variant="content"
            title="견적 정보를 찾을 수 없어요"
            description="견적 목록에서 다시 확인해 주세요."
            actionLabel="견적 목록으로 이동"
            onAction={() => router.replace("/owner/quotes")}
          />
        </PageContainer>
      ) : isPending || (isError && isFetching) ? (
        <PageContainer>
          <Loading variant="content" message="견적 정보를 불러오는 중입니다." />
        </PageContainer>
      ) : isError && isAccessForbidden ? (
        <PageContainer>
          <AccessDenied
            title="견적을 조회할 권한이 없어요"
            description="현재 계정으로는 이 견적을 확인할 수 없어요."
            actionLabel="견적 목록으로 이동"
            actionHref="/owner/quotes"
          />
        </PageContainer>
      ) : isError ? (
        <PageContainer>
          <ErrorState
            variant="content"
            title="견적 정보를 불러오지 못했어요"
            description={getErrorMessage(error)}
            onAction={() => void refetch()}
          />
        </PageContainer>
      ) : data ? (
        <QuoteDetailContent data={data} />
      ) : (
        <PageContainer>
          <ErrorState
            variant="content"
            title="견적 정보를 찾을 수 없어요"
            description="견적 목록에서 다시 확인해 주세요."
            actionLabel="견적 목록으로 이동"
            onAction={() => router.replace("/owner/quotes")}
          />
        </PageContainer>
      )}
    </PageMain>
  );
}
