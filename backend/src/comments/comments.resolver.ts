import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Comment } from './models/comment.model';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Resolver(() => Comment)
export class CommentsResolver {
  constructor(private commentsService: CommentsService) {}

  @Query(() => [Comment], { name: 'comments' })
  findByPost(@Args('postId', { type: () => Int }) postId: number) {
    return this.commentsService.findByPost(postId);
  }

  @Mutation(() => Comment)
  @UseGuards(JwtAuthGuard)
  createComment(
    @Args('body') body: string,
    @Args('postId', { type: () => Int }) postId: number,
    @CurrentUser() user: { userId: number },
  ) {
    return this.commentsService.create(body, postId, user.userId);
  }

  @Mutation(() => Comment)
  @UseGuards(JwtAuthGuard)
  deleteComment(
    @Args('id', { type: () => Int }) id: number,
    @CurrentUser() user: { userId: number },
  ) {
    return this.commentsService.remove(id, user.userId);
  }
}
