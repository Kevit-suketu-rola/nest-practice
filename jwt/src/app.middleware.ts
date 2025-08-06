import { Injectable } from '@nestjs/common';
import { MiddlewareBuilder } from '@nestjs/core';

@Injectable()
export class UserMiddleware {
  use(req: Request, res: Response, next: () => void) {
    console.log(`${req.method} \t\t ${req.url} \t\t\t ${Date.now()}`);

    next();
  }
}
