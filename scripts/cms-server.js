import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS 허용 (다른 포트/도메인에서 접근 가능하게)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// 이미지 업로드 설정
const imageStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const { year, week } = getCurrentWeek();
    const uploadPath = `public/images/posts/${year}/week-${week}`;
    
    // 디렉토리 생성
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // 파일명 정리 (공백 제거, 소문자 변환)
    const cleanName = file.originalname
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9.-]/g, '');
    cb(null, Date.now() + '-' + cleanName);
  }
});

const uploadImage = multer({ 
  storage: imageStorage,
  fileFilter: (req, file, cb) => {
    // 이미지 파일만 허용
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('이미지 파일만 업로드 가능합니다.'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB 제한
  }
});

const upload = multer({ dest: 'uploads/' });

app.use(express.json());
app.use(express.static('public'));

// 현재 주차 계산 (ISO 8601 표준 - 월요일 기준)
function getCurrentWeek() {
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

// 이미지 업로드 API
app.post('/api/upload-image', uploadImage.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: '이미지가 없습니다.' });
    }

    const { year, week } = getCurrentWeek();
    const imagePath = `/images/posts/${year}/week-${week}/${req.file.filename}`;
    
    res.json({
      success: true,
      message: '이미지 업로드 성공!',
      imagePath: imagePath,
      markdown: `![이미지](${imagePath})`
    });

  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// 제목을 파일명으로 변환 (최대한 원본 유지)
function generateSlug(title) {
  if (!title || title.trim() === '') {
    return 'untitled';
  }
  
  // 파일명으로 사용할 수 없는 문자만 제거 (Windows/Linux 공통)
  // < > : " / \ | ? * 제어문자
  let fileName = title
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '') // 파일명에 사용 불가능한 문자 제거
    .replace(/\s+/g, ' ') // 연속된 공백을 하나로
    .trim();
  
  // 빈 문자열이면 기본값
  if (fileName === '') {
    return 'untitled';
  }
  
  // 파일명 길이 제한 (255자, 확장자 제외)
  if (fileName.length > 200) {
    fileName = fileName.substring(0, 200);
  }
  
  return fileName;
}

// 포스트 생성 API
app.post('/api/create-post', (req, res) => {
  try {
    const { title, author, category, tags, excerpt, image, content } = req.body;
    
    // 현재 주차 정보
    const { year, week } = getCurrentWeek();
    const folderPath = `src/posts/${year}/week-${week}`;
    
    // 폴더 생성
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }

    // 파일명 생성
    const fileName = generateSlug(title);
    const filePath = path.join(folderPath, `${fileName}.md`);
    
    // Frontmatter + 내용
    const imageLine = image && image.trim() ? `image: "${image.trim()}"` : '';
    const fileContent = `---
title: "${title}"
date: "${new Date().toISOString().split('T')[0]}"
author: "${author}"
category: "${category}"
tags: [${tags.split(',').map(tag => `"${tag.trim()}"`).join(', ')}]
excerpt: "${excerpt}"
${imageLine ? imageLine + '\n' : ''}---

${content}`;

    // 파일 저장
    fs.writeFileSync(filePath, fileContent);
    
    res.json({ 
      success: true, 
      message: '포스트가 생성되었습니다!', 
      filePath: filePath 
    });
    
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// 작성자 목록 API
app.get('/api/authors', (req, res) => {
  const authors = [
    '제품기술연구1팀 정경수',
    '제품기술연구2팀 김한나',
    '제품기술연구3팀 강창수'
  ];
  res.json(authors);
});

// 카테고리 목록 API
app.get('/api/categories', (req, res) => {
  const categories = ['Tech', 'Culture', 'IT News', 'MaxGauge', 'InterMax', 'ExemOne', 'etc'];
  res.json(categories);
});

// 현재 주차 정보 API
app.get('/api/current-week', (req, res) => {
  res.json(getCurrentWeek());
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Upload Server running on port ${PORT}`);
});