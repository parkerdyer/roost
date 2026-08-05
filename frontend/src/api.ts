import type { AuthPayload, Post } from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/graphql';

export class ApiError extends Error {}

async function request<T>(
  query: string,
  variables?: Record<string, unknown>,
  token?: string | null,
): Promise<T> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });

  const json = await res.json();
  if (json.errors?.length) {
    throw new ApiError(json.errors[0].message ?? 'Something went wrong');
  }
  return json.data as T;
}

const POST_FIELDS = `
  id
  title
  slug
  content
  published
  createdAt
  updatedAt
  author { id name email }
`;

export function signup(email: string, password: string, name: string): Promise<AuthPayload> {
  return request<{ signup: AuthPayload }>(
    `mutation Signup($input: SignupInput!) {
      signup(input: $input) { accessToken user { id name email } }
    }`,
    { input: { email, password, name: name || undefined } },
  ).then((d) => d.signup);
}

export function login(email: string, password: string): Promise<AuthPayload> {
  return request<{ login: AuthPayload }>(
    `mutation Login($input: LoginInput!) {
      login(input: $input) { accessToken user { id name email } }
    }`,
    { input: { email, password } },
  ).then((d) => d.login);
}

export function fetchPublishedPosts(): Promise<Post[]> {
  return request<{ posts: Post[] }>(`query { posts { ${POST_FIELDS} } }`).then((d) => d.posts);
}

export function fetchPost(id: number): Promise<Post> {
  return request<{ post: Post }>(
    `query Post($id: Int!) { post(id: $id) { ${POST_FIELDS} } }`,
    { id },
  ).then((d) => d.post);
}

export function fetchMyPosts(token: string): Promise<Post[]> {
  return request<{ myPosts: Post[] }>(
    `query { myPosts { ${POST_FIELDS} } }`,
    undefined,
    token,
  ).then((d) => d.myPosts);
}

export function createPost(title: string, content: string, token: string): Promise<Post> {
  return request<{ createPost: Post }>(
    `mutation CreatePost($input: CreatePostInput!) {
      createPost(input: $input) { ${POST_FIELDS} }
    }`,
    { input: { title, content } },
    token,
  ).then((d) => d.createPost);
}

export function updatePost(
  id: number,
  input: { title?: string; content?: string },
  token: string,
): Promise<Post> {
  return request<{ updatePost: Post }>(
    `mutation UpdatePost($id: Int!, $input: UpdatePostInput!) {
      updatePost(id: $id, input: $input) { ${POST_FIELDS} }
    }`,
    { id, input },
    token,
  ).then((d) => d.updatePost);
}

export function publishPost(id: number, token: string): Promise<Post> {
  return request<{ publishPost: Post }>(
    `mutation PublishPost($id: Int!) { publishPost(id: $id) { ${POST_FIELDS} } }`,
    { id },
    token,
  ).then((d) => d.publishPost);
}

export function deletePost(id: number, token: string): Promise<void> {
  return request<{ deletePost: Post }>(
    `mutation DeletePost($id: Int!) { deletePost(id: $id) { id } }`,
    { id },
    token,
  ).then(() => undefined);
}

