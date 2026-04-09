import { ObjectType, Field, Int } from '@nestjs/graphql';
import { User } from '../../users/models/user.model';
import { Post } from '../../posts/models/post.model';

@ObjectType()
export class Comment {
  @Field(() => Int)
  id: number;

  @Field()
  body: string;

  @Field(() => Post)
  post: Post;

  @Field(() => Int)
  postId: number;

  @Field(() => User)
  author: User;

  @Field(() => Int)
  authorId: number;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
