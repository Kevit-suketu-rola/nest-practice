import {
  HttpException,
  HttpStatus,
  Injectable,
  Req,
  UseGuards,
} from '@nestjs/common';
import { LoginDto, SignupDto } from './dtos/user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './models/user.model';
import { Model } from 'mongoose';
import bcrypt from 'node_modules/bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { PostDto } from './dtos/post.dto';
import { Post } from './models/post.model';
import { log } from 'util';
import { Token } from './models/token.model';
import { JwtAuthGuard } from './auth.guard';

@Injectable()
export class AppService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Post.name) private postModel: Model<Post>,
    @InjectModel(Token.name) private tokenModel: Model<Token>,
    private jwtService: JwtService,
  ) {}

  async hashPassword(password: string) {
    return bcrypt.hash(password, 10);
  }

  async compare(password: string, hashed: string) {
    return bcrypt.compare(password, hashed);
  }

  async getUsers() {
    return await this.userModel
      .find({}, { __v: 0, password: 0 })
      .populate('posts')
      .exec();
  }

  async signupUser(user: SignupDto) {
    try {
      const exist = await this.userModel.findOne({ email: user.email });
      if (exist)
        throw new HttpException('user already exists', HttpStatus.BAD_REQUEST);

      const newUser = new this.userModel(user);
      // password encoding ---
      let password = await bcrypt.hash(user.password, 10);
      newUser.password = password;
      await newUser.save();
      return { message: 'user created successfully' };
    } catch (err) {
      return { err };
    }
  }

  async loginUser(user: LoginDto) {
    try {
      const found = await this.userModel
        .findOne({ email: user.email }, { __v: 0 })
        .lean();

      const isLoggedIn = !!(await this.tokenModel.findOne({
        userId: found?._id,
      }));

      if (isLoggedIn)
        throw new HttpException('Already logged in', HttpStatus.BAD_REQUEST);

      if (!found) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      // password decoding ---
      const matched = await bcrypt.compare(user.password, found.password);

      if (!matched) {
        throw new HttpException('Invalid credentials', HttpStatus.BAD_REQUEST);
      }

      const token = await this.jwtService.signAsync(
        { userId: found._id },
        {
          expiresIn: '1h',
        },
      );

      await this.tokenModel.create({
        token,
        userId: found._id,
      });

      return {
        message: 'Logged in successfully',
        token,
      };
    } catch (err) {
      return { message: 'login', error: err.message };
    }
  }

  @UseGuards(JwtAuthGuard)
  async logoutUser(req: any) {
    try {
      await this.tokenModel.deleteMany({
        userId: req.user.userId,
      });

      return { message: 'Logged out successfully' };
    } catch (err) {
      return err;
    }
  }

  async createPost(post: PostDto, @Req() req: any) {
    try {
      const newPost: PostDto = {
        title: post.title,
        description: post.description,
        image: post.image ? post.image : undefined,
      };

      const createdPost = await this.postModel.create(newPost);

      const user = await this.userModel.findByIdAndUpdate(req.user.userId, {
        $push: { posts: createdPost._id },
      });

      return { message: 'Post created successfully' };
    } catch (err) {
      return err;
    }
  }

  async removePost(id: string, @Req() req: any) {
    try {
      let isCreator = !!(await this.userModel.findOne(
        {
          _id: req.user.userId,
          posts: id,
        },
        { name: 1 },
      ));

      if (!isCreator) {
        throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
      }

      await this.postModel.findByIdAndDelete(id);

      const user = await this.userModel.findByIdAndUpdate(req.user.userId, {
        $pull: { posts: id },
      });

      return { message: 'Post deleted successfully' };
    } catch (err) {
      return err;
    }
  }
}
