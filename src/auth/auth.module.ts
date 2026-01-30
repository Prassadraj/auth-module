import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from 'src/users/users.module';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-ioredis-yet';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStratergy } from './jwt.stratergy';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.register({}),
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => ({
        store: await redisStore({
          host: process.env.REDIS_HOST || 'localhost',
          port: Number(process.env.REDIS_PORT) || 6379,
          ttl: 60 * 1000, // 60 seconds in milliseconds
        }),
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStratergy],
})
export class AuthModule { }
