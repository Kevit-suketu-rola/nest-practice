import { Body, Controller, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto, LoginUserDto } from 'src/dtos/user.dto';

@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  @Post('/signup')
  signup(@Body() user: CreateUserDto) {
    let res = this.userService.createUser(user);
    return res;
  }

  @Post('/login')
  login(@Body() user: LoginUserDto) {
    let res = this.userService.loginUser(user);
    return res;
  }
}
