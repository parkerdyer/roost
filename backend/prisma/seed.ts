import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import * as bcrypt from 'bcrypt';
import * as path from 'path';

const dbPath = path.join(__dirname, '..', 'dev.db');
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash('password123', 10);

  const alice = await prisma.user.upsert({
    where: { email: 'alice@roost.dev' },
    update: {},
    create: {
      email: 'alice@roost.dev',
      name: 'Alice',
      password,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@roost.dev' },
    update: {},
    create: {
      email: 'bob@roost.dev',
      name: 'Bob',
      password,
    },
  });

  const post1 = await prisma.post.upsert({
    where: { slug: 'getting-started-with-nestjs' },
    update: {},
    create: {
      title: 'Getting Started with NestJS',
      slug: 'getting-started-with-nestjs',
      content:
        'NestJS is a progressive Node.js framework for building efficient and scalable server-side applications.',
      published: true,
      authorId: alice.id,
    },
  });

  const post2 = await prisma.post.upsert({
    where: { slug: 'prisma-with-sqlite' },
    update: {},
    create: {
      title: 'Prisma with SQLite',
      slug: 'prisma-with-sqlite',
      content:
        'Prisma makes working with databases a breeze. SQLite is perfect for development and small projects.',
      published: true,
      authorId: alice.id,
    },
  });

  await prisma.post.upsert({
    where: { slug: 'draft-post' },
    update: {},
    create: {
      title: 'Draft Post',
      slug: 'draft-post',
      content: 'This is a draft that has not been published yet.',
      published: false,
      authorId: bob.id,
    },
  });

  await prisma.comment.create({
    data: {
      body: 'Great introduction! Very helpful.',
      postId: post1.id,
      authorId: bob.id,
    },
  });

  await prisma.comment.create({
    data: {
      body: 'I love using Prisma with SQLite for prototyping!',
      postId: post2.id,
      authorId: bob.id,
    },
  });

  console.log('Seed data created successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
