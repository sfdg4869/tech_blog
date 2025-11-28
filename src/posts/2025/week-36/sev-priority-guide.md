---
title: "🚨 서비스 장애 대응의 기본: SEV & Priority 등급제 완전 정복"
date: "2025-08-29"
author: "제품기술연구3팀 강창수"
category: "Tech"
tags: ["SEV", "Priority", "장애대응", "SRE", "서비스모니터링", "ITIL", "SLO", "Apdex"]
excerpt: "Google SRE 방법론을 기반으로 한 서비스 장애 심각도 평가와 우선순위 결정 체계를 알아봅니다."
imageAlt: "images/posts/2025/week-36/sev-priority-guide.png"
---

# 🚨 서비스 장애 대응의 기본: SEV & Priority 등급제

안녕하세요, 제기연 여러분!

오늘은 우리가 매일 맞닥뜨릴 수 있는 서비스 장애를 어떻게 **"급한 불"부터 꺼야 하는지** 알려주는 SEV & Priority 등급제를 소개합니다.

Google SRE팀의 방법론을 기반으로 한 체계적인 장애 대응 프레임워크를 함께 살펴보겠습니다.

## 🚨 SEV(Severity)란?

**쉽게 말하면 장애의 무게감**이에요.

### SEV 등급 체계
```
SEV-1: 🔥 전사 장애급
├─ 고객 대부분이 서비스 사용 불가
├─ 데이터 손실 발생
└─ 대응: 즉시 페이징 📱

SEV-2: ⚠️ 주요 장애
├─ 절반 가까운 사용자가 불편
├─ 핵심 기능이 심하게 느림  
└─ 대응: 긴급 대응팀 소집

SEV-3: ⚡ 부분 장애
├─ 일부 사용자만 겪는 오류
├─ 성능 저하 발생
└─ 대응: 업무시간 중 처리

SEV-4/5: 📝 마이너 이슈
├─ 마이너한 버그
├─ 개선 티켓 수준
└─ 대응: 계획된 수정
```

### 🔑 핵심 규칙
> **여러 지표에서 나온 결과 중 가장 심각한 값이 최종 SEV!**

```javascript
function calculateSEV(metrics) {
  const sevValues = [
    getSEVFromErrorRate(metrics.errorRate),
    getSEVFromPerformance(metrics.apdex), 
    getSEVFromSecurity(metrics.cvss),
    getSEVFromUserImpact(metrics.impactedUsers)
  ];
  
  return Math.min(...sevValues); // 가장 심각한(낮은 숫자) SEV 선택
}
```

## ⏱ Priority란?

**SEV가 "얼마나 큰 사고냐"라면, Priority는 "누구부터 달려가야 하냐"를 정하는 기준**이에요.

### ITIL 기반 Priority 계산법
```
Priority = Impact × Urgency
```

#### Impact (영향도)
- **몇 %의 사용자가 영향을 받는가?**
- **매출 피해는 얼마나 되는가?**

#### Urgency (긴급도)  
- **버짓(에러 허용량)을 얼마나 빨리 다 써버리게 생겼나?**

### 실제 계산 예시
```
예시: 
├─ Impact: 20% 사용자 영향 = 3점
├─ Urgency: 몇 시간 내 SLO 위기 = 3점  
├─ Priority = 3 × 3 = 9
└─ 결과: P1 (최고 우선순위)

Priority Matrix:
┌─────────┬─────┬─────┬─────┐
│Impact\Urg│  1  │  2  │  3  │
├─────────┼─────┼─────┼─────┤
│    1    │ P4  │ P3  │ P2  │
│    2    │ P3  │ P2  │ P1  │  
│    3    │ P2  │ P1  │ P1  │
└─────────┴─────┴─────┴─────┘
```

## 🔢 수학이 들어간 지표 3총사

### 1. SLO 번률(Burn Rate)
**공식**: `오류율 ÷ 허용오류율`

```python
def calculate_burn_rate(current_error_rate, slo_target):
    allowed_error_rate = 1 - slo_target  # 99.9% SLO = 0.1% 허용
    burn_rate = current_error_rate / allowed_error_rate
    
    if burn_rate >= 30:
        return "SEV-1"  # 30배 초과시 즉시 SEV-1
    elif burn_rate >= 10:
        return "SEV-2"
    elif burn_rate >= 3:
        return "SEV-3"
    else:
        return "SEV-4"

# 예시: 99.9% SLO에서 최근 1시간 오류율 3%
burn_rate = 3.0 / 0.1  # = 30배 초과! → SEV-1 직행
```

### 2. Apdex (Application Performance Index)
**응답속도 만족/허용/좌절을 점수화**

