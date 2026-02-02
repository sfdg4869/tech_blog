import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Typography, Spin, Button, Result } from 'antd';
import { CalendarOutlined, ArrowLeftOutlined, TagOutlined } from '@ant-design/icons';
import { getPostBySlug } from '../data/posts';
import { PostDetailProps, Post } from '../types';
import 'highlight.js/styles/github.css';

const { Text } = Typography;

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
  return '/exemlogo.png';
};

const PostDetail: React.FC<PostDetailProps> = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPost();
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  // 페이지 로드 시 스크롤을 맨 위로 이동
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const loadPost = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const postData = await getPostBySlug(slug!);
      if (postData) {
        setPost(postData);
      } else {
        setError('포스트를 찾을 수 없습니다.');
      }
    } catch (err) {
      setError('포스트를 불러오는 중 오류가 발생했습니다.');
      console.error('포스트 로딩 오류:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Spin size="large" />
          <Text className="mt-4 text-gray-600 text-base block">포스트를 불러오는 중...</Text>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Result
          status="error"
          title="오류가 발생했습니다"
          subTitle={error}
          extra={
            <Button type="primary" icon={<ArrowLeftOutlined />}>
              <Link to="/">홈으로 돌아가기</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Result
          status="404"
          title="포스트를 찾을 수 없습니다"
          subTitle="요청하신 포스트가 존재하지 않습니다."
          extra={
            <Button type="primary" icon={<ArrowLeftOutlined />}>
              <Link to="/">홈으로 돌아가기</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* 헤로 섹션 */}
      <div className="relative bg-white">
        <div className="max-w-6xl mx-auto px-8 py-8">
          {/* 뒤로가기 버튼 */}
          <div className="mb-6">
            <Button 
              type="text" 
              icon={<ArrowLeftOutlined />}
              className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
              size="large"
              onClick={() => navigate(-1)}
            >
              뒤로가기
            </Button>
          </div>

          {/* 제목 */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-6 pb-4 border-b-2 border-gray-200">
              {post.title}
            </h1>
            
            {/* 작성자 정보 */}
            <div className="max-w-2xl mb-8">
              <div className="flex items-center gap-4">
                <img
                  src={getProfileImage(post.author)}
                  alt={`${post.author} 프로필`}
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/images/profiles/정경수.png';
                  }}
                />
                <div>
                  <div className="text-lg text-gray-900">{post.author}</div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      post.category === 'Tech' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {post.category || 'Tech'}
                    </span>
                    <span className="flex items-center">
                      <CalendarOutlined className="mr-1" />
                      {format(new Date(post.date), 'yyyy년 M월 d일', { locale: ko })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="max-w-6xl h-px bg-gray-300 mb-1"></div>
          </div>

        </div>
      </div>

      {/* 콘텐츠 섹션 */}
      <div className="max-w-6xl mx-auto px-8 pt-2 pb-12">
        <div className="prose prose-base max-w-none text-justify leading-relaxed prose-p:mt-0 prose-p:mb-4">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw, rehypeHighlight]}
              components={{
                img: ({ src = '', alt = '' }: any) => {
                  const isGif = typeof src === 'string' && src.toLowerCase().endsWith('.gif');
                  const className = isGif
                    ? 'mx-auto my-4 block'
                    : 'mx-auto my-4 block max-w-full h-auto';
                  const style = isGif
                    ? { width: '680px', maxWidth: '100%' }
                    : { maxWidth: '100%', height: 'auto' };
                  return (
                    // eslint-disable-next-line jsx-a11y/alt-text
                    <img src={src} alt={alt} className={className} style={style as React.CSSProperties} />
                  );
                },
                code({ className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className || '');
                  const isInline = !match;
                  return !isInline && match ? (
                    <pre className="bg-gray-50 p-6 rounded-lg overflow-x-auto my-6 border border-gray-200">
                      <code className={className} {...props}>
                        {children}
                      </code>
                    </pre>
                  ) : (
                    <code className="bg-gray-100 px-3 py-1 rounded text-sm font-mono text-gray-800" {...props}>
                      {children}
                    </code>
                  );
                },
                h1: ({ children }) => (
                  <h1 className="text-2xl font-bold text-gray-900">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-xl font-semibold text-gray-900 mt-6 mb-3 pb-1 border-b border-gray-100">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-lg font-semibold text-gray-900 mt-5 mb-2">
                    {children}
                  </h3>
                ),
                h4: ({ children }) => (
                  <h4 className="text-base font-semibold text-gray-900 mt-4 mb-2">
                    {children}
                  </h4>
                ),
                p: ({ children }) => (
                  <p className="text-gray-700 leading-relaxed mb-4 text-base">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc list-inside text-gray-700 mb-4 space-y-1 text-base">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal list-inside text-gray-700 mb-4 space-y-1 text-base">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="leading-relaxed">
                    {children}
                  </li>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-600 my-6 text-base bg-blue-50 py-3 rounded-r-lg">
                    {children}
                  </blockquote>
                ),
                a: ({ children, href }) => (
                  <a 
                    href={href} 
                    className="text-blue-600 hover:text-blue-700 underline font-medium"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {children}
                  </a>
                ),
                table: ({ children }) => (
                  <div className="overflow-x-auto my-8 border border-gray-200 rounded-lg">
                    <table className="min-w-full">
                      {children}
                    </table>
                  </div>
                ),
                th: ({ children }) => (
                  <th className="bg-gray-50 border-b border-gray-200 px-6 py-4 text-left font-semibold text-gray-900">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="border-b border-gray-100 px-6 py-4 text-gray-700">
                    {children}
                  </td>
                ),
                strong: ({ children }) => (
                  <strong className="font-semibold text-gray-900">
                    {children}
                  </strong>
                ),
                em: ({ children }) => (
                  <em className="italic text-gray-600">
                    {children}
                  </em>
                ),
              }}
            >
              {post.content}
            </ReactMarkdown>
        </div>
        
        {/* 태그 */}
        {post.tags && post.tags.length > 0 && (
          <div className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <TagOutlined className="text-gray-400" />
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag, index) => (
                  <span 
                    key={index} 
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-full transition-colors cursor-pointer"
                    onClick={() => {
                      // PostList로 이동하면서 해당 태그로 필터링
                      navigate(`/?tag=${encodeURIComponent(tag)}`);
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="max-w-6xl mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* 회사 정보 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">EXEM 제.기.연 기술블로그</h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                기술과 혁신을 통해 더 나은 세상을 만들어가는 우리의 여정을 기록합니다.
              </p>
            </div>

            {/* 연락처 정보 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">연락처</h3>
              <div className="text-gray-300 text-sm space-y-2">
                <div>서울시 강남구 마곡중앙로 40 (마곡동)</div>
                <div>대표전화: 02-6203-6300</div>
                <div>팩스: 02-2093-2839</div>
                <div>이메일: contact@company.com</div>
              </div>
            </div>

            {/* 회사 링크들 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">더 보기</h3>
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
                <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">
                  개인정보처리방침
                </a>
                <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">
                  이용약관
                </a>
                <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">
                  사이트맵
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PostDetail;
