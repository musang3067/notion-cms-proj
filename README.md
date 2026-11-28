# bof-comp-servey

Notion을 CMS로 활용한 **BOF(Body-on-Frame) 플랫폼 경쟁차 조사** 웹 프로젝트입니다.
Notion에서 글을 작성하면 별도 배포 작업 없이 웹에 자동으로 반영됩니다.

> 상세 기획은 [docs/PRD.md](docs/PRD.md)를 참고하세요.

## 📌 프로젝트 소개

경쟁차 조사 자료(시승, 분해, 카탈로그, 기사 등)를 Notion에 쌓고, 웹은 읽기 전용 뷰어로 제공합니다.

- **경쟁차 조사 타임라인 & 인사이트 로그** - 조사 활동을 날짜순으로 정리
- **BOF 경쟁차 비교 갤러리** - 차량별 카드와 상세 정보 제공

### 주요 기능

| 기능 | 상태 |
| --- | --- |
| Notion DB 글 목록 | 예정 (MVP) |
| 글 상세 페이지 | 예정 (MVP) |
| 카테고리별 필터링 | 예정 (MVP) |
| 반응형 디자인 | 예정 (MVP) |
| 검색 | 예정 (2차) |

## ✨ 기술 스택

- **[Next.js v15](https://nextjs.org)** - App Router 기반 풀스택 프레임워크
- **[TypeScript](https://www.typescriptlang.org)** - 타입 안전성
- **[Notion API](https://developers.notion.com)** - CMS
- **[TailwindCSS v4](https://tailwindcss.com)** - 유틸리티 기반 CSS
- **[shadcn/ui](https://ui.shadcn.com)** - UI 컴포넌트
- **[Lucide React](https://lucide.dev)** - 아이콘
- **[next-themes](https://github.com/pacocoursey/next-themes)** - 다크모드

## 🗄️ Notion 데이터베이스 구조

| 속성 | 타입 | 설명 |
| --- | --- | --- |
| Title | title | 제목 |
| Category | select | 카테고리 |
| Tags | multi_select | 태그 |
| Published | date | 발행일 |
| Status | select | 상태 (`초안` / `발행됨`) |
| Content | page content | 본문 |

`발행됨` 상태의 글만 웹에 노출됩니다.

## 🚀 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

```bash
cp .env.example .env.local
```

`.env.local`에 다음 값을 설정합니다.

```
NOTION_TOKEN=            # Notion Integration 토큰
NOTION_DATABASE_ID=      # 글 데이터베이스 ID
```

Notion에서 Integration을 만들고, 해당 데이터베이스에 연결(Connections)해야 API로 접근할 수 있습니다.

### 3. 개발 서버 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000)에서 확인하세요.

## 📝 스크립트

- `npm run dev` - 개발 서버 실행 (Turbopack)
- `npm run build` - 프로덕션 빌드
- `npm run start` - 프로덕션 서버 실행
- `npm run lint` - ESLint 실행
- `npx tsc --noEmit` - 타입 체크

## 📁 프로젝트 구조

```
├── app/                # Next.js 앱 라우터
├── components/
│   ├── ui/             # shadcn/ui 컴포넌트
│   ├── layout/         # navbar, footer, 테마 토글
│   └── providers/      # 테마 프로바이더
├── lib/                # 유틸리티
├── docs/               # 기획 문서 (PRD)
└── public/             # 정적 파일
```

## 🗺️ 구현 단계

1. Notion API 패키지 설치 및 환경 설정
2. Notion 데이터베이스 생성 및 API 키 설정
3. 글 목록 페이지 구현
4. 글 상세 페이지 구현
5. 스타일링 및 최적화

## 🚢 배포

Vercel 배포를 권장합니다. 환경변수(`NOTION_TOKEN`, `NOTION_DATABASE_ID`)를 Vercel 프로젝트 설정에 등록하세요.

## 📄 라이선스

MIT
