# Roost

A blog API built with NestJS, GraphQL (Apollo), Prisma, and SQLite.

## Tech Stack

- **NestJS** — server framework
- **GraphQL** — code-first schema with Apollo Server
- **Prisma** — ORM
- **SQLite** — database (via libSQL adapter)
- **JWT** — authentication

## Getting Started

### Prerequisites

- Node.js >= 18

### Install

```bash
npm install
```

### Set up the database

```bash
npx prisma generate
npx prisma migrate dev
```

### Seed sample data

```bash
npx prisma db seed
```

This creates two users (Alice and Bob, both with password `password123`), three posts, and two comments.

### Run

```bash
# development (watch mode)
npm run start:dev

# production
npm run build
npm run start:prod
```

Open http://localhost:3000/graphql to access Apollo Sandbox.

## API Overview

### Queries

| Query | Auth | Description |
|-------|------|-------------|
| `posts` | No | List all published posts |
| `post(id)` | No | Get a single post by ID |
| `myPosts` | Yes | List the current user's posts |
| `users` | No | List all users |
| `user(id)` | No | Get a single user by ID |
| `comments(postId)` | No | List comments for a post |

### Mutations

| Mutation | Auth | Description |
|----------|------|-------------|
| `signup(input)` | No | Create account, returns JWT |
| `login(input)` | No | Log in, returns JWT |
| `createPost(input)` | Yes | Create a new post (draft) |
| `updatePost(id, input)` | Yes | Update your own post |
| `publishPost(id)` | Yes | Publish your own post |
| `deletePost(id)` | Yes | Delete your own post |
| `createComment(body, postId)` | Yes | Add a comment to a post |
| `deleteComment(id)` | Yes | Delete your own comment |

### Authentication

Protected mutations require a JWT in the `Authorization` header:

```
Authorization: Bearer <token>
```

Get a token via the `signup` or `login` mutation.

## Example Queries

**Fetch published posts:**
```graphql
{
  posts {
    id
    title
    slug
    author { name }
  }
}
```

**Log in:**
```graphql
mutation {
  login(input: { email: "alice@roost.dev", password: "password123" }) {
    accessToken
    user { name }
  }
}
```

**Create a post (with JWT):**
```graphql
mutation {
  createPost(input: { title: "My First Post", content: "Hello world!" }) {
    id
    title
    slug
  }
}
```

## Project Structure

```
src/
  auth/         — JWT authentication (signup, login, guards)
  users/        — User queries and service
  posts/        — Post CRUD with slug generation
  comments/     — Comment queries and mutations
  prisma/       — PrismaService (global)
prisma/
  schema.prisma — Data models (User, Post, Comment)
  seed.ts       — Sample data
```

## License

MIT
