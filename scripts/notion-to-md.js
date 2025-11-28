#!/usr/bin/env node

const { Client } = require('@notionhq/client');
const fs = require('fs');
const path = require('path');

// Notion 클라이언트 초기화
const notion = new Client({
  auth: process.env.NOTION_TOKEN,
});

// 현재 주차 계산
function getCurrentWeek() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil(((now - start) / 86400000 + start.getDay() + 1) / 7);
  return { year: now.getFullYear(), week: week };
}

// Notion 페이지를 MD로 변환
async function convertNotionToMarkdown(pageId) {
  try {
    // 페이지 메타데이터 가져오기
    const page = await notion.pages.retrieve({ page_id: pageId });
    
    // 페이지 블록 내용 가져오기
    const blocks = await notion.blocks.children.list({
      block_id: pageId,
    });

    // Frontmatter 생성
    const frontmatter = {
      title: page.properties.Title?.title[0]?.plain_text || '',
      date: new Date().toISOString().split('T')[0],
      author: page.properties.Author?.rich_text[0]?.plain_text || '',
      category: page.properties.Category?.select?.name || 'Tech',
      tags: page.properties.Tags?.multi_select?.map(tag => tag.name) || [],
      excerpt: page.properties.Excerpt?.rich_text[0]?.plain_text || '',
    };

    // 블록을 마크다운으로 변환
    let content = '';
    for (const block of blocks.results) {
      content += convertBlockToMarkdown(block);
    }

    // MD 파일 생성
    const { year, week } = getCurrentWeek();
    const folderPath = `src/posts/${year}/week-${week}`;
    const fileName = generateSlug(frontmatter.title);
    
    // 폴더 생성
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }

    // 파일 내용 구성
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
    
    console.log(`✅ Post created: ${filePath}`);
    return filePath;
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// 블록을 마크다운으로 변환하는 함수
function convertBlockToMarkdown(block) {
  switch (block.type) {
    case 'paragraph':
      return `${block.paragraph.rich_text.map(text => text.plain_text).join('')}\n\n`;
    case 'heading_1':
      return `# ${block.heading_1.rich_text.map(text => text.plain_text).join('')}\n\n`;
    case 'heading_2':
      return `## ${block.heading_2.rich_text.map(text => text.plain_text).join('')}\n\n`;
    case 'heading_3':
      return `### ${block.heading_3.rich_text.map(text => text.plain_text).join('')}\n\n`;
    case 'bulleted_list_item':
      return `- ${block.bulleted_list_item.rich_text.map(text => text.plain_text).join('')}\n`;
    case 'numbered_list_item':
      return `1. ${block.numbered_list_item.rich_text.map(text => text.plain_text).join('')}\n`;
    case 'code':
      return `\`\`\`${block.code.language || ''}\n${block.code.rich_text.map(text => text.plain_text).join('')}\n\`\`\`\n\n`;
    default:
      return '';
  }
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

// 사용법: node scripts/notion-to-md.js [notion-page-id]
if (require.main === module) {
  const pageId = process.argv[2];
  if (!pageId) {
    console.error('Usage: node notion-to-md.js [notion-page-id]');
    process.exit(1);
  }
  convertNotionToMarkdown(pageId);
}

module.exports = { convertNotionToMarkdown };