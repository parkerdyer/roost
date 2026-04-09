import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostInput } from './dto/create-post.input';
import { UpdatePostInput } from './dto/update-post.input';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  private slugify(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  findAllPublished() {
    return this.prisma.post.findMany({
      where: { published: true },
      include: { author: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: { author: true },
    });
    if (!post) throw new NotFoundException(`Post #${id} not found`);
    return post;
  }

  findByAuthor(authorId: number) {
    return this.prisma.post.findMany({
      where: { authorId },
      include: { author: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(input: CreatePostInput, authorId: number) {
    return this.prisma.post.create({
      data: {
        title: input.title,
        slug: this.slugify(input.title),
        content: input.content,
        authorId,
      },
      include: { author: true },
    });
  }

  async update(id: number, input: UpdatePostInput, userId: number) {
    const post = await this.findOne(id);
    if (post.authorId !== userId) throw new ForbiddenException();

    const data: any = { ...input };
    if (input.title) data.slug = this.slugify(input.title);

    return this.prisma.post.update({
      where: { id },
      data,
      include: { author: true },
    });
  }

  async publish(id: number, userId: number) {
    const post = await this.findOne(id);
    if (post.authorId !== userId) throw new ForbiddenException();

    return this.prisma.post.update({
      where: { id },
      data: { published: true },
      include: { author: true },
    });
  }

  async remove(id: number, userId: number) {
    const post = await this.findOne(id);
    if (post.authorId !== userId) throw new ForbiddenException();

    return this.prisma.post.delete({ where: { id } });
  }
}
