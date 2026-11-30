"use client";

import { useRouter } from "next/navigation";

import PageMain from "@/components/layout/Page/PageMain";
import ErrorState from "@/components/ui/ErrorState/ErrorState";

export default function NotFound() {
  const router = useRouter();

  return (
    <PageMain variant="fullWidth">
      <ErrorState
        variant="page"
        title="페이지를 찾을 수 없어요"
        description="주소가 잘못 입력되었거나 존재하지 않는 페이지예요."
        actionLabel="홈으로 이동"
        onAction={() => router.replace("/")}
      />
    </PageMain>
  );
}
