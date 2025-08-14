import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User, UserModel } from './models/user.model';
import { JwtModule } from '@nestjs/jwt';
import { Post, PostModel } from './models/post.model';
import { Token, TokenModel } from './models/token.model';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserModel,
      },
      {
        name: Post.name,
        schema: PostModel,
      },
      {
        name: Token.name,
        schema: TokenModel,
      },
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
      }),
      inject: [ConfigService],
    }),

    // JwtModule.register({ secret: process.env.JWT_SECRET }), //static access
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
