---
title: "테스트 시나리오를 코드로 쓰는 방법, Screenplay 패턴"
date: "2025-12-26"
author: "제품기술연구2팀 김지은"
category: "Tech"
tags: ["Screenplay", "테스트패턴", "자동화", "QA", "테스트코드", "POM", "시나리오"]
excerpt: "테스트 자동화를 하다 보면 테스트는 많은데, 이 테스트가 뭘 검증하는지 한눈에 안 보일 때가 있습니다. 특히 Page Object Model을 오래 쓰다 보면 페이지 클래스가 커지고, 테스트 의도보다 구현이 먼저 보이기 쉬워집니다. 이럴 때 대안으로 많이 이야기되는 게 Screenplay 패턴입니다."
image: /images/posts/2025/week-52/screenplay.png
---

## 테스트 자동화를 하다 보면 이런 순간이 옵니다.

테스트는 많은데, 이 테스트가 뭘 검증하는지 한눈에 안 보일 때요.

특히 Page Object Model을 오래 쓰다 보면 페이지 클래스가 커지고, 테스트 의도보다 구현이 먼저 보이기 쉬워집니다.

이럴 때 대안으로 많이 이야기되는 게 **Screenplay 패턴**입니다.

## 🎭 Screenplay 패턴이란?

Screenplay 패턴은 테스트를 사용자의 행동 시나리오로 표현하는 방식입니다.

"페이지가 무엇을 하는가"가 아니라 **"누가(Actor), 어떤 능력으로(Ability), 무엇을(Task) 하고, 무엇을 확인하는가(Question)"**에 초점을 둡니다.

말 그대로 테스트를 한 편의 각본처럼 구성한다고 생각하시면 됩니다.

## 💡 핵심 개념

### 1️⃣ Actor

행동의 주체 (일반 사용자, 관리자 등)

### 2️⃣ Ability

Actor가 할 수 있는 능력 (브라우저 사용, API 호출 등)

Actor는 능력이 있어야 행동 가능

### 3️⃣ Task

사용자의 의미 있는 행동 (로그인하기, 상품 구매하기)

여러 개의 작은 동작을 묶어서 하나의 Task로 표현

### 4️⃣ Question

결과 확인 (로그인 성공 여부, 메시지 노출 여부)

검증 로직이 자연어에 가깝게 표현 → 테스트 의도가 더 잘 보임

## ⌨️ 간단한 예제 코드

```python
# Actor 생성 및 능력 부여 (예: 웹 브라우저 제어 능력)
actor = Actor("사용자")
actor.can_use(browser=webdriver.Chrome())        # Chrome WebDriver 능력 부여

# Actor가 일련의 Task를 수행하는 모습
actor.attempts_to(
    OpenHomePage(), SearchProduct("노트북"), AddToCart("노트북 모델명")
)
result = actor.asks_for(CartItemCount())         # Question을 통해 장바구니 아이템 수 조회
assert result == 1                               # 검증: 장바구니에 상품이 1개 있어야 함
```

위 예시에서 Actor는 Selenium WebDriver를 사용할 수 있는 능력을 갖추었고, `attempts_to` 메서드를 통해 여러 Task를 순차적으로 수행합니다.

그리고 마지막에 `asks_for`를 이용해 Question을 질의하고, 그 결과로 반환된 값을 통해 테스트 검증을 합니다.

## 👀 왜 많이 쓰일까요?

Screenplay 패턴의 장점은 이렇습니다.

- 테스트가 읽기 쉽고 의도가 분명함
- 역할이 잘 나뉘어 있어 코드가 커져도 관리가 쉬움
- 여러 명이 동시에 작업하는 대규모 팀에 특히 잘 맞음

그래서 단순 UI 테스트보다 **실제 사용자 시나리오를 검증하는 테스트**에 더 잘 어울립니다.

## 🎄 마무리하며

Screenplay 패턴은 처음엔 조금 낯설 수 있지만, 익숙해지면 테스트 코드가 훨씬 말이 되기 시작합니다.

테스트가 점점 복잡해지고 있다면, 다음 리팩토링 때 작은 시나리오 하나라도 Screenplay로 표현해보는 것, 충분히 시도해볼 만한 선택지입니다 🙂

## 🔗 참고 링크

