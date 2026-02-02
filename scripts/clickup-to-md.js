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
  constructor(apiToken, spaceId, folderId = null) {
    this.apiToken = apiToken;
    this.spaceId = spaceId;
    this.folderId = folderId; // 선택: 특정 Folder만 대상으로 할 때 사용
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

  // Space 내의 모든 Folders 가져오기
  async getAllFolders() {
    try {
      const response = await axios.get(
        `${this.baseURL}/space/${this.spaceId}/folder`,
        { headers: this.headers }
      );
      
      return response.data.folders || [];
    } catch (error) {
      console.error('❌ Folders 가져오기 에러:', error.response?.data || error.message);
      return [];
    }
  }

  // 특정 주차 Folder 찾기 (예: "2025년 40주차")
  async findWeeklyFolder(year, week) {
    const folders = await this.getAllFolders();
    const weeklyFolderName = `${year}년 ${week}주차`;
    
    return folders.find(folder => 
      folder.name.includes(weeklyFolderName) || 
      folder.name.includes(`week-${week}`) ||
      folder.name.includes(`${week}주차`)
    );
  }

  // 특정 Doc ID로 Doc 가져오기
  async getDocById(docId) {
    try {
      // 여러 엔드포인트 시도
      const endpoints = [
        `${this.baseURL}/doc/${docId}`,
        `${this.baseURL}/docs/${docId}`,
        `${this.baseURL}/document/${docId}`,
      ];
      
      for (const endpoint of endpoints) {
        try {
          console.log(`🔍 시도 중: ${endpoint}`);
          const response = await axios.get(endpoint, { headers: this.headers });
          console.log(`✅ 성공: ${endpoint}`);
          return response.data;
        } catch (err) {
          // 에러 상세 정보 출력
          if (err.response) {
            console.log(`   ❌ ${endpoint} 실패:`, err.response.status, err.response.data);
          } else {
            console.log(`   ❌ ${endpoint} 실패:`, err.message);
          }
          // 다음 엔드포인트 시도
          continue;
        }
      }
      
      // 모두 실패하면 에러 반환
      throw new Error('모든 Doc 엔드포인트 실패');
    } catch (error) {
      console.error(`❌ Doc ${docId} 가져오기 에러:`, error.response?.data || error.message);
      // 에러 상세 정보 출력
      if (error.response) {
        console.error('   응답 상태:', error.response.status);
        console.error('   응답 데이터:', JSON.stringify(error.response.data, null, 2));
      }
      return null;
    }
  }

  // Space 내의 모든 Docs 가져오기
  async getAllDocs() {
    try {
      // Folder ID가 지정된 경우 해당 Folder의 Doc만 가져오기
      if (this.folderId) {
        return await this.getDocsByFolder(this.folderId);
      }

      // Space ID가 Doc Center ID 형식(rbeb5-...)인 경우, Space 목록에서 찾기
      if (this.spaceId && this.spaceId.startsWith('rbeb5-')) {
        console.log('🔍 Doc Center ID 형식 감지, Space 목록에서 찾는 중...');
        const teamId = process.env.CLICKUP_TEAM_ID || '25540965';
        try {
          const spaceResponse = await axios.get(
            `${this.baseURL}/team/${teamId}/space`,
            { headers: this.headers }
          );
          const spaces = spaceResponse.data.spaces || [];
          
          // "뉴스레터", "메일링", "newsletter" 등이 포함된 Space 찾기
          const newsletterSpace = spaces.find(s => 
            s.name.toLowerCase().includes('뉴스레터') || 
            s.name.toLowerCase().includes('newsletter') ||
            s.name.toLowerCase().includes('메일링') ||
            s.name.toLowerCase().includes('mailing')
          );
          
          if (newsletterSpace) {
            console.log(`✅ Space 찾음: ${newsletterSpace.name} (ID: ${newsletterSpace.id})`);
            // 찾은 Space의 Doc 가져오기
            const docResponse = await axios.get(
              `${this.baseURL}/space/${newsletterSpace.id}/doc`,
              { headers: this.headers }
            );
            return docResponse.data.docs || [];
          } else {
            console.log('⚠️  뉴스레터 관련 Space를 찾을 수 없습니다. 모든 Space의 Doc을 시도합니다...');
            // 모든 Space의 Doc을 시도 (최대 5개까지)
            const allDocs = [];
            for (const space of spaces.slice(0, 10)) { // 처음 10개 Space만 시도
              try {
                const docResponse = await axios.get(
                  `${this.baseURL}/space/${space.id}/doc`,
                  { headers: this.headers }
                );
                const docs = docResponse.data.docs || [];
                if (docs.length > 0) {
                  console.log(`📋 ${space.name}에서 ${docs.length}개의 Doc 발견`);
                  allDocs.push(...docs);
                }
              } catch (e) {
                // 이 Space에는 Doc이 없거나 접근 불가
                continue;
              }
            }
            if (allDocs.length > 0) {
              return allDocs;
            }
          }
        } catch (error) {
          console.error('❌ Space 목록 조회 실패:', error.response?.data || error.message);
        }
      }

      // 일반적인 Space ID로 시도
      try {
        const response = await axios.get(
          `${this.baseURL}/space/${this.spaceId}/doc`,
          { headers: this.headers }
        );
        const docs = response.data.docs || [];
        console.log(`✅ Space ${this.spaceId}에서 ${docs.length}개의 Doc 발견`);
        return docs;
      } catch (spaceError) {
        // Space Doc API가 실패하면, 팀의 모든 Space를 순회하면서 Doc 찾기
        console.log('⚠️  Space Doc API 실패, 팀의 모든 Space를 순회합니다...');
        const teamId = process.env.CLICKUP_TEAM_ID || '25540965';
        try {
          const spaceResponse = await axios.get(
            `${this.baseURL}/team/${teamId}/space`,
            { headers: this.headers }
          );
          const spaces = spaceResponse.data.spaces || [];
          const allDocs = [];
          
          // 모든 Space의 Doc을 시도 (최대 10개 Space)
          for (const space of spaces.slice(0, 10)) {
            try {
              const docResponse = await axios.get(
                `${this.baseURL}/space/${space.id}/doc`,
                { headers: this.headers }
              );
              const docs = docResponse.data.docs || [];
              if (docs.length > 0) {
                console.log(`📋 ${space.name}에서 ${docs.length}개의 Doc 발견`);
                allDocs.push(...docs);
              }
            } catch (e) {
              // 이 Space에는 Doc이 없거나 접근 불가
              continue;
            }
          }
          
          if (allDocs.length > 0) {
            console.log(`✅ 총 ${allDocs.length}개의 Doc을 찾았습니다.`);
            return allDocs;
          }
        } catch (teamError) {
          console.error('❌ 팀 Space 목록 조회 실패:', teamError.response?.data || teamError.message);
        }
        
        console.error('❌ Space Doc API 실패:', spaceError.response?.data || spaceError.message);
        return [];
      }
    } catch (error) {
      console.error('❌ Docs 가져오기 에러:', error.response?.data || error.message);
      return [];
    }
  }

  // 특정 Folder의 Docs 가져오기
  async getDocsByFolder(folderId) {
    try {
      const response = await axios.get(
        `${this.baseURL}/folder/${folderId}/doc`,
        { headers: this.headers }
      );
      
      return response.data.docs || [];
    } catch (error) {
      console.error('❌ Folder Docs 가져오기 에러:', error.response?.data || error.message);
      return [];
    }
  }

  // "Ready to Publish" 상태인 Docs 가져오기
  async getReadyDocs(folderId = null) {
    try {
      let docs = [];
      
      if (folderId) {
        // 인자로 넘어온 Folder 우선
        docs = await this.getDocsByFolder(folderId);
      } else if (this.folderId) {
        // 기본 Folder ID가 설정된 경우
        docs = await this.getDocsByFolder(this.folderId);
      } else {
        // Space의 모든 Docs 가져오기
        docs = await this.getAllDocs();
      }
      
      // "Ready to Publish" 태그나 상태를 가진 Docs만 필터링
      const readyDocs = docs.filter(doc => {
        // 태그로 확인
        const hasReadyTag = doc.tags?.some(tag => 
          tag.name.toLowerCase().includes('ready') ||
          tag.name.toLowerCase().includes('publish')
        );
        
        // 제목이나 이름으로 확인
        const hasReadyInName = doc.name?.toLowerCase().includes('ready') ||
                               doc.name?.toLowerCase().includes('publish');
        
        return hasReadyTag || hasReadyInName || doc.status === 'ready';
      });
      
      return readyDocs;
    } catch (error) {
      console.error('❌ Ready Docs 가져오기 에러:', error.response?.data || error.message);
      return [];
    }
  }

  // Doc 상세 정보 가져오기
  async getDocDetails(docId) {
    try {
      const response = await axios.get(
        `${this.baseURL}/doc/${docId}`,
        { headers: this.headers }
      );
      
      return response.data;
    } catch (error) {
      console.error('❌ Doc 상세 정보 에러:', error.response?.data || error.message);
      return null;
    }
  }

  // Doc에서 작성자 정보 추출
  extractAuthor(docDetails) {
    // 1. Doc의 user 필드에서 찾기
    if (docDetails.user) {
      const name = docDetails.user.username || docDetails.user.email;
      
      // 이름 매핑
      const nameMapping = {
        'jungkyungsoo': '제품기술연구1팀 정경수',
        'kimhanna': '제품기술연구2팀 김한나',
        'kangchangsu': '제품기술연구3팀 강창수'
      };
      
      return nameMapping[name] || `작성자 ${name}`;
    }
    
    // 2. Doc의 content에서 "작성자:" 라인 찾기
    const content = docDetails.content || '';
    const authorMatch = content.match(/(?:작성자|author|Author):\s*([^\n]+)/i);
    if (authorMatch) {
      return authorMatch[1].trim();
    }
    
    return '작성자 미지정';
  }

  // 태그에서 카테고리 추출
  extractCategory(tags) {
    const categories = ['Tech', 'Culture', 'IT News', 'MaxGauge', 'InterMax', 'ExemOne'];
    const category = tags?.find(tag => categories.includes(tag.name));
    return category ? category.name : 'Tech';
  }

  // ClickUp Doc을 마크다운 파일로 변환
  async convertDocToMarkdown(doc, weekYear, weekNumber) {
    try {
      // Doc 상세 정보 가져오기
      const docDetails = await this.getDocDetails(doc.id);
      if (!docDetails) return null;

      // 메타데이터 추출
      const title = docDetails.name || doc.name || '제목 없음';
      const author = this.extractAuthor(docDetails);
      const category = this.extractCategory(docDetails.tags || doc.tags);
      const tags = (docDetails.tags || doc.tags || []).map(tag => 
        typeof tag === 'string' ? tag : tag.name
      );
      
      // 날짜 추출 (Doc의 date_created 또는 date_updated 사용)
      const docDate = docDetails.date_created || docDetails.date_updated || doc.date_created;
      const dueDate = docDate ? 
        new Date(parseInt(docDate)).toISOString().split('T')[0] :
        new Date().toISOString().split('T')[0];

      // Doc content에서 excerpt와 content 분리
      // ClickUp Doc의 content는 보통 HTML이나 마크다운 형식
      let docContent = docDetails.content || docDetails.text_content || '';
      
      // HTML 태그 제거 (간단한 처리)
      docContent = docContent.replace(/<[^>]*>/g, '');
      
      let excerpt = '';
      let content = docContent;
      
      // "요약:" 또는 "excerpt:" 라인 찾아서 분리
      const lines = docContent.split('\n');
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
image: "/images/posts/${weekYear}/week-${weekNumber}/${fileName}.png"
---

${content.trim()}`;

      // 파일 저장
      fs.writeFileSync(finalFilePath, fileContent);
      console.log(`✅ 포스트 생성: ${finalFilePath}`);

      // Doc에 태그 추가 (Published 표시용)
      // Note: ClickUp API에서 Doc 태그 업데이트는 별도 엔드포인트가 필요할 수 있음
      // await this.updateDocTag(doc.id, 'published');

      return finalFilePath;
      
    } catch (error) {
      console.error('❌ 마크다운 변환 에러:', error);
      return null;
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

  // 특정 주차의 모든 Docs 처리
  async processWeeklyDocs(year, week) {
    console.log(`🔍 ${year}년 ${week}주차 Docs를 확인 중...`);

    let docs = [];

    // Folder ID가 명시된 경우: 해당 Folder에서 Ready 상태 Doc만 가져오기
    if (this.folderId) {
      docs = await this.getReadyDocs(this.folderId);
      console.log(`📁 Folder ID ${this.folderId} 에서 Ready Doc 확인`);
    } else {
      // 이전 방식: Space 기준으로 주차별 Folder를 찾아서 처리
      // 해당 주차 Folder 찾기
      let weeklyFolder = await this.findWeeklyFolder(year, week);

      if (weeklyFolder) {
        // Folder가 있으면 해당 Folder의 Docs 가져오기
        docs = await this.getReadyDocs(weeklyFolder.id);
        console.log(`📁 Folder "${weeklyFolder.name}"에서 Docs 확인`);
      } else {
        // Folder가 없으면 Space 전체에서 주차 관련 Docs 찾기
        console.log(`📁 ${year}년 ${week}주차 Folder가 없어서 Space 전체에서 검색합니다.`);
        const allDocs = await this.getAllDocs();
        
        // 주차 관련 이름을 가진 Docs 필터링
        const weeklyDocs = allDocs.filter(doc => {
          const docName = doc.name || '';
          return docName.includes(`${year}년 ${week}주차`) ||
                 docName.includes(`week-${week}`) ||
                 docName.includes(`${week}주차`);
        });
        
        docs = await this.getReadyDocs(); // Ready 상태인 Docs만
        docs = docs.filter(doc => weeklyDocs.some(wd => wd.id === doc.id));
      }
    }
    
    if (docs.length === 0) {
      console.log(`📭 ${year}년 ${week}주차에 발행 준비된 Doc이 없습니다.`);
      return [];
    }

    console.log(`📋 ${docs.length}개의 Doc을 처리합니다.`);

    const createdFiles = [];
    for (const doc of docs) {
      console.log(`\n📝 처리 중: ${doc.name || doc.id}`);
      const filePath = await this.convertDocToMarkdown(doc, year, week);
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
    const currentWeekFiles = await this.processWeeklyDocs(year, week);
    allCreatedFiles.push(...currentWeekFiles);
    
    // 다음 주차도 확인 (미리 작성된 경우)
    const nextWeek = week + 1;
    const nextWeekFiles = await this.processWeeklyDocs(year, nextWeek);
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
  const folderId = process.env.CLICKUP_FOLDER_ID || null;
  const teamId = process.env.CLICKUP_TEAM_ID || '25540965'; // 기본값: URL에서 본 팀 ID
  const docIds = process.env.CLICKUP_DOC_IDS ? process.env.CLICKUP_DOC_IDS.split(',').map(id => id.trim()) : null;
  
  if (!apiToken) {
    console.error('❌ CLICKUP_API_TOKEN을 설정해주세요');
    process.exit(1);
  }

  // Doc ID가 직접 지정된 경우, 해당 Doc들만 처리
  if (docIds && docIds.length > 0) {
    console.log(`📋 지정된 Doc ID로 처리: ${docIds.join(', ')}`);
    const automation = new ClickUpBlogAutomation(apiToken, spaceId || '', folderId);
    const { year, week } = automation.getCurrentWeek();
    
    const createdFiles = [];
    for (const docId of docIds) {
      console.log(`\n📝 Doc 처리 중: ${docId}`);
      const docDetails = await automation.getDocById(docId);
      if (docDetails) {
        const doc = { id: docId, name: docDetails.name };
        const filePath = await automation.convertDocToMarkdown(doc, year, week);
        if (filePath) {
          createdFiles.push(filePath);
        }
      }
    }
    
    console.log(`\n🎉 총 ${createdFiles.length}개 파일이 생성되었습니다!`);
    createdFiles.forEach(file => console.log(`   📄 ${file}`));
    return;
  }

  // Space ID가 없으면 팀의 Space 목록을 가져와서 찾기
  let finalSpaceId = spaceId;
  if (!finalSpaceId) {
    try {
      console.log('🔍 Space ID가 없어서 팀의 Space 목록을 조회합니다...');
      const response = await axios.get(
        `https://api.clickup.com/api/v2/team/${teamId}/space`,
        { headers: { 'Authorization': apiToken, 'Content-Type': 'application/json' } }
      );
      const spaces = response.data.spaces || [];
      console.log('📋 사용 가능한 Space 목록:');
      spaces.forEach((space, idx) => {
        console.log(`   ${idx + 1}. ${space.name} (ID: ${space.id})`);
      });
      
      // "뉴스레터" 또는 "메일링"이 포함된 Space 찾기
      const newsletterSpace = spaces.find(s => 
        s.name.toLowerCase().includes('뉴스레터') || 
        s.name.toLowerCase().includes('newsletter') ||
        s.name.toLowerCase().includes('메일링')
      );
      
      if (newsletterSpace) {
        finalSpaceId = newsletterSpace.id;
        console.log(`✅ 자동 선택: ${newsletterSpace.name} (ID: ${finalSpaceId})`);
      } else if (spaces.length > 0) {
        finalSpaceId = spaces[0].id;
        console.log(`⚠️  첫 번째 Space 사용: ${spaces[0].name} (ID: ${finalSpaceId})`);
      }
    } catch (error) {
      console.error('❌ Space 목록 조회 실패:', error.response?.data || error.message);
      if (!spaceId && !folderId) {
        console.error('❌ CLICKUP_SPACE_ID 또는 CLICKUP_FOLDER_ID를 설정해주세요');
        process.exit(1);
      }
    }
  }

  if (!finalSpaceId && !folderId) {
    console.error('❌ Space ID 또는 Folder ID가 필요합니다');
    process.exit(1);
  }

  console.log('⚙️ ClickUpBlogAutomation 설정값:', {
    hasApiToken: !!apiToken,
    spaceId: finalSpaceId || null,
    folderId: folderId || null,
  });

  const automation = new ClickUpBlogAutomation(apiToken, finalSpaceId, folderId);
  await automation.processCurrentAndUpcomingWeeks();
}

// 스크립트 직접 실행시 (윈도우 경로 포함 고려)
if (process.argv[1] && process.argv[1].includes('clickup-to-md.js')) {
  main().catch((err) => {
    console.error('❌ clickup-to-md 실행 중 오류:', err);
    process.exit(1);
  });
}

export { ClickUpBlogAutomation };