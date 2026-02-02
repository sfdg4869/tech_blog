import { Post, PaginatedPostsResponse } from '../types';

// 모든 마크다운 파일을 동적으로 import (주차별 폴더 포함)
const markdownModules = import.meta.glob('../posts/**/*.md', { 
  query: '?raw',
  import: 'default',
  eager: true 
});

// MD 파일 목록을 가져오는 함수
export const getPostList = async (): Promise<Post[]> => {
  try {
    // 모든 환경에서 동적 로딩 사용
    return await loadMarkdownFiles();
  } catch (error) {
    console.error('포스트 목록을 가져오는 중 오류:', error);
    return [];
  }
};

// 특정 포스트를 가져오는 함수
export const getPostBySlug = async (slug: string): Promise<Post | null> => {
  try {
    // import.meta.glob으로 로드된 모든 마크다운 파일들에서 찾기
    for (const [path, content] of Object.entries(markdownModules)) {
      const filename = path.split('/').pop() || '';
      const fileSlug = filename.replace('.md', '');
      
      if (fileSlug === slug) {
        return parseMarkdownToPost(filename, content as string, path);
      }
    }
    
    return null;
  } catch (error) {
    console.error(`포스트 ${slug}를 가져오는 중 오류:`, error);
    return null;
  }
};

