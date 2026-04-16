import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { HeaderApiKeyStrategy } from './strategy/auth.header.apikey.strategy';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports:[PassportModule,RedisModule],
  controllers: [AuthController],
  providers: [AuthService,HeaderApiKeyStrategy]
})
export class AuthModule {}