```javascript
function calculateApdex(satisfied, tolerating, frustrated) {
  const total = satisfied + tolerating + frustrated;
  return (satisfied + 0.5 * tolerating) / total;
}

// Apdex SEV 매핑
const apdexToSEV = (apdex) => {
  if (apdex < 0.5) return "SEV-1";      // 유저들 전부 좌절 중
  if (apdex < 0.7) return "SEV-2";      // 심각한 성능 저하
  if (apdex < 0.85) return "SEV-3";     // 부분적 성능 이슈
  return "SEV-4";                       // 정상 수준
};
```

### 3. CVSS (보안 취약점)
**보안 취약점은 점수로 뚝딱**

```
CVSS 점수별 SEV 매핑:
├─ 9.0-10.0 (Critical) → SEV-1 🔥
├─ 7.0-8.9 (High)     → SEV-2 ⚠️
├─ 4.0-6.9 (Medium)   → SEV-3 ⚡
└─ 0.1-3.9 (Low)      → SEV-4 📝
```

## 💡 현장 대응 꿀팁

### 1. SEV부터 붙이자
```bash
# Before: 애매한 표현
"서비스가 좀 이상해요..."

# After: 명확한 선언  
"이건 SEV-2야! Apdex 0.62, 사용자 30% 영향"
```

### 2. Priority로 순서 정하기
```python
# 동시 다발 장애 시 우선순위
incidents = [
    {"name": "DB 응답지연", "impact": 3, "urgency": 2, "priority": 6},
    {"name": "API 오류 급증", "impact": 2, "urgency": 3, "priority": 6}, 
    {"name": "보안 취약점", "impact": 1, "urgency": 1, "priority": 1}
]

# Priority 높은 순으로 정렬 (숫자가 클수록 우선)
sorted_incidents = sorted(incidents, key=lambda x: x['priority'], reverse=True)
```

### 3. 지표로 말하기
```
Before: "느려요" 😵
After: "Apdex 0.62 → SEV-2" 🎯

Before: "에러가 많아요" 😵  
After: "Burn Rate 15배 → SEV-2" 🎯
```

### 4. SEV는 최악 기준
```python
def determine_sev(metrics):
    performance_sev = get_performance_sev(metrics.apdex)      # SEV-2
    error_rate_sev = get_error_rate_sev(metrics.burn_rate)   # SEV-3
    data_loss_sev = get_data_integrity_sev(metrics.corruption) # SEV-1
    
    # 최악의 상황 기준으로 결정
    return min(performance_sev, error_rate_sev, data_loss_sev)  # SEV-1
```

## 📊 실무 적용 체크리스트

### 장애 발생 시 즉시 확인할 것들
```markdown
□ SLO Burn Rate 확인
  - 현재 오류율 vs 허용 오류율
  - 1시간/6시간/24시간 창 기준 각각 체크

□ Apdex 점수 확인  
  - 응답시간 분포 현황
  - 사용자 체감 만족도

□ 사용자 영향도 측정
  - 영향받는 사용자 비율
  - 지역별/기능별 세분화

□ 비즈니스 임팩트 계산
  - 예상 매출 손실
  - 브랜드 이미지 타격도
```

### SEV 결정 플로우차트
```
장애 감지
    ↓
데이터 손실 있음? → Yes → SEV-1
    ↓ No
사용자 50%+ 영향? → Yes → SEV-1~2
    ↓ No  
핵심기능 중단? → Yes → SEV-2~3
    ↓ No
SEV-3~4
```

## 🎯 오늘의 Takeaway

### 핵심 공식 3가지
1. **SEV = 얼마나 큰 사고?** (최악 기준)
2. **Priority = 누구부터 달려가?** (Impact × Urgency)  
3. **지표 = 감각이 아니라 데이터로 판단**

### 기억할 지표들
```javascript
const sre_metrics = {
  burn_rate: "오류율 ÷ 허용오류율",
  apdex: "(만족 + 0.5×허용) ÷ 전체", 
  cvss: "보안취약점 0.1~10.0 점수",
  priority: "Impact × Urgency"
};
```

## 📚 더 알아보기

이 내용은 **Google SRE팀이 배포한 책**에서 가져온 내용입니다.  
책 열람은 **무료**이니 자세한 내용은 [Google SRE Book](https://sre.google/books/)에서 확인하실 수 있습니다!

---

**👉 다음 호 예고**  
실제 고객사 케이스 스터디를 가져와서,  
*"같은 이슈인데 왜 어떤 건 SEV-1이고 어떤 건 SEV-2일까?"* 를 풀어드릴게요! 😉

**🤝 함께 토론해요**  
우리 제기연에서는 어떤 기준으로 장애 등급을 나누면 좋을까요?  
의견이나 경험담 있으시면 언제든 공유해 주세요! 💬