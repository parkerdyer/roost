export interface User {
  id: number;
  name: string | null;
  email: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  author: User;
}

export interface AuthPayload {
  accessToken: string;
  user: User;
}
