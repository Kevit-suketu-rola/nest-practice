import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Post } from './post.model';
import mongoose from 'mongoose';

@Schema()
export class User {
  @Prop()
  name: string;

  @Prop({ unique: true, required: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({
    required: false,
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
  })
  posts: Post[];
}
export const UserModel = SchemaFactory.createForClass(User);
