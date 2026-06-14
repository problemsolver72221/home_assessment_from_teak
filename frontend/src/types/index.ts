export interface AuthorProfile {
  bio: string;
  avatar_url: string;
  website: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  author_profile?: AuthorProfile;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface AuthorSummary {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
}

export interface PostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  author: AuthorSummary;
  tags: Tag[];
  status: "draft" | "published";
  created_at: string;
  published_at: string | null;
}

export interface Post extends PostSummary {
  content: string;
  updated_at: string;
}

export interface AuthorPublic {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  bio: string;
  post_count: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  count: number;
}

export interface Tokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export function displayName(
  author: Pick<AuthorSummary, "username" | "first_name" | "last_name">
): string {
  const full = [author.first_name, author.last_name].filter(Boolean).join(" ");
  return full || author.username;
}
