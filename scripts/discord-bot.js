const { Client, GatewayIntentBits } = require('discord.js');
const fs = require('fs');
const path = require('path');

const client = new Client({ 
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] 
});

// 현재 주차 계산
function getCurrentWeek() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil(((now - start) / 86400000 + start.getDay() + 1) / 7);
  return { year: now.getFullYear(), week: week };
}

// Discord 메시지를 MD 파일로 변환
function createPostFromMessage(message, metadata) {
  const { year, week } = getCurrentWeek();
  const folderPath = `src/posts/${year}/week-${week}`;
  
  // 폴더 생성
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }

  // Frontmatter 생성
  const frontmatter = {
    title: metadata.title,
    date: new Date().toISOString().split('T')[0],
    author: metadata.author,
    category: metadata.category || 'Tech',
    tags: metadata.tags || [],
    excerpt: metadata.excerpt || '',
  };

  // 파일 내용 구성
  const content = message.content.replace(/```md\n([\s\S]*?)\n```/g, '$1');
  const fileName = generateSlug(frontmatter.title);
  
  const fileContent = `---
title: "${frontmatter.title}"
date: "${frontmatter.date}"
author: "${frontmatter.author}"
category: "${frontmatter.category}"
tags: [${frontmatter.tags.map(tag => `"${tag}"`).join(', ')}]
excerpt: "${frontmatter.excerpt}"
---

${content}`;

  // 파일 저장
  const filePath = path.join(folderPath, `${fileName}.md`);
  fs.writeFileSync(filePath, fileContent);
  
  return filePath;
}

// 제목을 slug로 변환
function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  
  // !create-post 명령어 처리
  if (message.content.startsWith('!create-post')) {
    try {
      // 메시지에서 메타데이터 파싱
      const lines = message.content.split('\n');
      const metadata = {};
      
      for (const line of lines) {
        if (line.startsWith('제목:')) metadata.title = line.replace('제목:', '').trim();
        if (line.startsWith('작성자:')) metadata.author = line.replace('작성자:', '').trim();
        if (line.startsWith('카테고리:')) metadata.category = line.replace('카테고리:', '').trim();
        if (line.startsWith('태그:')) metadata.tags = line.replace('태그:', '').trim().split(',').map(t => t.trim());
        if (line.startsWith('요약:')) metadata.excerpt = line.replace('요약:', '').trim();
      }
      
      // MD 파일 생성
      const filePath = createPostFromMessage(message, metadata);
      
      await message.reply(`✅ 포스트가 생성되었습니다: \`${filePath}\``);
      
    } catch (error) {
      await message.reply(`❌ 오류가 발생했습니다: ${error.message}`);
    }
  }
});

client.login(process.env.DISCORD_TOKEN);