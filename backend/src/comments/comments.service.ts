import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  findByPost(postId: number) {
    return this.prisma.comment.findMany({
      where: { postId },
      include: { author: true, post: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(body: string, postId: number, authorId: number) {
    return this.prisma.comment.create({
      data: { body, postId, authorId },
      include: { author: true, post: true },
    });
  }

  async remove(id: number, userId: number) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });
    if (!comment) throw new NotFoundException(`Comment #${id} not found`);
    if (comment.authorId !== userId) throw new ForbiddenException();

    return this.prisma.comment.delete({ where: { id } });
  }
}
