#!/usr/bin/env node

import axios from 'axios';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

// ES Module에서 __dirname 설정
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 환경변수 로드
dotenv.config();

class ClickUpBlogAutomation {
  constructor(apiToken, spaceId) {
    this.apiToken = apiToken;
    this.spaceId = spaceId;
    this.baseURL = 'https://api.clickup.com/api/v2';
    this.headers = {
      'Authorization': apiToken,
      'Content-Type': 'application/json'
    };
  }

  // 현재 주차 계산 (ISO 8601 기준 - 월요일 기준)
  getCurrentWeek() {
    const now = new Date();
    
    // ISO 주차 계산 (월요일이 주의 시작)
    const date = new Date(now.getTime());
    
    // 해당 연도의 1월 4일 (항상 첫 번째 주에 속함)
    const jan4 = new Date(date.getFullYear(), 0, 4);
    
    // 1월 4일이 속한 주의 월요일 찾기
    const jan4Monday = new Date(jan4);
    jan4Monday.setDate(jan4.getDate() - (jan4.getDay() + 6) % 7);
    
    // 현재 날짜가 속한 주의 월요일 찾기
    const currentMonday = new Date(date);
    currentMonday.setDate(date.getDate() - (date.getDay() + 6) % 7);
    
    // 두 월요일 사이의 주 차이 계산
    const weekNumber = Math.floor((currentMonday - jan4Monday) / (7 * 24 * 60 * 60 * 1000)) + 1;
    
    return { year: now.getFullYear(), week: weekNumber };
  }

  // Space 내의 모든 Lists 가져오기
  async getAllLists() {
    try {
      const response = await axios.get(
        `${this.baseURL}/space/${this.spaceId}/list`,
        { headers: this.headers }
      );
      
      return response.data.lists;
    } catch (error) {
      console.error('❌ Lists 가져오기 에러:', error.response?.data || error.message);
      return [];
    }
  }

  // 특정 주차 List 찾기 (예: "2025년 40주차")
  async findWeeklyList(year, week) {
    const lists = await this.getAllLists();
    const weeklyListName = `${year}년 ${week}주차`;
    
    return lists.find(list => 
      list.name.includes(weeklyListName) || 
      list.name.includes(`week-${week}`) ||
      list.name.includes(`${week}주차`)
    );
  }

  // 새로운 주차 List 생성
  async createWeeklyList(year, week) {
    try {
      const listName = `${year}년 ${week}주차`;
      
      const response = await axios.post(
        `${this.baseURL}/space/${this.spaceId}/list`,
        {
          name: listName,
          content: `${year}년 ${week}주차 기술블로그 포스트들`,
          due_date: null,
          priority: null,
          status: 'red'
        },
        { headers: this.headers }
      );
      
      console.log(`📁 새 주차 List 생성: ${listName}`);
      return response.data;
      
    } catch (error) {
      console.error('❌ List 생성 에러:', error.response?.data || error.message);
      return null;
    }
  }

  // 특정 List의 "Ready to Publish" 태스크들 가져오기
  async getReadyTasks(listId) {
    try {
      const response = await axios.get(
        `${this.baseURL}/list/${listId}/task`,
        {
          headers: this.headers,
          params: {
            include_closed: false
          }
        }
      );
      
      // "Ready to Publish" 상태인 태스크들만 필터링
      const readyTasks = response.data.tasks.filter(task => 
        task.status?.status === 'ready to publish' ||
        task.status?.status === 'ready' ||
        task.tags?.some(tag => tag.name.toLowerCase() === 'ready')
      );
      
      return readyTasks;
    } catch (error) {
      console.error('❌ Tasks 가져오기 에러:', error.response?.data || error.message);
      return [];
    }
  }

  // 태스크 상세 정보 가져오기
  async getTaskDetails(taskId) {
    try {
      const response = await axios.get(
        `${this.baseURL}/task/${taskId}`,
        { headers: this.headers }
      );
      
      return response.data;
    } catch (error) {
      console.error('❌ 태스크 상세 정보 에러:', error.response?.data || error.message);
      return null;
    }
  }

  // 커스텀 필드에서 작성자 정보 추출
  extractAuthor(customFields, assignees) {
    // 1. 커스텀 필드에서 찾기
    const authorField = customFields?.find(field => 
      field.name === '작성자' || field.name === 'Author'
    );
    
    if (authorField?.value) {
      return authorField.value;
    }
    
    // 2. Assignee에서 찾기
    if (assignees && assignees.length > 0) {
      const assignee = assignees[0];
      const name = assignee.username || assignee.email;
      
      // 이름 매핑
      const nameMapping = {
        'jungkyungsoo': '제품기술연구1팀 정경수',
        'kimhanna': '제품기술연구2팀 김한나',
        'kangchangsu': '제품기술연구3팀 강창수'
      };
      
      return nameMapping[name] || `작성자 ${name}`;
    }
    
    return '작성자 미지정';
  }

  // 태그에서 카테고리 추출
  extractCategory(tags) {
    const categories = ['Tech', 'Culture', 'IT News', 'MaxGauge', 'InterMax', 'ExemOne'];
    const category = tags?.find(tag => categories.includes(tag.name));
    return category ? category.name : 'Tech';
  }

