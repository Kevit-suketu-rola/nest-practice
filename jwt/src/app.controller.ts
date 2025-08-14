import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AppService } from './app.service';
import { LoginDto, SignupDto } from './dtos/user.dto';
import { PostDto } from './dtos/post.dto';
import { JwtAuthGuard } from './auth.guard';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  getAll() {
    return this.appService.getUsers();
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
  
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(@Req() req: any) {
    return this.appService.logoutUser(req);
  }

  @UseGuards(JwtAuthGuard)
  @Post('post/upload')
  uploadPost(@Body() post: PostDto, @Req() req: any) {
    let res = this.appService.createPost(post, req);
    return res;
  }

  @UseGuards(JwtAuthGuard)
  @Delete('post/delete/:id')
  deletePost(@Param('id') id: string, @Req() req: any) {
    return this.appService.removePost(id, req);
  }
}
