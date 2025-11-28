// 모든 환경에서 동적 마크다운 로딩을 사용합니다
import { Post, PaginatedPostsResponse } from '../types';
import { getPostList as getDynamicPosts, getPostBySlug as getDynamicPost, getPaginatedPosts as getDynamicPaginatedPosts } from '../utils/markdownParser';



// 포스트 목록을 가져오는 함수
export const getPostList = async (): Promise<Post[]> => {
  return await getDynamicPosts();
};

// 특정 포스트를 가져오는 함수
export const getPostBySlug = async (slug: string): Promise<Post | null> => {
  return await getDynamicPost(slug);
};

// 페이지네이션을 위한 함수
export const getPaginatedPosts = async (page: number = 1, postsPerPage: number = 5): Promise<PaginatedPostsResponse> => {
  return await getDynamicPaginatedPosts(page, postsPerPage);
};
