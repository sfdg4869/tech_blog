---
title: "📊 이미지 활용 예시 포스트"
date: "2025-12-30"
author: "제품기술연구팀"
category: "MaxGauge"
tags: ["마크다운", "이미지", "문서작성"]
excerpt: "마크다운 포스트에서 이미지를 효과적으로 활용하는 방법을 보여주는 예시입니다."
image: "public/exem_ci_basic.png"
imageAlt: "public/exem_ci_basic.png"
---

# 📊 이미지 활용 예시

## 기본 이미지 삽입

![기본 히어로 이미지](/images/default-hero.svg)

## HTML로 크기 조절

<img src="/images/css-grid-hero.svg" alt="CSS Grid 레이아웃" width="400">

## 캡션과 함께

![React Hooks 다이어그램](/images/react-hooks-hero.svg)
*그림 1: React Hooks의 생명주기와 상태 관리*

## 여러 이미지 나란히

<div style="display: flex; gap: 10px; justify-content: center;">
  <img src="/images/tech-trends-hero.svg" alt="기술 트렌드" style="width: 200px;">
  <img src="/images/javascript-async-hero.svg" alt="JS 비동기" style="width: 200px;">
</div>

*왼쪽: 기술 트렌드, 오른쪽: JavaScript 비동기*

## 중앙 정렬 이미지

<div align="center">
  <img src="/images/css-grid-hero.svg" alt="CSS Grid" width="300">
  <br>
  <em>CSS Grid Layout 개념도</em>
</div>

## 영상 삽입 예시

### 로컬 비디오 파일
<video width="600" controls>
  <source src="/videos/coding-demo.mp4" type="video/mp4">
  <source src="/videos/coding-demo.webm" type="video/webm">
  브라우저가 비디오를 지원하지 않습니다.
</video>

### YouTube 영상 임베드
<div style="position: relative; padding-bottom: 56.25%; height: 0; margin: 20px 0;">
  <iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" 
          style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
          frameborder="0" allowfullscreen>
  </iframe>
</div>
*React 기초 강의 영상*

### GIF 애니메이션
![코딩 과정 GIF](/images/posts/2025/week-40/coding-process.gif)
*실제 코딩 과정을 보여주는 애니메이션*