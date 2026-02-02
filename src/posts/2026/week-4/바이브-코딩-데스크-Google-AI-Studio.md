---
title: "🤖바이브 코딩 데스크 | Google AI Studio"
date: "2026-01-23"
author: "제품기술연구1팀 최현일"
category: "Tech"
tags: ["AI", "Google AI Studio", "바이브 코딩", "Gemini", "프롬프트 엔지니어링", "AI 개발"]
excerpt: "Google AI Studio를 통해 바이브 코딩의 실제 사용법과 장단점을 살펴봅니다. Build mode, Compare mode, 그리고 최근 보안 이슈까지 종합적으로 정리합니다."
image: "/images/posts/2026/week-4/gai1.png"
---

요즘, "바이브 코딩"이야기는 정말 많이 들립니다.

말로 설명하면 코드가 나오고,
수정도 대화로 하고,
어느새 앱처럼 돌아가기도 하죠.

그런데 막상 해보려면 생각보다 어렵습니다.

- 어디서부터 시작하지?
- 프롬프트만 던지고 끝나는 게 아니라, 만드는 흐름이 있는 도구는 없나?
- 모델이 많다는데… 뭘 기준으로 비교해야 하지?

그래서 이번 주에는 **Google AI Studio**를 다룹니다.

## 💡 Google AI Studio는 무엇이 다른가?

AI Studio는 "프롬프트 한번 던져보고 끝"이 아니라,
**만들기 → 비교하기 → 제어하기**를 한 화면에서 이어주려는 도구입니다.

- **Build mode**: 앱을 빠르게 만들어(vibe code) 배포
- **Compare mode**: 비용/지연/토큰 제한/응답 품질 같은 트레이드오프를 놓고 모델 출력을 나란히 비교
- **제어 장치**: URL context / Structured outputs(JSON Schema) / Function calling을 붙여 "제품 기능"처럼 사용

## 🧱 Build mode: "한 번에 만들고, 계속 고치는" 흐름

Build mode를 실행하면 코드와 파일이 생성되고, 오른쪽에 live preview가 뜹니다.

생성된 코드는 Code 탭에서 바로 확인합니다.

기본은 React 웹앱이고, 설정에서 Angular를 선택할 수 있습니다. 또한

- AI Chips로 이미지 생성/Google Maps 데이터 같은 기능을 프롬프트에 추가
- speech-to-text로 음성 입력
- I'm Feeling Lucky로 아이디어 프롬프트 생성
- UI를 직접 찍어서 바꾸는 Annotation mode

가 한 화면에서 가능합니다. 배포는 Cloud Run으로 바로 이어지고, GitHub로 내보내는 흐름도 포함됩니다.
![ai3](/images/posts/2026/week-4/gai2.png)
![ai3](/images/posts/2026/week-4/gai3.png)
## 🧪 Compare mode: "모델 고르기"가 쉬워지는 지점

Compare mode는 한마디로 **A/B 테스트 화면**입니다.

여러 모델(또는 프롬프트)의 응답을 side-by-side로 놓고 비교합니다.

비교 포인트로 비용, latency, token limits,
응답 품질 같은 트레이드오프를 전면에 둡니다.
![ai3](/images/posts/2026/week-4/gai4.png)
## 🧰 AI Studio를 "툴"로 만드는 3개의 스위치

### 🔗 1) URL context: 링크를 컨텍스트로 넣기

URL을 넣으면 모델이 해당 페이지 콘텐츠를 가져와서 응답에 활용합니다.

- 내부적으로 캐시(인덱스) 우선 → 없으면 live fetch로 가져오는 2단계 흐름
- 결과에는 `url_context_metadata`가 들어가서 어떤 URL을 가져왔는지/성공했는지 확인 가능
- 안전하지 않은 URL이면 `URL_RETRIEVAL_STATUS_UNSAFE` 같은 상태로 제한

### 🧾 2) Structured outputs: 결과를 JSON Schema로 고정하기

