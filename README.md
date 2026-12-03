<div align="center">

<img src="./public/images/logo_pc.svg" width="180" alt="POT Logo" />

# POT — Frontend

**반려식물 보호자와 방문형 플랜트시터 매칭 서비스**

Next.js · React · TypeScript

[서비스 바로가기](https://pot-fe.vercel.app/) ·
[프로젝트 소개](https://github.com/fs14-pot-team2) ·
[Backend](https://github.com/fs14-pot-team2/pot-be)

</div>

<br />

## 1. 프로젝트 소개

POT(Plant On Trust)는 반려식물 돌봄이 필요한 팟오너와
방문형 돌봄을 제공하는 팟트너를 연결하는 서비스입니다.

이 저장소는 사용자 인터페이스, 인증 상태 관리,
서버 데이터 관리 및 실시간 데이터 동기화를 담당합니다.

| 항목               | 내용                    |
| ------------------ | ----------------------- |
| 개발 기간          | 2026.10.20 ~ 2026.12.03 |
| Frontend 개발 인원 | 3명                     |
| Framework          | Next.js App Router      |
| Language           | TypeScript              |
| Deployment         | Vercel                  |

서비스의 전체 기능 및 주요 화면은
[프로젝트 대표 README](https://github.com/fs14-pot-team2)에서 확인할 수 있습니다.

<br />

## 2. 기술 스택

<div>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=flat-square&logo=reactquery&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=flat-square&logo=axios&logoColor=white)
![React Hook Form](https://img.shields.io/badge/React_Hook_Form-EC5990?style=flat-square&logo=reacthookform&logoColor=white)
![React DayPicker](https://img.shields.io/badge/React_DayPicker-4A90E2?style=flat-square)
![CSS Modules](https://img.shields.io/badge/CSS_Modules-1572B6?style=flat-square)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=flat-square&logo=greensock&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)

</div>

| 기술            | 버전    | 활용 목적                            |
| --------------- | ------- | ------------------------------------ |
| Next.js         | 16.4.6  | App Router, 페이지 구성, API 프록시  |
| React           | 19.2    | 컴포넌트 기반 UI                     |
| TypeScript      | 5.9     | 타입 안정성 및 API 응답 타입 관리    |
| TanStack Query  | 5.105.0 | 서버 상태 관리, 캐싱 및 재조회       |
| Axios           | 1.20.0  | 공통 API 클라이언트 및 인증 인터셉터 |
| React Hook Form | 7.91.0  | 폼 상태 및 유효성 검사               |
| React DayPicker | 10.0.2  | 돌봄 날짜 선택                       |
| GSAP            | 3.15.1  | 랜딩 페이지 애니메이션               |
| CSS Modules     | -       | 컴포넌트별 스타일 관리               |
| Fetch API       | -       | 인증 헤더 기반 SSE 스트림 연결       |
| Node.js         | 24.16.0 | 개발 및 빌드 환경                    |
| npm             | 11.13.0 | 패키지 관리                          |

<br />

## 3. Frontend 아키텍처

### 애플리케이션 구조

```mermaid
flowchart TB
    A["Next.js Root Layout"]
    B["QueryProvider"]
    C["AuthProvider"]
    D["SseListener"]
    E["ToastProvider"]
    F["MessagePanelProvider"]
    G["AuthHeader"]
    H["Pages / Features"]
    I["Footer"]

    A --> B --> C
    C --> D
    C --> E --> F

    F --> G
    F --> H
    F --> I

    classDef provider fill:#EAF0F8,stroke:#7797BF,color:#304B6C
    classDef feature fill:#E9F4EB,stroke:#6B9975,color:#294A32

    class B,C,E,F provider
    class D,G,H,I feature
```

최상위 Layout에서 공통 Provider와 SSE Listener를 관리하여
페이지별로 인증 상태, QueryClient 및 공통 UI를
중복 생성하지 않도록 구성했습니다.

### 주요 구성 요소

| 구성 요소            | 역할                                       |
| -------------------- | ------------------------------------------ |
| QueryProvider        | TanStack Query의 QueryClient 관리          |
| AuthProvider         | 로그인 상태 복구, 사용자 정보 및 세션 관리 |
| SseListener          | 공통 SSE 연결 및 관련 Query 갱신           |
| ToastProvider        | 공통 성공·실패 안내                        |
| MessagePanelProvider | 공통 쪽지 패널 상태 관리                   |
| AuthHeader           | 인증 상태와 사용자 역할에 따른 GNB 표시    |

### 디렉토리 구조

```text
pot-fe/
├── .github/workflows/     # CI 자동화
├── .husky/                # Git Hook
├── public/                # 정적 이미지 및 리소스
├── src/
│   ├── app/               # App Router 페이지 및 레이아웃
│   ├── components/
│   │   ├── common/        # 공통 기능 컴포넌트
│   │   ├── layout/        # Header, Footer
│   │   └── ui/            # 공통 UI 요소
│   ├── features/          # 도메인별 기능 구현
│   ├── hooks/             # 공통 커스텀 훅
│   ├── lib/
│   │   ├── api/           # 공통 API 클라이언트
│   │   ├── auth/          # 인증 및 세션 관리
│   │   ├── react-query/   # QueryClient 설정
│   │   └── sse/           # SSE 연결 및 이벤트 구독
│   ├── constants/         # 공통 상수
│   ├── styles/            # 전역 스타일 및 CSS 변수
│   ├── types/             # 공통 타입
│   └── utils/             # 공통 유틸리티
├── tests/                 # 핵심 로직 테스트
├── .env.example
├── .nvmrc
├── next.config.ts
└── package.json
```

라우팅, 도메인별 기능, 공통 컴포넌트 및 인프라 성격의 코드를
구분하여 관리합니다.

API 요청 함수와 React Query 훅을 분리하고,
여러 기능에서 사용하는 UI와 유틸리티는 공통 영역에서 관리합니다.

<br />

## 4. 주요 기능 및 페이지

| 구분        | 주요 기능                                                        |
| ----------- | ---------------------------------------------------------------- |
| 공통        | 랜딩 페이지, 회원가입, 로그인, 카카오·구글 소셜 인증             |
| 팟트너 탐색 | 닉네임 검색, 복합 필터, 정렬, 프로필 및 리뷰 조회                |
| 팟오너      | 돌봄 요청 등록·수정·취소, 일반·지정 견적 요청, 견적 비교 및 확정 |
| 팟트너      | 프로필 관리, 받은 요청 조회, 요청 숨기기·반려, 견적 제출 및 관리 |
| 리뷰        | 작성 가능한 리뷰, 작성한 리뷰 관리, 평균 평점 및 별점 통계       |
| 쪽지        | 대화방 목록, 메시지 조회 및 전송, 읽음 처리                      |
| 알림        | 실시간 수신, 미확인 표시, 읽음 처리, 관련 페이지 이동            |
| 계정 관리   | 개인정보 수정, 비밀번호 재인증, 소셜 계정 연동                   |

### 주요 라우트

| 경로                          | 페이지                  |
| ----------------------------- | ----------------------- |
| `/`                           | 랜딩 페이지             |
| `/login`                      | 로그인                  |
| `/signup`                     | 회원가입                |
| `/sitters`                    | 팟트너 찾기             |
| `/sitters/[sitterId]`         | 팟트너 상세             |
| `/owner/profile`              | 팟오너 프로필 관리      |
| `/owner/account/edit`         | 팟오너 기본정보 관리    |
| `/owner/requests/new`         | 돌봄 요청 등록          |
| `/owner/requests/edit`        | 돌봄 요청 수정          |
| `/owner/quotes`               | 요청한 견적 현황        |
| `/owner/quotes/history`       | 받았던 견적             |
| `/owner/quotes/[quoteId]`     | 받은 견적 상세          |
| `/owner/reviews/available`    | 작성 가능한 리뷰        |
| `/owner/reviews/written`      | 내가 작성한 리뷰        |
| `/sitter/requests`            | 받은 요청               |
| `/sitter/quotes?tab=sent`     | 보낸 견적               |
| `/sitter/quotes?tab=rejected` | 반려한 요청             |
| `/sitter/quotes/[quoteId]`    | 보낸 견적 상세          |
| `/sitter/my`                  | 팟트너 마이페이지       |
| `/sitter/profile/setup`       | 팟트너 최초 프로필 등록 |
| `/sitter/profile/edit`        | 팟트너 프로필 관리      |
| `/sitter/account/edit`        | 팟트너 기본정보 관리    |

알림 및 쪽지는 별도의 페이지가 아닌
공통 Header와 패널을 통해 이용할 수 있도록 구성했습니다.

<br />

## 5. 주요 기술적 구현

### 5-1. 공통 API 클라이언트 및 Same-Origin 통신

Frontend와 Backend의 배포 도메인이 달라 발생하는
쿠키 전달 문제를 해결하기 위해 Next.js Rewrites를 적용했습니다.

브라우저는 백엔드 절대 주소 대신
동일한 Origin의 `/api` 경로로 요청하며,
Next.js가 백엔드 Express 서버로 요청을 전달합니다.

```mermaid
flowchart LR
    A["Browser"]
    B["Next.js<br/>Same-Origin Proxy"]
    C["Express API"]

    A <-->|"/api/*"| B
    B <-->|"HTTPS"| C

    classDef frontend fill:#E9F4EB,stroke:#6B9975,color:#294A32
    classDef backend fill:#FFF3DF,stroke:#D1A254,color:#65491B

    class A,B frontend
    class C backend
```

- Axios 공통 클라이언트의 `baseURL`을 `/api`로 설정
- 요청 인터셉터를 통한 Authorization 헤더 관리
- HttpOnly Cookie를 활용한 Refresh Token 인증
- 인증 오류와 일반 API 오류를 구분하여 처리
- REST API와 SSE에서 동일한 프록시 구조 사용

**관련 코드**

- [API Client](./src/lib/api/apiClient.ts)
- [Auth Interceptors](./src/lib/auth/authInterceptors.ts)
- [Next.js Rewrites](./next.config.ts)

<br />

### 5-2. 인증 상태 및 세션 관리

Access Token은 클라이언트 메모리에만 저장하고,
Refresh Token은 HttpOnly Cookie로 관리합니다.

AuthProvider를 통해 새로고침 이후 인증 복구,
토큰 만료 처리 및 사용자 역할별 접근 제어에 필요한
인증 상태를 관리합니다.

#### 인증 및 세션 처리

- Access Token 만료 시 Refresh Token을 통한 인증 복구
- 재발급 성공 후 실패한 API 요청 1회 재시도
- 반복적인 인증 재시도 방지
- 네트워크 및 서버 오류와 인증 실패 구분
- 사용자 역할 및 로그인 상태에 따른 접근 제어
- 카카오·구글 OAuth 로그인, 회원가입 및 계정 연동
- OAuth 요청의 state 및 관련 인증 정보 검증

#### 여러 브라우저 탭에서의 인증 상태 동기화

동일 브라우저에서 다른 계정으로 로그인하거나
로그아웃하는 경우 기존 탭의 인증 상태와
실제 세션이 불일치할 수 있었습니다.

이를 개선하기 위해 브라우저 storage 이벤트와
세션 버전 정보를 활용했습니다.

계정 전환 또는 로그아웃 시 이전 사용자 정보,
QueryClient 캐시 및 SSE 연결을 정리하고,
이전 세션에서 진행 중이던 요청의 결과가
새로운 계정에 잘못 반영되지 않도록 처리했습니다.
요청 시점과 현재의 세션 버전을 비교하여 계정 전환과 토큰 재발급이 겹칠 때
이전 세션의 요청이 새 계정 토큰으로 재시도되거나 응답이 반영되는 것을 방지합니다.

이 방식은 클라이언트 세션 동기화를 위한 것이며,
이미 발급된 Access Token을 서버에서 즉시 폐기하는 방식은 아닙니다.

**관련 코드**

- [AuthProvider](./src/lib/auth/AuthProvider.tsx)
- [Access Token](./src/lib/auth/accessToken.ts)
- [Auth Interceptors](./src/lib/auth/authInterceptors.ts)
- [Social OAuth](./src/features/auth/utils/socialOAuth.ts)

<br />

### 5-3. SSE 기반 실시간 데이터 동기화

알림과 쪽지 기능에서 각각 실시간 연결을 생성하지 않고,
공통 SSE Listener를 통해 동일한 연결을 재사용하도록 구현했습니다.
SSE 연결은 로그인 상태와 `NEXT_PUBLIC_SSE_ENABLED=true` 설정이 필요합니다.

Authorization 헤더를 사용하기 위해
Fetch API 기반 스트림 연결 방식을 적용했으며,
수신한 이벤트의 종류에 따라 관련 데이터를 갱신합니다.

```mermaid
flowchart TD
    A["Backend SSE Server"]
    B["Next.js Rewrites"]
    C["공통 SSE Client"]
    D{"이벤트 종류"}
    E["notification.created"]
    F["message.created"]
    G["알림 및 역할별 견적 데이터"]
    H["쪽지 목록 및 대화방"]
    I["TanStack Query 캐시 갱신"]
    J["기존 HTTP API 재조회"]
    K["최신 UI 반영"]

    A --> B --> C --> D

    D --> E --> G
    D --> F --> H

    G --> I
    H --> I

    I --> J --> K

    classDef server fill:#FFF3DF,stroke:#D1A254,color:#65491B
    classDef frontend fill:#E9F4EB,stroke:#6B9975,color:#294A32

    class A server
    class B,C,D,E,F,G,H,I,J,K frontend
```

| 이벤트                 | Payload                             | 활용                                                    |
| ---------------------- | ----------------------------------- | ------------------------------------------------------- |
| `notification.created` | notificationId                      | 알림, 미확인 표시, 역할별 견적 및 받은 요청 데이터 갱신 |
| `message.created`      | conversationId, messageId, senderId | 쪽지 목록 및 대화방 갱신                                |

#### 연결 안정성 및 인증 복구

- 로그인 상태에서 공통 SSE 연결 생성
- 네트워크 장애 및 스트림 종료 시 3초 후 재연결
- `TOKEN_EXPIRED` 발생 시 인증 복구 후 연결 재시도
- 인증 실패 및 접근 권한 오류에 대한 반복 연결 방지
- 재연결 또는 브라우저 탭 복귀 시 관련 데이터 재조회
- 로그아웃 및 계정 전환 시 이전 연결 종료

SSE는 새로운 데이터의 발생 사실을 전달하고,
실제 데이터는 기존 인증된 HTTP API를 통해 조회합니다.

이벤트 수신 자체를 보장하는 구조는 아니므로,
연결 중단 이후에도 API 재조회를 통해
최신 데이터를 확인할 수 있도록 구성했습니다.

**관련 코드 및 문서**

- [SseListener](./src/lib/sse/SseListener.tsx)
- [SSE Client](./src/lib/sse/sseClient.ts)
- [SSE Subscriptions](./src/lib/sse/sseSubscriptions.ts)
- [공통 SSE 이벤트 구독 가이드](./src/lib/sse/README.md)

<br />

### 5-4. TanStack Query 기반 서버 상태 관리

API 요청 함수와 Query 훅을 분리하고,
기능별 Query Key를 활용하여 서버 데이터를 관리합니다.

데이터 변경 이후에는 관련 Query를 갱신하여
화면과 서버 데이터의 일관성을 유지하도록 구성했습니다.

| 활용 방식         | 적용 기능                                    |
| ----------------- | -------------------------------------------- |
| useQuery          | 프로필, 견적 상세, 일반 페이지네이션 목록    |
| useInfiniteQuery  | 알림, 쪽지, 받은 견적 이력                   |
| useMutation       | 요청 등록·수정, 견적 처리, 리뷰 및 읽음 처리 |
| invalidateQueries | 데이터 변경 및 SSE 이벤트에 따른 캐시 갱신   |
| keepPreviousData  | 페이지 전환 중 기존 조회 데이터 유지         |

일반 페이지네이션과 커서 기반 무한 스크롤을
각 기능의 특성에 따라 구분하여 적용했습니다.

<br />

### 5-5. 공통 UI 및 반응형 웹

CSS Modules와 공통 CSS 변수를 활용하여
컴포넌트별 스타일과 전역 스타일을 구분했습니다.

공통 컴포넌트를 재사용하고
데스크톱, 태블릿, 모바일 환경에 대응하는 UI를 구현했습니다.

- Header, Footer, Button, Modal, Toast 등 공통 UI
- Pagination, Loading, EmptyState, ErrorState
- 공통 팟트너 카드 및 상세 프로필 영역
- 모바일 필터 바텀시트
- GSAP 기반 랜딩 페이지 스크롤 애니메이션
- React Hook Form을 활용한 폼 상태 관리

<br />

## 6. 트러블슈팅 및 QA 개선

### 6-1. 최신 상태에 따른 알림 이동 경로

**문제**

알림이 생성된 시점과 클릭 시점 사이에
돌봄 요청, 견적 또는 리뷰의 상태가 변경되면
기존의 고정된 이동 경로로는 관련 데이터를 확인하기 어려웠습니다.

**해결**

알림 읽음 처리 API가 반환하는 최신 관련 상태를 활용하여
사용자 역할, 알림 유형, 연결 데이터의 상태를 함께 판단하도록
이동 경로를 개선했습니다.

이동할 수 없는 경우에는 현재 화면을 유지하고
사용자에게 안내를 제공합니다.

- 관련 PR: [#304](https://github.com/fs14-pot-team2/pot-fe/pull/304)
- [알림 이동 경로 테스트](./tests/getNotificationRoute.test.mjs)

<br />

### 6-2. 페이지네이션 및 목록 로딩 UX

**문제**

목록의 마지막 페이지에서 데이터가 제거되면
현재 페이지가 유효하지 않게 될 수 있었습니다.

또한 페이지 전환 중 이전 목록이나 빈 데이터 UI가
불필요하게 표시되는 문제가 있었습니다.

**해결**

서버 응답의 `totalPages`를 기준으로 마지막 유효 페이지를 판단하고,
`isPlaceholderData` 등의 조회 상태를 구분하여
필요한 목록의 페이지 번호를 보정했습니다.

목록 영역의 로딩 상태와 EmptyState 표시 조건을 분리하고,
페이지네이션 UI는 유지하도록 개선했습니다.

- 관련 PR: [#297](https://github.com/fs14-pot-team2/pot-fe/pull/297),
  [#306](https://github.com/fs14-pot-team2/pot-fe/pull/306),
  [#311](https://github.com/fs14-pot-team2/pot-fe/pull/311)

<br />

### 6-3. 동적으로 변경되는 지역 필터

**문제**

팟트너가 지정 요청을 처리한 이후
해당 요청의 지역이 조회 가능한 지역 목록에서 제외되는 경우,
기존 선택값으로 API를 다시 호출하면서
`INVALID_REGION` 오류가 발생할 수 있었습니다.

**해결**

백엔드의 최신 유효 지역 목록과 기존 필터 선택값을 비교하여
더 이상 유효하지 않은 지역을 제거했습니다.

지역 외의 검색어, 정렬 및 다른 필터 조건은 유지하도록 처리했습니다.

- [받은 요청 페이지](./src/app/sitter/requests/page.tsx)

<br />

### 6-4. 목록 상태 유지

**문제**

팟트너 찾기 목록에서 상세 페이지를 조회한 뒤 돌아오는 경우,
기존 검색 조건과 페이지 위치가 유지되지 않으면
사용자가 동일한 조건을 다시 설정해야 했습니다.

**해결**

팟트너 찾기 목록의 검색어, 필터, 정렬 및 페이지 정보를
URL 검색 파라미터와 연계하여 관리하도록 개선했습니다.

- 관련 PR: [#296](https://github.com/fs14-pot-team2/pot-fe/pull/296),
  [#306](https://github.com/fs14-pot-team2/pot-fe/pull/306)
- [목록 URL 상태 관리 훅](./src/features/sitters/hooks/useSitterListUrlState.ts)

<br />

## 7. 코드 품질 및 테스트

### 코드 품질 관리

| 도구           | 역할                           |
| -------------- | ------------------------------ |
| ESLint         | 코드 품질 및 규칙 검사         |
| Prettier       | 코드 포맷 일관성 유지          |
| TypeScript     | 정적 타입 검사                 |
| Husky          | Git Hook 관리                  |
| lint-staged    | 변경 파일 기반 커밋 전 검사    |
| Commitlint     | 팀 커밋 컨벤션 검증            |
| npm audit      | 운영 의존성의 보안 취약점 검사 |
| GitHub Actions | PR 및 Push 기반 자동 검증      |

### 핵심 로직 테스트

Node.js Test Runner를 활용하여
알림 이동 경로와 SSE 연결 관련 핵심 로직을 검증했습니다.

| 테스트              | 주요 검증 내용                                         |
| ------------------- | ------------------------------------------------------ |
| 알림 이동 경로      | 사용자 역할, 알림 유형 및 연결 데이터 상태별 이동 경로 |
| 알림 이동 불가 안내 | 연결 데이터의 최신 상태별 이동 불가 사유 및 안내 문구  |
| SSE 연결 및 재연결  | 네트워크 오류, 스트림 재연결 및 데이터 갱신            |
| SSE 인증 복구       | 토큰 만료, 401·403 오류, 재발급 실패                   |
| SSE 세션 보호       | 로그아웃 및 계정 전환 중 이전 연결·응답 처리           |

[알림 이동 불가 안내 테스트](./tests/getNotificationUnavailableMessage.test.mjs)에서
연결 데이터 상태별 안내 문구를 확인합니다.

테스트 실행:

```bash
node --test tests/*.test.mjs
```

위 테스트 파일은 별도로 실행하며,
현재 Frontend GitHub Actions의 CI 검증에는 포함되어 있지 않습니다.

### 통합 QA

팀의 QA 체크리스트와 Requestly를 활용하여
다음 항목을 교차 검증했습니다.

- 팟오너·팟트너별 사용자 흐름 및 접근 권한
- 입력값 검증 및 API 오류 대응
- 인증 만료, 계정 전환 및 여러 탭의 인증 동기화
- SSE 연결 및 실시간 데이터 갱신
- 페이지네이션, 필터 및 목록 상태 관리
- 데스크톱·태블릿·모바일 반응형 UI

<br />

## 8. CI/CD 및 협업 방식

```mermaid
flowchart LR
    A["작업 브랜치"]
    B["Pull Request"]
    C["GitHub Actions CI"]
    D["코드 리뷰"]
    E["develop"]
    F["Vercel Preview / QA"]
    G["main 릴리즈"]

    A --> B --> C --> D --> E --> F --> G
```

### CI 검증 항목

- 의존성 설치: `npm ci`
- 운영 의존성 취약점 검사: `npm audit --omit=dev`
- ESLint 검사
- Prettier 검사
- TypeScript Type Check
- Next.js Build
- PR 커밋 메시지 및 Squash 제목 검사

`main`, `develop` 대상 PR 및 Push에서
GitHub Actions를 통해 코드 품질을 검증합니다.

Vercel Preview 환경을 활용하여 변경사항을 확인하고 `main`에서 Production을 배포합니다.
백엔드 개발 환경 자동 배포는 현재 중단되어 있으며 운영 API와 구분합니다.

### Git 및 커밋 컨벤션

| 브랜치  | 용도                      |
| ------- | ------------------------- |
| main    | 릴리즈 및 Production 배포 |
| develop | 기능 통합 및 QA           |
| feat/*  | 기능 개발                 |
| fix/*   | 오류 수정                 |
| chore/* | 환경 설정 및 기타 작업    |

커밋 메시지는 영문 소문자 타입과 한글 설명을 사용합니다.

```text
feat: 팟트너 프로필 등록 기능 구현
fix: 알림 이동 경로 오류 수정
refactor: 공통 API 처리 개선
test: SSE 인증 복구 테스트 추가
chore: 개발 환경 설정
style: 공통 컴포넌트 스타일 정리
```

Pull Request를 통해 변경사항과 검증 결과를 공유하며,
Squash Merge를 활용하여 작업 단위로 이력을 관리합니다.

<br />

## 9. 로컬 개발 환경

### 요구 사항

- Node.js 24.16.0
- npm 11.x
- Git

### 설치 및 실행

```bash
git clone https://github.com/fs14-pot-team2/pot-fe.git

cd pot-fe

nvm use

npm ci
```

기존 환경변수 파일이 없는 경우 `.env.example`을 참고하여
`.env.local` 파일을 생성합니다.

```bash
cp .env.example .env.local
```

기존 `.env.local` 파일이 있다면 덮어쓰지 않습니다.

```bash
npm run dev
```

브라우저에서 http://localhost:3000 에 접속합니다.

### 환경변수 설정

`.env.example` 파일을 참고하여 `.env.local` 파일을 생성합니다.

```bash
cp .env.example .env.local
```

기존 환경변수 파일이 있다면 덮어쓰지 않습니다.

| 환경변수                           | 설명                             |
| ---------------------------------- | -------------------------------- |
| `NEXT_PUBLIC_SSE_ENABLED`          | SSE 연결 활성화 여부             |
| `NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY` | 카카오 공유 기능                 |
| `NEXT_PUBLIC_KAKAO_REST_API_KEY`   | 카카오 OAuth Client ID           |
| `NEXT_PUBLIC_KAKAO_REDIRECT_URI`   | 카카오 OAuth Redirect URI        |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`     | Google OAuth Client ID           |
| `NEXT_PUBLIC_GOOGLE_REDIRECT_URI`  | Google OAuth Redirect URI        |
| `JUSO_API_KEY`                     | 주소 검색 API 인증키 (서버 전용) |

카카오 및 구글 소셜 인증을 이용하려면
각 서비스에 등록된 Client ID와 Redirect URI를 설정해야 합니다.

백엔드 API 및 SSE 요청은 Next.js Rewrites를 통해 전달되며,
연결 대상은 `next.config.ts`에서 확인할 수 있습니다. `.env.example`의
`NEXT_PUBLIC_API_URL`은 현재 코드에서 사용하지 않습니다. 따라서 `.env.local`의
API 주소만 변경해도 로컬 백엔드로 연결되지 않습니다. 현재 설정은 로컬 실행 시에도
운영 API를 가리키므로 테스트 목적의 데이터 생성·수정·삭제에 주의해야 합니다.

`NEXT_PUBLIC_` 환경변수는 브라우저에 노출될 수 있으므로
서버 비밀키 및 민감한 인증 정보를 포함하지 않습니다.

### 주요 실행 명령어

| 명령어                         | 설명                     |
| ------------------------------ | ------------------------ |
| `npm run dev`                  | 개발 서버 실행           |
| `npm run build`                | Production Build         |
| `npm run start`                | 빌드된 애플리케이션 실행 |
| `npm run lint`                 | ESLint 검사              |
| `npm run lint:fix`             | ESLint 자동 수정         |
| `npm run format`               | Prettier 포맷 적용       |
| `npm run format:check`         | Prettier 검사            |
| `npm run typecheck`            | TypeScript 타입 검사     |
| `node --test tests/*.test.mjs` | 핵심 로직 테스트         |

<br />

## 10. Frontend 팀원

| 이름   | 역할                            | 주요 담당 업무                                                                                                                                                                  |
| ------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 양준원 | 총괄 팀장 / FE / Infrastructure | 팟트너 프로필 및 마이페이지, 받은 요청, 견적 관리, FE SSE·알림, AWS 인프라 및 CI/CD, 배포·GitHub 및 팀 문서 관리                                                                |
| 윤여진 | Frontend 팀장                   | 데이터 모델 및 마이그레이션 기반 작업, 팟오너 프로필, 돌봄 요청, 견적 비교 및 확정, 쪽지, 공통 컴포넌트 및 FE 정책·컨벤션·회의록·컴포넌트 문서 관리                             |
| 심주원 | Frontend                        | 랜딩 페이지, 인증 및 소셜 로그인, 팟트너 찾기·상세, 리뷰, 공통 API 클라이언트 및 UI, 데이터 시딩, 인증·역할별 접근 제어, 백엔드 Argon2id 해싱 유틸리티 및 서비스 정책 문서 관리 |

공통 컴포넌트, 서비스 정책 및 FE·BE API 계약은
관련 담당자 간 협의를 통해 관리했습니다.

<br />

## 11. 관련 저장소 및 문서

| 문서                                                                 | 설명                              |
| -------------------------------------------------------------------- | --------------------------------- |
| [POT Organization](https://github.com/fs14-pot-team2)                | 프로젝트 소개 및 전체 서비스 화면 |
| [Backend Repository](https://github.com/fs14-pot-team2/pot-be)       | Express 기반 서버 및 데이터베이스 |
| [POT-Docs](https://github.com/fs14-pot-team2/POT-Docs)               | 팀 개발 문서                      |
| [GitHub Projects](https://github.com/orgs/fs14-pot-team2/projects/1) | 프로젝트 작업 관리                |
| [SSE 구독 가이드](./src/lib/sse/README.md)                           | 공통 SSE 연결 및 이벤트 구독 방법 |

<br />

---

<div align="center">

<img src="./public/images/logo_pc.svg" width="80" alt="POT Logo" />

**POT — Plant On Trust**

Codeit Full Stack Bootcamp · Advanced Project · Team 2

</div>
