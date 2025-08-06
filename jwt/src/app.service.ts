import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { LoginDto, SignupDto } from './dtos/user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './models/user.model';
import { Model } from 'mongoose';
import bcrypt from 'node_modules/bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AppService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private jwtService: JwtService,
  ) {}

  async hashPassword(password: string) {
    return bcrypt.hash(password, 10);
  }

  async compare(password: string, hashed: string) {
    return bcrypt.compare(password, hashed);
  }

  getHello(): string {
    return 'Hello World!';
  }

  async signupUser(user: SignupDto) {
    try {
      const exist = await this.userModel.findOne({ email: user.email });
      if (exist)
        throw new HttpException('user already exists', HttpStatus.BAD_REQUEST);

      const newUser = new this.userModel(user);
      // password encoding ---
      let password = await this.hashPassword(user.password);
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

      if (!found) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      // password decoding ---
      const matched = await this.compare(user.password, found.password);

      if (!matched) {
        throw new HttpException('Invalid credentials', HttpStatus.BAD_REQUEST);
      }

      const token = await this.jwtService.signAsync(
        { userId: found._id },
        {
          expiresIn: '1h',
        },
      );

      return {
        message: 'Logged in successfully',
        token,
      };
    } catch (err) {
      console.error('Login error:', err);
      throw err;
    }
  }

  async verifyToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (err) {
      throw new HttpException(
        'Invalid or expired token',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