Gemini API는 JSON Schema를 준수하는 구조화 출력을 지원합니다.

- 스키마 키 순서를 출력이 따라가도록 개선

### 🧩 3) Function calling: 모델을 외부 툴/API와 연결하기

모델이 "텍스트만" 내는 게 아니라,
어떤 함수를 어떤 인자로 호출할지를 구조화된 형태로 제안합니다.

- 실행은 애플리케이션이 하고,
- 결과를 다시 모델에 넣어 최종 응답을 완성하는 흐름

## ✅ 장점 (쓰는 입장에서 체감되는 강점)

- **공유·배포까지 이어지는 앱 제작 흐름**
  - Build mode에서 만든 앱을 공유하거나 Cloud Run으로 배포하는 흐름
- **모델 선택을 '비교 화면'으로 처리**
  - Compare mode를 통한 실험·비교를 UI에서 할 수 있습니다.
- **AI Studio 자체 사용은 무료**
  - 과금 설정과 무관하게 AI Studio 사용은 무료
- **출력 제어(제품형 출력)에 유리**
  - JSON Schema 기반 structured output과 function calling으로 "다음 단계에 넘길 수 있는 형태"를 만들기 용이

## ❗단점/리스크

- **공유 앱은 코드가 그대로 공개**
  - API 키 노출 위험
- **공유 실행은 placeholder + 프록시로 처리**
  - 민감정보 입력/로그 공유의 데이터 거버넌스 리스크
- **Unpaid Services(무료 제공 범주)에서는 사람 검토(human reviewers) 가능성**과 "민감/기밀/개인정보를 넣지 말라"는 경고
- 또한 Logs/Datasets 기능은 "디버깅/관찰"에 좋지만,
  - 공유/기여 설정을 어떻게 하느냐에 따라 데이터가 남고 정책 적용
- **기능 조합 제약**
  - URL context 같은 tool use는 function calling과 동시에 쓰는 조합이 미지원

## 🔒 최근 보안/위험 이슈 (AI Studio + Gemini)

### 1) GeminiJack (2025-12)

"문서/초대/이메일"로 간접 프롬프트 인젝션

- Gemini Enterprise/Vertex AI Search 맥락에서 zero-click 간접 프롬프트 인젝션으로 문서·캘린더 초대·이메일을 통해 데이터 탈취 가능성이 공개/보도 및 Google이 패치
- **AI Studio 사용자에게 의미**: URL context/RAG/외부 컨텍스트를 "그대로 먹이는 구조"는 같은 유형의 위험(신뢰 경계 붕괴)을 공유합니다.

### 2) "Invitation Is All You Need" (2025-08)

캘린더 초대로 Gemini 에이전트 흐름악용

- 캘린더 초대/공유 리소스에 숨긴 지시로 Gemini for Workspace의 에이전트 동작을 유도하는 공격 시나리오가 연구/보도로 공개
- →업무 데이터(캘린더/메일/문서)"를 컨텍스트로 쓰는 순간, 공격면 증가

## 🌱 마무리하며

AI Studio는 "프롬프트 놀이터"라기보다,
외부 입력(문서·URL·메일)과 권한(키·배포·로그)이 얽히는
**개발 인프라**에 가깝습니다.

그래서 바이브 코딩의 리스크는 모델 성능이 아니라,
**무엇을 컨텍스트로 먹이고(신뢰 경계), 무엇을 실행 권한으로 넘겼는지**
에서 시작됩니다.

최근의 보안 이슈들이 반복해서 보여준 것도 결국 이 지점이었고요.

앞으로 바이브 코딩을 오래 의존할 작업 방식으로 쓰려면 관점이 바뀌어야 합니다.

핵심은 거창한 보안 체계를 새로 만드는 게 아니라,
우리 서비스에 맞는 **최소 기준(키 취급, 입력 규칙, 로그/공유 원칙)**
을 만들고, 작은 개선이라도 꾸준히 반복하는 **문화**를 갖추는 일입니다.