  // ClickUp 태스크를 마크다운 파일로 변환
  async convertTaskToMarkdown(task, weekYear, weekNumber) {
    try {
      // 태스크 상세 정보 가져오기
      const taskDetails = await this.getTaskDetails(task.id);
      if (!taskDetails) return null;

      // 메타데이터 추출
      const title = taskDetails.name;
      const author = this.extractAuthor(taskDetails.custom_fields, taskDetails.assignees);
      const category = this.extractCategory(taskDetails.tags);
      const tags = taskDetails.tags?.map(tag => tag.name) || [];
      const dueDate = taskDetails.due_date ? 
        new Date(parseInt(taskDetails.due_date)).toISOString().split('T')[0] :
        new Date().toISOString().split('T')[0];

      // Description에서 excerpt와 content 분리
      const description = taskDetails.description || '';
      let excerpt = '';
      let content = description;
      
      // "요약:" 라인 찾아서 분리
      const lines = description.split('\n');
      const excerptLineIndex = lines.findIndex(line => 
        line.toLowerCase().includes('요약:') || 
        line.toLowerCase().includes('excerpt:') ||
        line.toLowerCase().includes('summary:')
      );
      
      if (excerptLineIndex !== -1) {
        excerpt = lines[excerptLineIndex]
          .replace(/^(요약:|excerpt:|summary:)/i, '')
          .trim();
        content = lines.filter((_, index) => index !== excerptLineIndex).join('\n');
      } else {
        // 첫 문단을 excerpt로 사용
        const firstParagraph = lines.find(line => line.trim().length > 20);
        excerpt = firstParagraph ? firstParagraph.substring(0, 100) + '...' : '';
      }

      // 폴더 경로
      const folderPath = `src/posts/${weekYear}/week-${weekNumber}`;
      
      // 폴더 생성
      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
        console.log(`📁 폴더 생성: ${folderPath}`);
      }

      // 파일명 생성
      const fileName = this.generateSlug(title);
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
      const fileContent = `---
title: "${title}"
date: "${dueDate}"
author: "${author}"
category: "${category}"
tags: [${tags.map(tag => `"${tag}"`).join(', ')}]
excerpt: "${excerpt}"
imageAlt: "/images/posts/${weekYear}/week-${weekNumber}/${fileName}.png"
---

${content.trim()}`;

      // 파일 저장
      fs.writeFileSync(finalFilePath, fileContent);
      console.log(`✅ 포스트 생성: ${finalFilePath}`);

      // ClickUp 태스크 상태를 "Published"로 변경
      await this.updateTaskStatus(task.id, 'published');

      return finalFilePath;
      
    } catch (error) {
      console.error('❌ 마크다운 변환 에러:', error);
      return null;
    }
  }

  // 태스크 상태 업데이트
  async updateTaskStatus(taskId, status) {
    try {
      await axios.put(
        `${this.baseURL}/task/${taskId}`,
        { status: status },
        { headers: this.headers }
      );
      console.log(`📝 태스크 상태 업데이트: ${taskId} → ${status}`);
    } catch (error) {
      console.error('❌ 상태 업데이트 에러:', error.response?.data || error.message);
    }
  }

  // 제목을 slug로 변환
  generateSlug(title) {
    return title
      .toLowerCase()
      .replace(/[^\w\s가-힣-]/g, '') // 한글 포함
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  // 특정 주차의 모든 태스크 처리
  async processWeeklyTasks(year, week) {
    console.log(`🔍 ${year}년 ${week}주차 태스크들을 확인 중...`);
    
    // 해당 주차 List 찾기
    let weeklyList = await this.findWeeklyList(year, week);
    
    // List가 없으면 생성
    if (!weeklyList) {
      console.log(`� ${year}년 ${week}주차 List가 없어서 생성합니다.`);
      weeklyList = await this.createWeeklyList(year, week);
      if (!weeklyList) {
        console.log('❌ List 생성 실패');
        return [];
      }
    }

    // Ready to Publish 태스크들 가져오기
    const tasks = await this.getReadyTasks(weeklyList.id);
    
    if (tasks.length === 0) {
      console.log(`📭 ${year}년 ${week}주차에 발행 준비된 태스크가 없습니다.`);
      return [];
    }

    console.log(`📋 ${tasks.length}개의 태스크를 처리합니다.`);

    const createdFiles = [];
    for (const task of tasks) {
      console.log(`\n📝 처리 중: ${task.name}`);
      const filePath = await this.convertTaskToMarkdown(task, year, week);
      if (filePath) {
        createdFiles.push(filePath);
      }
    }

    return createdFiles;
  }

  // 현재 주차와 다음 주차 모두 처리
  async processCurrentAndUpcomingWeeks() {
    const { year, week } = this.getCurrentWeek();
    
    console.log(`🚀 주차별 자동화 시작: ${year}년 ${week}주차`);
    
    const allCreatedFiles = [];
    
    // 현재 주차 처리
    const currentWeekFiles = await this.processWeeklyTasks(year, week);
    allCreatedFiles.push(...currentWeekFiles);
    
    // 다음 주차도 확인 (미리 작성된 경우)
    const nextWeek = week + 1;
    const nextWeekFiles = await this.processWeeklyTasks(year, nextWeek);
    allCreatedFiles.push(...nextWeekFiles);
    
    console.log(`\n🎉 총 ${allCreatedFiles.length}개 파일이 생성되었습니다!`);
    allCreatedFiles.forEach(file => console.log(`   📄 ${file}`));
    
    return allCreatedFiles;
  }
}

// 사용법
async function main() {
  const apiToken = process.env.CLICKUP_API_TOKEN;
  const spaceId = process.env.CLICKUP_SPACE_ID;
  
  if (!apiToken || !spaceId) {
    console.error('❌ 환경변수를 설정해주세요:');
    console.error('   CLICKUP_API_TOKEN=your_api_token');
    console.error('   CLICKUP_SPACE_ID=your_space_id');
    process.exit(1);
  }

  const automation = new ClickUpBlogAutomation(apiToken, spaceId);
  await automation.processCurrentAndUpcomingWeeks();
}

// 스크립트 직접 실행시
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { ClickUpBlogAutomation };