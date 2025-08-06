import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';
import { LoginDto, SignupDto } from './dtos/user.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('signup')
  signup(@Body() user: SignupDto) {
    let res = this.appService.signupUser(user);
    return res;
  }

  @Post('login')
  login(@Body() user: LoginDto) {
    let res = this.appService.loginUser(user);
    return res;
  }
}
