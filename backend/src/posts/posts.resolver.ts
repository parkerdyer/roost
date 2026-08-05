import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Post } from './models/post.model';
import { PostsService } from './posts.service';
import { CreatePostInput } from './dto/create-post.input';
import { UpdatePostInput } from './dto/update-post.input';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Resolver(() => Post)
export class PostsResolver {
  constructor(private postsService: PostsService) {}

  @Query(() => [Post], { name: 'posts' })
  findAllPublished() {
    return this.postsService.findAllPublished();
  }

  @Query(() => Post, { name: 'post' })
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.postsService.findOne(id);
  }

  @Query(() => [Post], { name: 'myPosts' })
  @UseGuards(JwtAuthGuard)
  findMyPosts(@CurrentUser() user: { userId: number }) {
    return this.postsService.findByAuthor(user.userId);
  }

  @Mutation(() => Post)
  @UseGuards(JwtAuthGuard)
  createPost(
    @Args('input') input: CreatePostInput,
    @CurrentUser() user: { userId: number },
  ) {
    return this.postsService.create(input, user.userId);
  }

  @Mutation(() => Post)
  @UseGuards(JwtAuthGuard)
  updatePost(
    @Args('id', { type: () => Int }) id: number,
    @Args('input') input: UpdatePostInput,
    @CurrentUser() user: { userId: number },
  ) {
    return this.postsService.update(id, input, user.userId);
  }

  @Mutation(() => Post)
  @UseGuards(JwtAuthGuard)
  publishPost(
    @Args('id', { type: () => Int }) id: number,
    @CurrentUser() user: { userId: number },
  ) {
    return this.postsService.publish(id, user.userId);
  }

  @Mutation(() => Post)
  @UseGuards(JwtAuthGuard)
  deletePost(
    @Args('id', { type: () => Int }) id: number,
    @CurrentUser() user: { userId: number },
  ) {
    return this.postsService.remove(id, user.userId);
  }
}
