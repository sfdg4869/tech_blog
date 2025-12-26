import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { Card, Typography, Spin, Empty, Input, Select, Space, Button } from 'antd';
import { CalendarOutlined, SearchOutlined, FilterOutlined } from '@ant-design/icons';
import { getPaginatedPosts } from '../data/posts';
import Pagination from './Pagination';
import { Post, PaginationInfo } from '../types';

const { Title, Paragraph, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

// 작성자에 따른 프로필 이미지 선택 함수
const getProfileImage = (author: string) => {
  // 작성자 이름 기준으로 프로필 이미지 매칭
  if (author.includes('정경수')) {
    return '/images/profiles/정경수.png';
  } else if (author.includes('김한나')) {
    return '/images/profiles/김한나.png';
  } else if (author.includes('강창수')) {
    return '/images/profiles/강창수.png';
  } else if (author.includes('김지은')) {
    return '/images/profiles/김지은.png';
  } else if (author.includes('김연지')) {
    return '/images/profiles/김연지.png';
  } else if (author.includes('최현일')) {
    return '/images/profiles/최현일.png';
  }
  // 기본 프로필 이미지 대신 첫 번째 작성자 이미지 사용
  return '/exemlogo.png';
};

// 카테고리에 따른 CSS 클래스 선택 함수
const getCategoryClass = (category: string) => {
  const categoryMap: { [key: string]: string } = {
    'Tech': 'category-tech',
    'Culture': 'category-culture',
    'IT News': 'category-it-news',
    'MaxGauge': 'category-maxgauge',
    'InterMax': 'category-intermax',
    'ExemOne': 'category-exemone',
    'etc': 'category-etc'
  };
  
  return categoryMap[category] || 'category-etc';
};

const PostList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
    totalPosts: 0
  });
  
  // URL에서 현재 페이지 가져오기
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('');
  
  // URL에서 태그 파라미터 가져오기
  const urlTag = searchParams.get('tag') || '';

  const loadAllPosts = async (): Promise<void> => {
    setLoading(true);
    try {
      const data = await getPaginatedPosts(1, 1000); // 모든 포스트 로드
      setAllPosts(data.posts);
    } catch (error) {
      console.error('포스트를 불러오는 중 오류:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndPaginatePosts = useCallback((): void => {
    console.log('=== FILTERING START ===');
    console.log('Current filters:', { searchTerm, selectedCategory, selectedTag });
    console.log('Total posts available:', allPosts.length);
    
    if (allPosts.length === 0) {
      console.log('No posts available, skipping filter');
      return;
    }
    
    let filteredPosts = [...allPosts]; // 복사본 생성
    console.log('Starting with', filteredPosts.length, 'posts');

    // 검색 필터링 (태그 필터가 없을 때만 적용) - 제목으로만 검색
    if (searchTerm && !selectedTag) {
      console.log('Applying search filter for:', searchTerm);
      const beforeCount = filteredPosts.length;
      filteredPosts = filteredPosts.filter(post =>
        post.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      console.log(`Search filter: ${beforeCount} → ${filteredPosts.length} posts`);
    } else if (searchTerm && selectedTag) {
      console.log('Search filter skipped because tag filter is active');
    }

    // 카테고리 필터링
    if (selectedCategory !== 'all') {
      console.log('Applying category filter for:', selectedCategory);
      const beforeCount = filteredPosts.length;
      
      filteredPosts = filteredPosts.filter(post => {
        const matches = post.category === selectedCategory;
        if (matches) {
          console.log('✓ Found post with category:', post.title, 'category:', post.category);
        }
        return matches;
      });
      
      console.log(`Category filter: ${beforeCount} → ${filteredPosts.length} posts`);
    } else {
      console.log('No category filter applied (selectedCategory is "all")');
    }

    // 태그 필터링
    if (selectedTag) {
      console.log('=== TAG FILTERING DETAILED ===');
      console.log('Selected tag:', selectedTag);
      console.log('Selected tag type:', typeof selectedTag);
      console.log('Selected tag length:', selectedTag.length);
      
      const beforeCount = filteredPosts.length;
      console.log('Posts before tag filtering:', beforeCount);
      
      // 각 포스트의 태그들을 자세히 확인
      filteredPosts.forEach((post, index) => {
        console.log(`Post ${index + 1}: "${post.title}"`);
        console.log('  Tags:', post.tags);
        console.log('  Tag types:', post.tags.map(tag => typeof tag));
        console.log('  Tag lengths:', post.tags.map(tag => tag.length));
        
        const matchingTags = post.tags.filter(tag => {
          const match = tag.toLowerCase().trim() === selectedTag.toLowerCase().trim();
          console.log(`    "${tag}" === "${selectedTag}" ? ${match}`);
          return match;
        });
        console.log('  Matching tags:', matchingTags);
      });
      
      filteredPosts = filteredPosts.filter(post => {
        const hasExactTag = post.tags.some(tag => 
          tag.toLowerCase().trim() === selectedTag.toLowerCase().trim()
        );
        if (hasExactTag) {
          console.log('✓ Found post with exact tag match:', post.title, 'tags:', post.tags);
        }
        return hasExactTag;
      });
      
      console.log(`Tag filter result: ${beforeCount} → ${filteredPosts.length} posts`);
      console.log('=== TAG FILTERING END ===');
    } else {
      console.log('No tag filter applied (selectedTag is empty)');
    }

    // 페이지네이션
    const postsPerPage = 6;
    const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
    const startIndex = (currentPage - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    const paginatedPosts = filteredPosts.slice(startIndex, endIndex);

    console.log('Final result:', paginatedPosts.length, 'posts displayed');
    console.log('Pagination:', { currentPage, totalPages, startIndex, endIndex });
    console.log('=== FILTERING END ===');

    setPosts(paginatedPosts);
    setPagination({
      currentPage,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1,
      totalPosts: filteredPosts.length
    });
  }, [allPosts, searchTerm, selectedCategory, selectedTag, currentPage]);

  useEffect(() => {
    loadAllPosts();
  }, []);

  // URL에서 태그 파라미터가 있으면 자동으로 필터링
  useEffect(() => {
    if (urlTag) {
      setSelectedTag(urlTag);
      setSearchTerm('');
      setSelectedCategory('all');
    }
  }, [urlTag]);

  useEffect(() => {
    console.log('=== useEffect triggered ===');
    console.log('Dependencies changed:', { allPosts: allPosts.length, searchTerm, selectedCategory, selectedTag, currentPage });
    filterAndPaginatePosts();
  }, [filterAndPaginatePosts]);

  const handlePageChange = (page: number): void => {
    setSearchParams(prev => ({
      ...Object.fromEntries(prev),
      page: page.toString()
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (value: string): void => {
    setSearchTerm(value);
    setSearchParams(prev => ({
      ...Object.fromEntries(prev),
      page: '1'
    }));
    
    // 즉시 맨 위로 이동 (애니메이션 없음)
    window.scrollTo(0, 0);
  };

  const handleCategoryChange = (value: string): void => {
    console.log('=== CATEGORY CHANGE START ===');
    console.log('Selected category:', value);
    console.log('Previous category:', selectedCategory);
    
    // 상태 업데이트
    setSearchTerm('');
    setSelectedCategory(value);
    setSelectedTag('');
    
    // 페이지를 1로 리셋
    setSearchParams({ page: '1' });
    
    // 즉시 맨 위로 이동 (애니메이션 없음)
    window.scrollTo(0, 0);
    
    console.log('All states reset, category set to:', value, 'page reset to 1');
    console.log('=== CATEGORY CHANGE END ===');
  };

  const handleTagClick = (tag: string): void => {
    console.log('=== TAG CLICK START ===');
    console.log('Clicked tag:', tag);
    console.log('Current state before:', { searchTerm, selectedCategory, selectedTag });
    
    // 모든 필터를 초기화하고 선택된 태그만 설정
    setSearchTerm('');
    setSelectedCategory('all');
    setSelectedTag(tag);
    
    // 페이지를 1로 리셋
    setSearchParams({ page: '1' });
    
    // 즉시 맨 위로 이동 (애니메이션 없음)
    window.scrollTo(0, 0);
    
    console.log('All states reset, tag set to:', tag, 'page reset to 1');
    console.log('=== TAG CLICK END ===');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Spin size="large" />
          <Text className="mt-6 text-gray-600 text-lg block">포스트를 불러오는 중...</Text>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* 헤더 섹션 */}
        <div className="text-center mb-16">
          <Title
            level={1}
            className="!mb-6 !text-gray-900 !font-light !leading-tight !tracking-[-0.01em] !text-[40px] sm:!text-[56px] md:!text-[64px]"
          >
            <span className="!font-semibold">EXEM</span>
            <span className="ml-2 !font-light text-gray-800">
              Tech{' '}
              <span className="text-[1.1em] sm:text-[1.15em]">
                <span className="inline-block origin-center animate-b-to-q text-red-500 font-semibold mr-4">
                  b
                </span>
                <span className="tracking-[0.12em] font-semibold">
                  <span className="text-blue-500 mx-[0.01em]">l</span>
                  <span className="text-yellow-400 mx-[0.01em]">o</span>
                  <span className="text-gray-500 mx-[0.01em]">g</span>
                </span>
              </span>
            </span>
          </Title>
          <Paragraph className="text-base text-gray-600 !mb-0 max-w-4xl mx-auto">
            <span className="whitespace-nowrap">
              제품기술연구그룹에서는 QA기술 트렌드, 자동화 도구, 사례 연구, 업계 동향 등을 log를 남기듯 꾸준히 기록하고 공유해 왔습니다.
            </span>
            <br />
            이러한 지식 축적 문화를 기반으로 qa-log와 blog를 결합한 새로운 지식 저장소 qlog가 탄생했습니다.
          </Paragraph>
        </div>

        {/* 검색 및 필터 섹션 */}
        <div className="mb-8">
          <Space direction="vertical" size="middle" className="w-full">
            <div className="flex flex-col sm:flex-row gap-4">
              <Search
                placeholder="포스트 검색..."
                allowClear
                enterButton={<SearchOutlined />}
                size="large"
                onSearch={handleSearch}
                className="flex-1"
              />
              <Select
                placeholder="카테고리 선택"
                value={selectedCategory}
                onChange={handleCategoryChange}
                size="large"
                className="w-full sm:w-48"
                suffixIcon={<FilterOutlined />}
              >
                <Option value="all">전체</Option>
                <Option value="Tech">TECH</Option>
                <Option value="Culture">CULTURE</Option>
                <Option value="IT News">IT NEWS</Option>
                <Option value="MaxGauge">MAXGAUGE</Option>
                <Option value="InterMax">INTERMAX</Option>
                <Option value="ExemOne">EXEMONE</Option>
                <Option value="etc">ETC</Option>
              </Select>
            </div>
            {(searchTerm || selectedCategory !== 'all' || selectedTag) && (
              <div className="text-center">
                <Text type="secondary">
                  {searchTerm && `"${searchTerm}" 검색 결과`}
                  {searchTerm && (selectedCategory !== 'all' || selectedTag) && ' • '}
                  {selectedCategory !== 'all' && `${selectedCategory} 카테고리`}
                  {selectedCategory !== 'all' && selectedTag && ' • '}
                  {selectedTag && `#${selectedTag} 태그`}
                  {' • '}총 {pagination.totalPosts}개 포스트
                </Text>
                {(searchTerm || selectedCategory !== 'all' || selectedTag) && (
                  <div className="mt-4">
                    <span 
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedCategory('all');
                        setSelectedTag('');
                        setSearchParams({ page: '1' });
                        // 즉시 맨 위로 이동 (애니메이션 없음)
                        window.scrollTo(0, 0);
                      }}
                      className="text-black hover:text-gray-600 cursor-pointer text-sm underline"
                    >
                      필터 초기화
                    </span>
                  </div>
                )}
              </div>
            )}
          </Space>
        </div>

        {/* 포스트 리스트 (LINE 스타일) */}
        <div className="space-y-12 mb-12">
          {posts.map((post, index) => (
            <div key={post.slug} className="group hover:bg-gray-50 transition-colors duration-200 rounded-lg p-6 -m-6">
              <article className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="flex gap-6">
                  {/* 포스트 이미지 */}
                  <div className="flex-shrink-0 w-64 h-48">
                    <Link to={`/post/${post.slug}`} style={{ textDecoration: 'none' }}>
                    <img 
                      src={post.image || '/images/default-hero.svg'} 
                      alt={post.imageAlt || post.title}
                        className="w-full h-full object-cover rounded-lg cursor-pointer"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/images/default-hero.svg';
                      }}
                      loading="lazy"
                    />
                    </Link>
                  </div>

                  {/* 콘텐츠 */}
                  <div className="flex-1 min-w-0 flex flex-col">
                    {/* 제목 */}
                    <Link to={`/post/${post.slug}`} style={{ textDecoration: 'none' }}>
                      <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors leading-tight title-two-lines cursor-pointer">
                        {post.title}
                      </h2>
                    </Link>

                    {/* 작성자 정보 */}
                    <div className="flex items-center gap-3 mb-4">
                      <img 
                        src={getProfileImage(post.author)} 
                        alt={`${post.author} 프로필`}
                        className="w-10 h-10 rounded-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/images/profiles/정경수.png';
                        }}
                      />
                      <div className="flex items-center gap-4 text-base">
                        <span className="text-gray-800">{post.author}</span>
                        <span className="text-gray-300 text-lg">•</span>
                        <span className="text-gray-600">
                          {format(new Date(post.date), 'yyyy-MM-dd')}
                        </span>
                      </div>
                    </div>

                    {/* 작성자 설명 */}
                    <div className="mb-3">
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {post.author === '정경수' && 'EXEM QA Engineer, 테스트 자동화 및 품질 관리 전문가'}
                        {post.author === '김한나' && 'EXEM Software Engineer, 개발 프로세스 개선 및 기술 연구 담당'}
                        {post.author === '강창수' && 'EXEM Technical Lead, 시스템 아키텍처 및 기술 전략 수립'}
                      </p>
                  </div>

                    {/* 포스트 요약 */}
                    <Link to={`/post/${post.slug}`} style={{ textDecoration: 'none' }}>
                      <div className="mb-3 flex-1 cursor-pointer">
                        <p className="text-gray-700 leading-relaxed text-sm line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>
                    </Link>

                    {/* 태그 - 맨 밑 고정 */}
                    <div className="flex items-center gap-3 mt-auto">
                      {/* 카테고리 - 둥근 배지 */}
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border-2 ${
                        post.category === 'Tech' 
                          ? 'bg-blue-50 text-blue-700 border-blue-200' 
                          : post.category === 'Culture'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : post.category === 'IT News'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : post.category === 'MaxGauge'
                          ? 'bg-orange-50 text-orange-700 border-orange-200'
                          : post.category === 'InterMax'
                          ? 'bg-pink-50 text-pink-700 border-pink-200'
                          : post.category === 'ExemOne'
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}>
                        {post.category || 'Tech'}
                      </span>
                      
                      {/* 구분선 */}
                      <div className="w-px h-4 bg-gray-300"></div>
                      
                      {/* 태그들 - 사각형 배지 */}
                      <div className="flex items-center gap-2">
                        {post.tags.slice(0, 5).map((tag, tagIndex) => (
                          <span 
                            key={tagIndex} 
                            className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded border border-gray-200 hover:bg-gray-200 transition-colors cursor-pointer"
                            onClick={() => {
                              console.log('Tag clicked:', tag); // 디버깅용
                              handleTagClick(tag);
                            }}
                          >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              </article>
            </div>
          ))}
        </div>

        {/* 포스트가 없을 때 */}
        {posts.length === 0 && !loading && (
          <div className="flex justify-center py-20">
            <Empty 
              description={
                searchTerm || selectedCategory !== 'all' 
                  ? "검색 결과가 없습니다" 
                  : "아직 포스트가 없습니다"
              }
              className="text-gray-500"
            />
          </div>
        )}

        {/* 페이지네이션 */}
        <Pagination
          pagination={pagination}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="max-w-6xl mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* 회사 정보 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">EXEM 제품기술연구그룹</h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                기술과 혁신을 통해 더 나은 세상을 만들어가는 우리의 여정을 기록합니다.
              </p>
            </div>

            {/* 연락처 정보 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">연락처</h3>
              <div className="text-gray-300 text-sm space-y-2">
                <div>서울시 강서구 마곡중앙로 40 (마곡동)</div>
                <div>대표전화: 02-6203-6300</div>
                <div>팩스: 02-6203-6301</div>
                <div>이메일: contact@company.com</div>
              </div>
            </div>

            {/* 회사 링크들 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">유용한 링크</h3>
              <div className="space-y-3">
                <a href="https://ex-em.com/ko" target="_blank" rel="noopener noreferrer" 
                   className="block text-gray-300 hover:text-white text-sm transition-colors">
                  EXEM 공식 홈페이지
                </a>
                <a href="https://www.youtube.com/@exem_official" target="_blank" rel="noopener noreferrer" 
                   className="block text-gray-300 hover:text-white text-sm transition-colors">
                  Youtube
                </a>
                <a href="https://www.instagram.com/exem_kr/" target="_blank" rel="noopener noreferrer" 
                   className="block text-gray-300 hover:text-white text-sm transition-colors">
                  Instagram
                </a>
                <a href="https://ex-em.career.greetinghr.com/ko/intro" target="_blank" rel="noopener noreferrer" 
                   className="block text-gray-300 hover:text-white text-sm transition-colors">
                  채용 정보
                </a>
                <a href="https://ex-em.com/web/nm/uploads/sub/EXEM_Brochure.pdf" target="_blank" rel="noopener noreferrer" 
                   className="block text-gray-300 hover:text-white text-sm transition-colors">
                  제품 소개(Brochure)
                </a>
              </div>
            </div>
          </div>

          {/* 하단 구분선 및 저작권 */}
          <div className="border-t border-gray-700 mt-8 pt-6">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-gray-400 text-sm">
                © EXEM Corp. All Rights Reserved.
              </p>
              <div className="flex space-x-6 mt-4 md:mt-0">

              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PostList;