// 페이지네이션을 위한 함수
export const getPaginatedPosts = async (page: number = 1, postsPerPage: number = 5): Promise<PaginatedPostsResponse> => {
  try {
    // 모든 환경에서 동적 로딩 후 페이지네이션
    const allPosts = await loadMarkdownFiles();
    const totalPages = Math.ceil(allPosts.length / postsPerPage);
    const startIndex = (page - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    
    return {
      posts: allPosts.slice(startIndex, endIndex),
      pagination: {
        currentPage: page,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        totalPosts: allPosts.length
      }
    };
  } catch (error) {
    console.error('페이지네이션된 포스트를 가져오는 중 오류:', error);
    return {
      posts: [],
      pagination: {
        currentPage: 1,
        totalPages: 0,
        hasNextPage: false,
        hasPrevPage: false,
        totalPosts: 0
      }
    };
  }
};

// 모든 MD 파일들을 동적으로 로드하는 함수
export const loadMarkdownFiles = async (): Promise<Post[]> => {
  try {
    const posts: Post[] = [];
    
    // import.meta.glob으로 로드된 모든 마크다운 파일들을 처리
    for (const [path, content] of Object.entries(markdownModules)) {
      try {
        // 경로에서 파일명 추출 (예: '../posts/css-grid-layout.md' -> 'css-grid-layout.md')
        const filename = path.split('/').pop() || '';
        
        // 마크다운 내용을 Post 객체로 파싱 (파일 경로도 전달)
        const post = parseMarkdownToPost(filename, content as string, path);
        if (post) {
          posts.push(post);
        }
      } catch (error) {
        console.warn(`파일 ${path} 파싱 실패:`, error);
      }
    }
    
    // 날짜순으로 정렬 (오래된 순)
    return posts.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  } catch (error) {
    console.error('MD 파일들 로드 중 오류:', error);
    return [];
  }
};

// week별 이미지를 찾는 함수 (스마트 매칭)
const findWeekImage = (slug: string, filePath: string): string => {
  // 파일 경로에서 week 정보 추출 (예: '../posts/2025/week-37/filename.md')
  const pathParts = filePath.split('/');
  let weekFolder = '';
  let yearFolder = '';
  
  // 경로에서 year와 week 찾기
  for (let i = 0; i < pathParts.length; i++) {
    if (pathParts[i].match(/^\d{4}$/)) { // 4자리 숫자 (연도)
      yearFolder = pathParts[i];
      if (i + 1 < pathParts.length && pathParts[i + 1].startsWith('week-')) {
        weekFolder = pathParts[i + 1];
        break;
      }
    }
  }
  
  if (weekFolder && yearFolder) {
    // 다양한 확장자로 시도해서 실제로 존재하는 이미지 찾기
    const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'];
    const basePath = `/images/posts/${yearFolder}/${weekFolder}`;
    
    // 1. 정확한 slug 매칭 시도
    for (const ext of imageExtensions) {
      const exactPath = `${basePath}/${slug}.${ext}`;
      // 이미지 존재 여부를 확인하는 대신 가장 가능성 높은 .png 우선 반환
      if (ext === 'png') {
        return exactPath;
      }
    }
    
    // 2. 부분 매칭 시도 (키워드 기반)
    const slugKeywords = slug.split('-');
    const potentialMatches = [
      'kt-haking',     // kt 관련
      'log-based',     // log 관련  
      'nano-banana'    // nano 관련
    ];
    
    for (const match of potentialMatches) {
      const matchKeywords = match.split('-');
      
      // 공통 키워드가 있는지 확인
      const hasCommonKeyword = slugKeywords.some(keyword => 
        matchKeywords.some(matchKeyword => 
          keyword.toLowerCase().includes(matchKeyword.toLowerCase()) ||
          matchKeyword.toLowerCase().includes(keyword.toLowerCase())
        )
      );
      
      if (hasCommonKeyword) {
        return `${basePath}/${match}.png`;
      }
    }
    
    // 3. 특별 매칭 규칙 (정확한 매핑)
    const specialMatching: { [key: string]: string } = {
      'kt-hacking-incident': 'kt-haking',
      'log-based-testing': 'log-based', 
      'nano-banana': 'nano-banana'
    };
    
    if (specialMatching[slug]) {
      return `${basePath}/${specialMatching[slug]}.png`;
    }
    
    // 4. 기본값으로 해당 주차의 알려진 이미지 중 첫 번째 사용
    const weekDefaultImages: { [key: string]: string } = {
      'week-37': 'kt-haking',
      'week-38': 'default-hero',  // week-38에 이미지가 없으면 기본 이미지
      'week-39': 'default-hero'   // week-39에 이미지가 없으면 기본 이미지
    };
    
    const defaultImage = weekDefaultImages[weekFolder];
    if (defaultImage && defaultImage !== 'default-hero') {
      return `${basePath}/${defaultImage}.png`;
    }
  }
  
  return '/images/default-hero.svg';
};

// 마크다운 내용을 Post 객체로 파싱하는 함수
export const parseMarkdownToPost = (filename: string, content: string, filePath?: string): Post | null => {
  try {
    // gray-matter를 사용하여 frontmatter 파싱
    const { data, content: markdownContent } = parseMarkdown(content);
    
    // slug 생성 (파일명에서 확장자 제거)
    const slug = filename.replace('.md', '');
    
    // 이미지 경로 자동 매칭 (frontmatter에 image가 없으면 week 폴더에서 찾기)
    const autoImage = data.image || findWeekImage(slug, filePath || '');
    
    // Post 객체 생성
    const post: Post = {
      slug,
      title: data.title || '제목 없음',
      date: data.date || new Date().toISOString().split('T')[0],
      author: data.author || '작성자',
      category: data.category || 'Tech',
      tags: data.tags || [],
      excerpt: data.excerpt || '',
      image: autoImage,
      imageAlt: data.imageAlt || data.title || '이미지',
      content: markdownContent.trim()
    };
    
    return post;
  } catch (error) {
    console.error(`MD 파일 ${filename} 파싱 중 오류:`, error);
    return null;
  }
};

// 특정 MD 파일의 내용을 로드하고 파싱하는 함수 (프로덕션 환경용)
export const loadMarkdownContent = async (filename: string): Promise<Post | null> => {
  try {
    const response = await fetch(`/posts/${filename}`);
    if (!response.ok) {
      throw new Error(`MD 파일 ${filename}을 가져올 수 없습니다`);
    }
    
    const content = await response.text();
    return parseMarkdownToPost(filename, content);
  } catch (error) {
    console.error(`MD 파일 ${filename} 로드 중 오류:`, error);
    return null;
  }
};

// 간단한 frontmatter 파싱 함수 (gray-matter 대신 사용)
function parseMarkdown(content: string): { data: any; content: string } {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);
  
  if (!match) {
    return { data: {}, content };
  }
  
  const [, frontmatter, markdownContent] = match;
  
  // 간단한 YAML 파싱
  const data: any = {};
  const lines = frontmatter.split('\n');
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    if (trimmedLine && trimmedLine.includes(':')) {
      const [key, ...valueParts] = trimmedLine.split(':');
      let value = valueParts.join(':').trim();
      
      // 따옴표 제거
      if ((value.startsWith('"') && value.endsWith('"')) || 
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      
      // 배열 파싱 (tags 등)
      if (value.startsWith('[') && value.endsWith(']')) {
        try {
          value = JSON.parse(value);
        } catch {
          // JSON 파싱 실패 시 문자열 그대로 사용
        }
      }
      
      data[key.trim()] = value;
    }
  }
  
  return { data, content: markdownContent };
}
