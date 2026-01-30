import {
  Controller,
  Get,
  UseGuards,
  Delete,
  Param,
  Req,
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserServices } from './users.service';
import { Role } from '@prisma/client';
import { HttpCacheInterceptor } from '../common/interceptors/cache.interceptor';
import { CacheInvalidationInterceptor } from '../common/interceptors/cache-invalidation.interceptor';

@Controller('users')
export class UsersController {
  constructor(private usersService: UserServices) { }

  @UseGuards(JwtAuthGuard)
  @UseInterceptors(HttpCacheInterceptor)
  @Get('profile')
  getProfile(@Req() req) {
    return req.user;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UseInterceptors(HttpCacheInterceptor)
  @Get()
  getAllUsers() {
    return this.usersService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UseInterceptors(CacheInvalidationInterceptor)
  @Delete(':id')
  deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(+id);
  }
}
