"use client";

import PageContainer from "@/components/layout/Page/PageContainer";

import PageMain from "@/components/layout/Page/PageMain";

import styles from "./SitterMyPage.module.css";
import Image from "next/image";
import Link from "next/link";
import Loading from "@/components/ui/Loading/Loading";
import ErrorState from "@/components/ui/ErrorState/ErrorState";
import { useRouter } from "next/navigation";
import { useState } from "react";

import PartnerProfile from "@/components/common/PartnerDetail/PartnerProfile/PartnerProfile";
import PartnerActivity from "@/components/common/PartnerDetail/PartnerActivity/PartnerActivity";
import PartnerServiceInfo from "@/components/common/PartnerDetail/PartnerServiceInfo/PartnerServiceInfo";
import PartnerReviews from "@/components/common/PartnerDetail/PartnerReviews/PartnerReviews";
import Pagination from "@/components/ui/Pagination/Pagination";
import { useSitterMyPage } from "@/features/profiles/sitter/hooks/useSitterMyPage";
import { useSitterReviews } from "@/features/profiles/sitter/hooks/useSitterReviews";
import { usePreservedListHeight } from "@/hooks/usePreservedListHeight";
import PasswordVerificationModal from "@/features/account/components/PasswordVerificationModal/PasswordVerificationModal";
import { useAuth } from "@/lib/auth/AuthProvider";

export default function SitterMyPage() {
  const router = useRouter();
  const { completeAccountVerification } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const { data: partner, isPending, isError, refetch } = useSitterMyPage();

  const {
    data: reviews,
    isPending: isReviewsPending,
    isError: isReviewsError,
    refetch: refetchReviews,
    isPlaceholderData: isReviewsPlaceholderData,
  } = useSitterReviews({
    sitterId: partner?.id,
    page: currentPage,
    pageSize: 8,
  });

  const reviewListRef = usePreservedListHeight<HTMLDivElement>(
    isReviewsPending || isReviewsPlaceholderData,
  );

  if (reviews && !isReviewsPlaceholderData && !isReviewsError) {
    const lastPage = Math.max(1, reviews.totalPages);

    if (currentPage > lastPage) {
      setCurrentPage(lastPage);
    }
  }

  return (
    <PageMain variant="fullWidth" className={styles.page}>
      <PageContainer>
        <div className={styles.titleArea}>
          <h1 className={styles.title}>마이페이지</h1>
        </div>
      </PageContainer>

      <div className={styles.banner} />

      <PageContainer>
        <div className={styles.content}>
          {isPending && (
            <div className={styles.pageState}>
              <Loading />
            </div>
          )}

          {isError && (
            <div className={styles.pageState}>
              <ErrorState
                title="마이페이지 정보를 불러오지 못했어요."
                onAction={() => void refetch()}
              />
            </div>
          )}

          {!isPending && !isError && partner && (
            <>
              <section className={styles.profileSection}>
                <PartnerProfile partner={partner} />

                <div className={styles.actions}>
                  <Link
                    href="/sitter/profile/edit"
                    replace
                    className={`${styles.actionButton} ${styles.primaryAction}`}
                  >
                    <span>내 프로필 수정</span>
                    <Image src="/icons/ic_quote_edit.svg" alt="" width={25} height={25} />
                  </Link>

                  <button
                    type="button"
                    className={`${styles.actionButton} ${styles.secondaryAction}`}
                    onClick={() => setIsPasswordModalOpen(true)}
                  >
                    <span>기본 정보 수정</span>
                    <Image
                      className={styles.editIcon}
                      src="/icons/ic_quote_edit.svg"
                      alt=""
                      width={25}
                      height={25}
                    />
                  </button>
                </div>
              </section>

              <div className={styles.details}>
                <section className={styles.activitySection}>
                  <h2 className={styles.sectionTitle}>활동 현황</h2>
                  <PartnerActivity partner={partner} />
                </section>

                <PartnerServiceInfo partner={partner} />

                {isReviewsPending && (
                  <div className={styles.reviewState}>
                    <Loading />
                  </div>
                )}

                {isReviewsError && (
                  <div className={styles.reviewState}>
                    <ErrorState
                      title="리뷰를 불러오지 못했어요."
                      onAction={() => void refetchReviews()}
                    />
                  </div>
                )}

                {!isReviewsPending && !isReviewsError && reviews && (
                  <PartnerReviews
                    reviews={reviews}
                    isListLoading={isReviewsPlaceholderData}
                    listRef={reviewListRef}
                    pagination={
                      reviews.totalPages > 1 ? (
                        <Pagination
                          currentPage={currentPage}
                          totalPages={reviews.totalPages}
                          onPageChange={setCurrentPage}
                        />
                      ) : undefined
                    }
                  />
                )}
              </div>
            </>
          )}
        </div>
      </PageContainer>

      <PasswordVerificationModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onVerified={() => {
          completeAccountVerification();
          router.replace("/sitter/account/edit");
        }}
      />
    </PageMain>
  );
}
