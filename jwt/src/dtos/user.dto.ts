import { PostDto } from './post.dto';

export class SignupDto {
  email: string;
  password: string;
  name: string;

  posts?: PostDto[];
}

export class LoginDto {
  email: string;
  password: string;
}
