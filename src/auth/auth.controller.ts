import { Controller, Post, Body, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Role } from '@prisma/client';
import { CacheInvalidationInterceptor } from '../common/interceptors/cache-invalidation.interceptor';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('register')
  async register(
    @Body() body: { email: string; password: string; role?: Role },
  ) {
    return this.authService.register(body.email, body.password, body.role);
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @Post('refresh')
  async refresh(@Body() body: { userId: number; refreshToken: string }) {
    return this.authService.refreshTokens(body.userId, body.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(CacheInvalidationInterceptor)
  @Post('logout')
  async logout(@Req() req) {
    const userId = req.user.sub;
    return this.authService.logout(userId);
  }
}
