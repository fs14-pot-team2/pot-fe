import type { FetchStatus } from "@tanstack/react-query";

type ReviewPaginationData = {
  page: number;
  totalPages: number;
  items: readonly unknown[];
};

type ReviewPaginationQuery = {
  data: ReviewPaginationData | undefined;
  isPending: boolean;
  isError: boolean;
  isSuccess: boolean;
  fetchStatus: FetchStatus;
  isPlaceholderData: boolean;
};

export function getReviewPaginationState(page: number, query: ReviewPaginationQuery) {
  const { data, isPending, isError, isSuccess, fetchStatus, isPlaceholderData } = query;

  const responseLastPage = data ? Math.max(1, data.totalPages) : page;

  const hasInvalidPage = Boolean(
    data && !isPlaceholderData && data.page === page && page > responseLastPage,
  );

  const needsPageCorrection = hasInvalidPage && isSuccess && fetchStatus === "idle";

  const lastValidPage = needsPageCorrection ? responseLastPage : page;

  const isListLoading = !isError && (isPending || isPlaceholderData || hasInvalidPage);

  const paginationPage = lastValidPage;

  const canShowPagination = Boolean(
    data &&
    !isError &&
    data.totalPages > 1 &&
    paginationPage <= data.totalPages &&
    (isListLoading || data.items.length > 0),
  );

  return {
    lastValidPage,
    needsPageCorrection,
    isListLoading,
    paginationPage,
    canShowPagination,
  };
}
