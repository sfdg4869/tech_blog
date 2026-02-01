#!/usr/bin/env node

/**
 * 수동 Doc 변환 스크립트
 * ClickUp Doc 내용을 복사해서 붙여넣으면 마크다운 파일로 변환
 */

import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 현재 주차 계산
function getCurrentWeek() {
  const now = new Date();
  const jan4 = new Date(now.getFullYear(), 0, 4);
  const jan4Monday = new Date(jan4);
  jan4Monday.setDate(jan4.getDate() - (jan4.getDay() + 6) % 7);
  const currentMonday = new Date(now);
  currentMonday.setDate(now.getDate() - (now.getDay() + 6) % 7);
  const weekNumber = Math.floor((currentMonday - jan4Monday) / (7 * 24 * 60 * 60 * 1000)) + 1;
  return { year: now.getFullYear(), week: weekNumber, date: now.toISOString().split('T')[0] };
}

// 제목을 slug로 변환
function generateSlug(title) {
  return title
    .replace(/[^\w\s가-힣-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// 사용자 입력 받기
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function main() {
  console.log('📝 ClickUp Doc → Markdown 변환기\n');

  // 제목 입력
  const title = await question('제목을 입력하세요: ');
  if (!title.trim()) {
    console.error('❌ 제목이 필요합니다.');
    rl.close();
    process.exit(1);
  }

  // 작성자 입력
  const author = await question('작성자를 입력하세요 (예: 제품기술연구1팀 정경수): ');
  if (!author.trim()) {
    console.error('❌ 작성자가 필요합니다.');
    rl.close();
    process.exit(1);
  }

  // 날짜 입력 (선택)
  const dateInput = await question('날짜를 입력하세요 (YYYY-MM-DD, 엔터시 오늘 날짜): ');
  const { year, week, date } = getCurrentWeek();
  const postDate = dateInput.trim() || date;

  // 카테고리 입력 (선택)
  const category = await question('카테고리 (Tech/Culture, 엔터시 Tech): ') || 'Tech';

  // 태그 입력 (선택)
  const tagsInput = await question('태그 (쉼표로 구분, 엔터시 없음): ');
  const tags = tagsInput.trim() 
    ? tagsInput.split(',').map(t => t.trim()).filter(t => t)
    : [];

  // 요약 입력 (선택)
  const excerpt = await question('요약 (excerpt, 엔터시 자동 생성): ');

  console.log('\n📄 내용을 입력하세요 (입력 완료 후 빈 줄에서 Ctrl+D 또는 Ctrl+Z):');
  const contentLines = [];
  for await (const line of rl) {
    contentLines.push(line);
  }

  const content = contentLines.join('\n').trim();
  if (!content) {
    console.error('❌ 내용이 필요합니다.');
    rl.close();
    process.exit(1);
  }

  // 폴더 경로
  const folderPath = `src/posts/${year}/week-${week}`;
  
  // 폴더 생성
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
    console.log(`\n📁 폴더 생성: ${folderPath}`);
  }

  // 파일명 생성
  const fileName = generateSlug(title);
  const filePath = path.join(folderPath, `${fileName}.md`);

  // 중복 파일명 처리
  let finalFilePath = filePath;
  let counter = 1;
  while (fs.existsSync(finalFilePath)) {
    const fileNameWithCounter = `${fileName}-${counter}`;
    finalFilePath = path.join(folderPath, `${fileNameWithCounter}.md`);
    counter++;
  }

  // 마크다운 파일 내용 구성
  const finalExcerpt = excerpt.trim() || content.split('\n').find(line => line.trim().length > 20)?.substring(0, 100) + '...' || '';
  
  const fileContent = `---
title: "${title}"
date: "${postDate}"
author: "${author}"
category: "${category}"
tags: [${tags.map(t => `"${t}"`).join(', ')}]
excerpt: "${finalExcerpt}"
image: "/images/posts/${year}/week-${week}/${fileName}.png"
---

${content}`;

  // 파일 저장
  fs.writeFileSync(finalFilePath, fileContent);
  console.log(`\n✅ 포스트 생성 완료!`);
  console.log(`   📄 ${finalFilePath}`);
  console.log(`\n💡 이미지 경로: /images/posts/${year}/week-${week}/${fileName}.png`);

  rl.close();
}

main().catch((err) => {
  console.error('❌ 오류 발생:', err);
  rl.close();
  process.exit(1);
});
