import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserServices } from 'src/users/users.service';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserServices,
    private jwtService: JwtService,
  ) { }

  // REGISTER
  async register(email: string, password: string, role: Role = Role.USER) {
    const hashedPassword = await bcrypt.hash(password, 10);
    return this.userService.createUser(email, hashedPassword, role);
  }

  // LOGIN
  async login(email: string, password: string) {
    const user = await this.userService.findByEmail(email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.getTokens(user.id, user.email, user.role);

    await this.userService.updateRefreshToken(user.id, tokens.refreshToken);

    return tokens;
  }

  // LOGOUT
  async logout(userId: number) {
    await this.userService.removeRefreshToken(userId);
    return { message: 'Logged out' };
  }

  // REFRESH TOKENS
  async refreshTokens(userId: number, refreshToken: string) {
    const user = await this.userService.findById(userId);

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Access Denied');
    }

    const refreshTokenMatches = await bcrypt.compare(
      refreshToken,
      user.refreshToken,
    );

    if (!refreshTokenMatches) {
      throw new UnauthorizedException('Access Denied');
    }

    const tokens = await this.getTokens(user.id, user.email, user.role);
    await this.userService.updateRefreshToken(user.id, tokens.refreshToken);

    return tokens;
  }

  // TOKENS
  async getTokens(userId: number, email: string, role: Role) {
    const payload = { sub: userId, email, role };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '7d',
    });

    return { accessToken, refreshToken };
  }
}
