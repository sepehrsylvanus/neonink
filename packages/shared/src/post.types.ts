import { PostStatus } from "./enums";
import type { AuthUserShape } from "./ui.types";

export interface AuthorSummary {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

export interface TagSummary {
  id: string;
  name: string;
  slug: string;
}

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverUrl?: string | null;
  status: PostStatus;
  readingTime: number;
  views: number;
  publishedAt?: string | null;
  createdAt: string;
  author: AuthorSummary;
  category?: CategorySummary | null;
  tags: TagSummary[];
}

export interface PostDetails extends PostSummary {
  content: string;
  updatedAt: string;
}

export interface CreatePostInput {
  title: string;
  excerpt?: string;
  content: string;
  coverUrl?: string | null;
  categoryId?: string | null;
  tagIds?: string[];
  status?: PostStatus;
}

export type UpdatePostInput = Partial<CreatePostInput>;

export interface CreateCommentInput {
  content: string;
  parentId?: string | null;
  guestName?: string;
}

export interface CommentNode {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id?: string;
    name: string;
    avatarUrl?: string | null;
  } | null;
  guestName?: string | null;
  replies: CommentNode[];
}

export interface DashboardStats {
  posts: number;
  published: number;
  drafts: number;
  views: number;
  comments: number;
  users: number;
  viewsLast14Days: { date: string; views: number }[];
  topPosts: { id: string; title: string; slug: string; views: number }[];
}

export interface MeProfile extends AuthUserShape {
  postsCount: number;
  commentsCount: number;
}
