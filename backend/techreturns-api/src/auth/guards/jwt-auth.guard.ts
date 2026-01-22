import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err: any, user: any, _info: any, _ctx: ExecutionContext) {
    if (err || !user) {
      throw err || new UnauthorizedException('No autorizado');
    }

    return user;
  }
}
