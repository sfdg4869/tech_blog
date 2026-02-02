# 프로젝트 구조 및 실행 방식 가이드

## 목차
1. [프로젝트 개요](#프로젝트-개요)
2. [프로젝트 파일 구조](#프로젝트-파일-구조)
3. [기술 스택 상세](#기술-스택-상세)
4. [애플리케이션 실행 흐름](#애플리케이션-실행-흐름)
5. [주요 컴포넌트 설명](#주요-컴포넌트-설명)
6. [마크다운 처리 시스템](#마크다운-처리-시스템)
7. [자동화 스크립트](#자동화-스크립트)
8. [데이터 흐름 다이어그램](#데이터-흐름-다이어그램)
9. [환경 설정](#환경-설정)
10. [빌드 및 배포](#빌드-및-배포)

---

## 프로젝트 개요

이 프로젝트는 **EXEM 제품기술연구그룹의 기술 블로그**로, 마크다운 기반의 정적 블로그 시스템입니다.

### 주요 특징
- 📝 **마크다운 기반 포스트**: 모든 포스트는 마크다운 파일로 관리
- 🗂️ **주차별 폴더 구조**: 연도/주차별로 포스트를 체계적으로 관리
- 🔄 **ClickUp 연동**: ClickUp Docs를 자동으로 마크다운으로 변환
- ⚡ **빠른 로딩**: Vite 기반의 최적화된 빌드 시스템
- 🎨 **현대적 UI**: Ant Design + Tailwind CSS 통합
- 📱 **완전 반응형**: 모든 디바이스에서 최적화된 경험

---

## 프로젝트 파일 구조

```
github-page-test_bak2/
├── public/                          # 정적 파일
│   ├── images/                      # 이미지 리소스
│   │   ├── posts/                   # 포스트별 이미지 (연도/주차별)
│   │   │   ├── 2025/
│   │   │   │   └── week-XX/
│   │   │   └── 2026/
│   │   │       └── week-XX/
│   │   └── profiles/                # 작성자 프로필 이미지
│   ├── exemlogo.png                 # 로고
│   └── favicon.ico                  # 파비콘
│
├── src/                             # 소스 코드
│   ├── components/                  # React 컴포넌트
│   │   ├── Header.tsx               # 헤더 컴포넌트
│   │   ├── PostList.tsx             # 포스트 목록 (검색/필터링)
│   │   ├── PostDetail.tsx           # 포스트 상세 페이지
│   │   ├── Pagination.tsx           # 페이지네이션 컴포넌트
│   │   └── ScrollToTop.tsx          # 스크롤 최상단 이동
│   │
│   ├── data/                        # 데이터 레이어
│   │   └── posts.ts                 # 포스트 데이터 접근 인터페이스
│   │
│   ├── posts/                       # 마크다운 포스트 파일
│   │   ├── 2025/                    # 2025년 포스트
│   │   │   ├── week-30/             # 30주차 포스트들
│   │   │   ├── week-31/
│   │   │   └── ...
│   │   └── 2026/                    # 2026년 포스트
│   │       ├── week-2/
│   │       ├── week-3/
│   │       └── week-4/
│   │
│   ├── types/                       # TypeScript 타입 정의
│   │   └── index.ts                 # Post, PaginationInfo 등
│   │
│   ├── utils/                       # 유틸리티 함수
│   │   └── markdownParser.ts        # 마크다운 파싱 및 로딩
│   │
│   ├── App.tsx                      # 메인 앱 컴포넌트
│   ├── App.css                      # 전역 스타일
│   ├── index.tsx                    # 앱 진입점
│   └── index.css                    # 기본 스타일
│
├── scripts/                         # 자동화 스크립트
│   ├── clickup-to-md.js             # ClickUp → Markdown 변환
│   ├── manual-doc-to-md.js          # 수동 마크다운 변환
│   ├── clickup-webhook-server.js    # ClickUp 웹훅 서버
│   └── cms-server.js                # 이미지 업로드 서버
│
├── .env                             # 환경 변수 (Git에 포함 안됨)
├── package.json                     # 프로젝트 설정 및 의존성
├── vite.config.ts                   # Vite 빌드 설정
├── tsconfig.json                    # TypeScript 설정
├── tailwind.config.js               # Tailwind CSS 설정
└── README.md                        # 프로젝트 README
```

---

## 기술 스택 상세

### Frontend Framework
- **React 19.1.1**: 최신 React 기능 활용
- **TypeScript 5.6.3**: 타입 안전성 보장
- **Vite 6.0.1**: 빠른 개발 환경 및 빌드 도구

### UI 라이브러리
- **Ant Design 5.27.3**: 엔터프라이즈급 UI 컴포넌트
  - Card, Pagination, Input, Select 등
- **Tailwind CSS 3.4.17**: 유틸리티 우선 CSS 프레임워크
- **@ant-design/icons 6.0.2**: 아이콘 라이브러리

### 마크다운 처리
- **react-markdown 10.1.0**: 마크다운 렌더링
- **gray-matter 4.0.3**: Frontmatter 파싱
- **remark-gfm 4.0.1**: GitHub Flavored Markdown 지원
- **rehype-highlight 7.0.2**: 코드 하이라이팅
- **rehype-raw 7.0.0**: HTML 태그 지원

### 라우팅
- **react-router-dom 7.9.1**: 클라이언트 사이드 라우팅

### 기타 라이브러리
- **date-fns 4.1.0**: 날짜 포맷팅
- **axios 1.12.2**: HTTP 클라이언트 (ClickUp API)
- **express 5.1.0**: 웹훅 서버
- **multer 2.0.2**: 파일 업로드 처리
- **dotenv 17.2.3**: 환경 변수 관리

---

## 애플리케이션 실행 흐름

### 개발 서버 시작 (`npm run dev`)

```mermaid
flowchart TD
    A[npm run dev 실행] --> B[Vite 개발 서버 시작]
    B --> C[포트 3000에서 서버 실행]
    C --> D[import.meta.glob으로 MD 파일 스캔]
    D --> E[모든 MD 파일을 메모리에 로드]
    E --> F[React 앱 마운트]
    F --> G[PostList 컴포넌트 렌더링]
    G --> H[markdownParser.ts로 포스트 파싱]
    H --> I[Frontmatter 추출 및 Post 객체 생성]
    I --> J[포스트 목록 화면 표시]
```

### 빌드 프로세스 (`npm run build`)

```mermaid
flowchart TD
    A[npm run build 실행] --> B[TypeScript 컴파일 체크]
    B --> C[Vite 빌드 시작]
    C --> D[import.meta.glob으로 MD 파일 번들링]
    D --> E[React 컴포넌트 번들링]
    E --> F[CSS 최적화 및 번들링]
    F --> G[dist/ 폴더에 결과물 생성]
    G --> H[정적 파일 최적화]
```

### 마크다운 파일 로딩 메커니즘

1. **Vite의 `import.meta.glob` 사용**
   ```typescript
   const markdownModules = import.meta.glob('../posts/**/*.md', { 
     query: '?raw',
     import: 'default',
     eager: true 
   });
   ```
   - 빌드 타임에 모든 마크다운 파일을 스캔
   - `eager: true`로 즉시 로드
   - `?raw` 쿼리로 텍스트로 가져오기

2. **동적 파싱**
   - 각 마크다운 파일의 Frontmatter 파싱
   - 본문과 메타데이터 분리
   - Post 객체 생성

3. **이미지 경로 자동 매칭**
   - 파일 경로에서 연도/주차 추출
   - `/images/posts/{year}/week-{week}/{slug}.png` 형식으로 매칭

### 라우팅 구조

```
/                    → PostList 컴포넌트 (포스트 목록)
/post/:slug          → PostDetail 컴포넌트 (포스트 상세)
/*                   → 홈으로 리다이렉트
```

---

## 주요 컴포넌트 설명

### App.tsx
**역할**: 메인 앱 컴포넌트 및 라우팅 설정

```typescript
<Router basename="/">
  <Routes>
    <Route path="/" element={<PostList />} />
    <Route path="/post/:slug" element={<PostDetail />} />
  </Routes>
</Router>
```

**주요 기능**:
- React Router 설정
- Ant Design ConfigProvider로 한국어 로케일 설정
- 전역 레이아웃 구조

### PostList.tsx
**역할**: 포스트 목록, 검색, 필터링, 페이지네이션

**주요 기능**:
- **포스트 로딩**: `getPaginatedPosts()`로 모든 포스트 가져오기
- **검색 기능**: 제목 기반 검색
- **카테고리 필터**: Tech, Culture, IT News 등
- **태그 필터**: URL 파라미터로 태그 필터링 (`?tag=AI`)
- **페이지네이션**: 6개씩 페이지 분할
- **정렬**: 날짜순 (오래된 순)

**상태 관리**:
```typescript
const [allPosts, setAllPosts] = useState<Post[]>([]);
const [posts, setPosts] = useState<Post[]>([]);
const [searchTerm, setSearchTerm] = useState<string>('');
const [selectedCategory, setSelectedCategory] = useState<string>('all');
const [selectedTag, setSelectedTag] = useState<string>('');
```

### PostDetail.tsx
**역할**: 포스트 상세 페이지 및 마크다운 렌더링

**주요 기능**:
- **마크다운 렌더링**: `react-markdown`으로 마크다운 → HTML 변환
- **코드 하이라이팅**: `rehype-highlight`로 코드 블록 하이라이팅
- **커스텀 컴포넌트**: 이미지, 코드, 링크 등 커스텀 스타일링
- **태그 클릭**: 태그 클릭 시 PostList로 이동하며 필터링

**마크다운 커스텀 렌더링**:
```typescript
<ReactMarkdown
  remarkPlugins={[remarkGfm]}
  rehypePlugins={[rehypeRaw, rehypeHighlight]}
  components={{
    img: ({ src, alt }) => <img src={src} alt={alt} />,
    code: ({ className, children }) => <code>{children}</code>,
    // ... 기타 컴포넌트
  }}
>
  {post.content}
</ReactMarkdown>
```

### Header.tsx
**역할**: 상단 헤더 네비게이션

**주요 기능**:
- EXEM 로고 표시
- 홈 링크
- Ant Design Menu 컴포넌트 사용

### Pagination.tsx
**역할**: 페이지네이션 UI

**주요 기능**:
- 현재 페이지, 총 페이지 수 표시
- 이전/다음 버튼
- 페이지 번호 클릭

---

## 마크다운 처리 시스템

### markdownParser.ts 구조

#### 1. 동적 파일 로딩
```typescript
const markdownModules = import.meta.glob('../posts/**/*.md', { 
  query: '?raw',
  import: 'default',
  eager: true 
});
```

#### 2. Frontmatter 파싱
```typescript
function parseMarkdown(content: string): { data: any; content: string } {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);
  // YAML 파싱 로직
}
```

**Frontmatter 형식**:
```yaml
---
title: "포스트 제목"
date: "2026-01-23"
author: "제품기술연구1팀 최현일"
category: "Tech"
tags: ["AI", "자동화"]
excerpt: "포스트 요약"
image: "/images/posts/2026/week-4/image.png"
---
```

#### 3. 이미지 경로 자동 매칭
```typescript
const findWeekImage = (slug: string, filePath: string): string => {
  // 파일 경로에서 year/week 추출
  // /images/posts/{year}/week-{week}/{slug}.png 형식으로 반환
}
```

#### 4. 포스트 정렬
```typescript
// 날짜순으로 정렬 (오래된 순)
return posts.sort((a, b) => 
  new Date(a.date).getTime() - new Date(b.date).getTime()
);
```

### 포스트 파일 구조

```
src/posts/
└── 2026/
    └── week-4/
        ├── AI-기본법-제정-어떤-내용일까요.md
        ├── 일론-머스크-인터뷰에서-뽑은-AI-핵심-발언.md
        └── 바이브-코딩-데스크-Google-AI-Studio.md
```

**파일명 규칙**:
- 제목을 slug로 변환 (공백 → 하이픈, 특수문자 제거)
- 한글 지원
- 중복 시 `-{숫자}` 추가

---

## 자동화 스크립트

### clickup-to-md.js
**역할**: ClickUp Docs를 마크다운 파일로 자동 변환

**주요 기능**:
- ClickUp API로 Doc 가져오기
- Frontmatter 자동 생성
- 주차 계산 (ISO 8601 기준)
- 파일명 slug 생성
- `src/posts/{year}/week-{week}/` 폴더에 저장

**사용법**:
```bash
npm run clickup:sync
```

**환경 변수**:
- `CLICKUP_API_TOKEN`: ClickUp API 토큰
- `CLICKUP_SPACE_ID`: Space ID (선택)
- `CLICKUP_FOLDER_ID`: Folder ID (선택)
- `CLICKUP_DOC_ID`: 특정 Doc ID (테스트용)

### manual-doc-to-md.js
**역할**: 수동으로 ClickUp Doc 내용을 마크다운으로 변환

**사용법**:
```bash
npm run doc:manual
```

**프로세스**:
1. 제목, 작성자, 카테고리, 태그, 요약 입력
2. 본문 내용 붙여넣기
3. 자동으로 마크다운 파일 생성

### clickup-webhook-server.js
**역할**: ClickUp 웹훅 이벤트 수신 및 자동 변환

**엔드포인트**:
- `POST /webhook/clickup`: ClickUp 웹훅 수신
- `POST /api/process-clickup-docs`: 수동 트리거

**사용법**:
```bash
npm run clickup:webhook
```

**이벤트 처리**:
- `docUpdated`: Doc 업데이트 시 자동 변환
- `docCreated`: 새 Doc 생성 시 자동 변환

### cms-server.js
**역할**: 이미지 업로드 서버

**주요 기능**:
- 현재 주차 폴더에 이미지 업로드
- 파일명 정리 (공백 제거, 소문자 변환)
- `/images/posts/{year}/week-{week}/` 경로에 저장

**엔드포인트**:
- `POST /api/upload`: 이미지 업로드

**사용법**:
```bash
npm run upload
```

---

## 데이터 흐름 다이어그램

### 포스트 로딩 흐름

```mermaid
sequenceDiagram
    participant User as 사용자
    participant Browser as 브라우저
    participant App as App.tsx
    participant PostList as PostList.tsx
    participant Parser as markdownParser.ts
    participant Vite as Vite
    participant Files as MD 파일들

    User->>Browser: 페이지 접속
    Browser->>App: React 앱 로드
    App->>PostList: PostList 컴포넌트 렌더링
    PostList->>Parser: getPaginatedPosts() 호출
    Parser->>Vite: import.meta.glob으로 MD 파일 스캔
    Vite->>Files: 모든 MD 파일 읽기
    Files-->>Vite: 파일 내용 반환
    Vite-->>Parser: 마크다운 텍스트
    Parser->>Parser: Frontmatter 파싱
    Parser->>Parser: Post 객체 생성
    Parser-->>PostList: Post[] 배열 반환
    PostList->>PostList: 필터링 및 페이지네이션
    PostList-->>Browser: 포스트 목록 렌더링
    Browser-->>User: 화면 표시
```

### 사용자 인터랙션 흐름

```mermaid
flowchart TD
    A[사용자가 포스트 클릭] --> B[PostDetail 컴포넌트 로드]
    B --> C[getPostBySlug 호출]
    C --> D[markdownParser에서 slug로 포스트 찾기]
    D --> E[Post 객체 반환]
    E --> F[ReactMarkdown으로 렌더링]
    F --> G[코드 하이라이팅 적용]
    G --> H[커스텀 스타일 적용]
    H --> I[포스트 상세 페이지 표시]
    
    I --> J{태그 클릭?}
    J -->|Yes| K[PostList로 이동 + 태그 필터]
    J -->|No| L[뒤로가기]
    L --> M[PostList로 복귀]
```

### 마크다운 파싱 프로세스

```mermaid
flowchart TD
    A[MD 파일 읽기] --> B[Frontmatter 추출]
    B --> C{YAML 파싱}
    C -->|성공| D[메타데이터 객체 생성]
    C -->|실패| E[기본값 사용]
    D --> F[본문 내용 추출]
    E --> F
    F --> G[이미지 경로 확인]
    G --> H{이미지 경로 있음?}
    H -->|Yes| I[Frontmatter의 image 사용]
    H -->|No| J[자동 매칭 함수 호출]
    J --> K[파일 경로에서 year/week 추출]
    K --> L[/images/posts/{year}/week-{week}/{slug}.png]
    I --> M[Post 객체 생성]
    L --> M
    M --> N[포스트 배열에 추가]
    N --> O[날짜순 정렬]
    O --> P[반환]
```

---

## 환경 설정

### .env 파일 구조

```bash
# ClickUp API 설정
CLICKUP_API_TOKEN=pk_xxxxxxxxxxxxx
CLICKUP_SPACE_ID=rbeb5-391818
CLICKUP_FOLDER_ID=90180746028  # 선택사항
CLICKUP_DOC_ID=rbeb5-3443738   # 테스트용

# 웹훅 설정
CLICKUP_WEBHOOK_SECRET=your_webhook_secret
PORT=3002
```

### vite.config.ts 주요 설정

```typescript
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: true },
  server: {
    port: 3000,
    allowedHosts: ['qlog.ex-em.com', 'localhost'],
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  assetsInclude: ['**/*.md'],  // MD 파일을 에셋으로 포함
})
```

### TypeScript 설정 (tsconfig.json)

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "jsx": "react-jsx",
    "strict": true,
    "moduleResolution": "bundler"
  }
}
```

### Tailwind CSS 설정 (tailwind.config.js)

```javascript
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { /* ... */ },
        ant: { /* ... */ }
      }
    }
  },
  corePlugins: {
    preflight: false  // Ant Design과 충돌 방지
  }
}
```

---

## 빌드 및 배포

### 개발 환경 실행

```bash
# 의존성 설치
npm install

# 개발 서버 시작
npm run dev
```

**접속**: `http://localhost:3000`

### 프로덕션 빌드

```bash
# TypeScript 타입 체크 + 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

**빌드 결과물**: `dist/` 폴더

### GitHub Pages 배포 준비

1. **빌드 실행**
   ```bash
   npm run build
   ```

2. **dist 폴더 내용을 GitHub Pages에 배포**
   - GitHub Actions 사용
   - 또는 수동으로 `dist/` 폴더 내용을 `gh-pages` 브랜치에 푸시

3. **라우팅 설정**
   - `public/_redirects` 파일에 SPA 라우팅 규칙 추가 (필요시)

### 자동화 스크립트 실행

```bash
# ClickUp 동기화
npm run clickup:sync

# 수동 마크다운 변환
npm run doc:manual

# 웹훅 서버 실행
npm run clickup:webhook

# 이미지 업로드 서버 실행
npm run upload
```

---

## 주요 특징 및 설계 결정

### 1. Vite의 `import.meta.glob` 사용
- **이유**: 빌드 타임에 모든 마크다운 파일을 스캔하여 번들에 포함
- **장점**: 런타임 파일 시스템 접근 불필요, 빠른 로딩

### 2. 주차별 폴더 구조
- **형식**: `src/posts/{year}/week-{week}/`
- **이유**: 연도/주차별로 포스트를 체계적으로 관리
- **장점**: 이미지 경로 자동 매칭 용이

### 3. Frontmatter 기반 메타데이터
- **이유**: 마크다운 파일 자체에 메타데이터 포함
- **장점**: 별도 데이터베이스 불필요, 버전 관리 용이

### 4. 오래된 순 정렬
- **이유**: 기술 블로그의 시간순 흐름 강조
- **구현**: `new Date(a.date).getTime() - new Date(b.date).getTime()`

### 5. 이미지 경로 자동 매칭
- **이유**: Frontmatter에 이미지 경로를 매번 작성하는 번거로움 제거
- **로직**: 파일 경로에서 year/week 추출 후 자동 생성

---

## 문제 해결 가이드

### 마크다운 파일이 표시되지 않을 때
1. 파일이 `src/posts/{year}/week-{week}/` 구조에 있는지 확인
2. Frontmatter 형식이 올바른지 확인
3. 개발 서버 재시작: `npm run dev`

### 이미지가 표시되지 않을 때
1. 이미지 파일이 `public/images/posts/{year}/week-{week}/`에 있는지 확인
2. Frontmatter의 `image` 필드 또는 자동 매칭 경로 확인
3. 파일명이 slug와 일치하는지 확인

### ClickUp 연동 오류
1. `.env` 파일에 API 토큰이 올바르게 설정되었는지 확인
2. Space ID 또는 Folder ID가 올바른지 확인
3. ClickUp API 권한 확인

---

## 향후 개선 사항

- [ ] 다크 모드 지원
- [ ] 검색 기능 강화 (전문 검색)
- [ ] 댓글 시스템 (GitHub Issues 기반)
- [ ] RSS 피드 생성
- [ ] 사이트맵 자동 생성
- [ ] SEO 최적화 강화

---

**작성일**: 2026-01-23  
**버전**: 1.0.0
