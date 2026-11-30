import type { PartnerInfo, PartnerReviewsData } from "@/types/partner";
import type { ReactNode, Ref } from "react";
import PartnerActivity from "./PartnerActivity/PartnerActivity";
import styles from "./PartnerDetail.module.css";
import PartnerProfile from "./PartnerProfile/PartnerProfile";
import PartnerReviews from "./PartnerReviews/PartnerReviews";
import PartnerServiceInfo from "./PartnerServiceInfo/PartnerServiceInfo";

type PartnerDetailProps = {
  partner: PartnerInfo;
  reviews?: PartnerReviewsData;
  showDesignatedTag?: boolean;
  pagination?: ReactNode;
  reviewFallback?: ReactNode;
  afterService?: ReactNode;
  isReviewListLoading?: boolean;
  reviewListRef?: Ref<HTMLDivElement>;
};

export default function PartnerDetail({
  partner,
  reviews,
  showDesignatedTag,
  pagination,
  reviewFallback,
  afterService,
  isReviewListLoading,
  reviewListRef,
}: PartnerDetailProps) {
  return (
    <div className={styles.detail} data-partner-detail>
      <div className={styles.profile}>
        <PartnerProfile partner={partner} showDesignatedTag={showDesignatedTag} />
        <PartnerActivity partner={partner} />
      </div>

      <PartnerServiceInfo partner={partner} />

      {afterService}

      {reviews ? (
        <PartnerReviews
          reviews={reviews}
          pagination={pagination}
          isListLoading={isReviewListLoading}
          listRef={reviewListRef}
        />
      ) : (
        reviewFallback
      )}
    </div>
  );
}
