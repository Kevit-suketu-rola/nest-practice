import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateUserDto, LoginUserDto } from 'src/dtos/user.dto';
import { User } from 'src/models/user.model';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async createUser(user: CreateUserDto) {
    try {
      const exist = await this.userModel.findOne({ email: user.email });
      if (exist) throw new HttpException('user already exists', 400);

      const newUser = new this.userModel(user);
      await newUser.save();
      return { message: 'user created successfully' };
    } catch (err) {
      return { err };
    }
  }

  async loginUser(user: LoginUserDto) {
    try {
      const found = await this.userModel
        .findOne({ email: user.email }, { __v: 0 })
        .lean();
      if (!found)
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      // password decoding ---
      if (found && found.password === user.password) {
        // other logic ---
        let { password, ...responseUser } = found;

        return {
          message: 'loggedin successfully',
          user: responseUser,
        };
      }
      throw new HttpException('invalid credentials', HttpStatus.BAD_REQUEST);
    } catch (err) {
      return { err };
    }
  }
}
