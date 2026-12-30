import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTokenService } from '../services/api-token.service';

@Injectable()
export class ApiTokenGuard implements CanActivate {
  constructor(private readonly apiTokenService: ApiTokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('API token required');
    }

    try {
      const tokenData = await this.apiTokenService.validateApiToken(token);
      request.user = {
        id: tokenData.userId,
        role: tokenData.role,
        tokenId: tokenData.tokenId,
      };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid API token');
    }
  }

  private extractTokenFromHeader(request: {
    headers?: { authorization?: unknown };
  }): string | undefined {
    const authorization = request.headers?.authorization;
    if (typeof authorization !== 'string') {
      return undefined;
    }

    const [scheme, token, ...extra] = authorization.trim().split(/\s+/);
    // Reject malformed headers instead of silently picking the first token.
    if (extra.length > 0 || !token || scheme.toLowerCase() !== 'bearer') {
      return undefined;
    }
    return token;
  }
}
