import { Module } from '@nestjs/common';
import { UserServices } from './users.service';
import { UsersController } from './users.controller';

@Module({
  providers: [UserServices],
  controllers: [UsersController],
  exports: [UserServices],
})
export class UsersModule {}
