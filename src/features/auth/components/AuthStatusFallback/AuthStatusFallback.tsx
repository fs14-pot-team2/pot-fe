"use client";

import headerStyles from "@/components/layout/Header/Header.module.css";
import Button from "@/components/ui/Button/Button";
import { useAuth } from "@/lib/auth/AuthProvider";
import Image from "next/image";
import Link from "next/link";
import styles from "./AuthStatusFallback.module.css";

type AuthStatusFallbackProps = {
  status: "checking" | "error";
};

export default function AuthStatusFallback({ status }: AuthStatusFallbackProps) {
  const { retrySession } = useAuth();

  return (
    <header className={headerStyles.header}>
      <div className={headerStyles.inner}>
        <Link href="/" className={headerStyles.logoLink} aria-label="POT 홈으로 이동">
          <Image
            src="/images/logo_pc.svg"
            alt="POT"
            width={90}
            height={56}
            loading="eager"
            className={headerStyles.desktopLogo}
          />

          <Image
            src="/images/logo_tablet.svg"
            alt=""
            width={80}
            height={40}
            loading="eager"
            className={headerStyles.tabletLogo}
          />

          <Image
            src="/images/logo_mo.svg"
            alt=""
            width={24}
            height={33}
            loading="eager"
            className={headerStyles.mobileLogo}
          />
        </Link>

        {status === "checking" ? (
          <div className={styles.status} role="status">
            <span className={styles.spinner} aria-hidden="true" />
            <p className={styles.message}>로그인 상태 확인 중...</p>
          </div>
        ) : (
          <div className={styles.status}>
            <p className={`${styles.message} ${styles.errorMessage}`} role="alert">
              로그인 상태 확인 실패
            </p>

            <Button
              type="button"
              variant="solid"
              size="sm"
              className={styles.retryButton}
              onClick={retrySession}
            >
              다시 시도
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
