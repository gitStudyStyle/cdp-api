import { Module } from '@nestjs/common';
import { ApiService } from './api.service';
import { HttpModule} from '@nestjs/axios'
import { CommonModule } from 'src/common/common.module';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports:[HttpModule,CommonModule,RedisModule],
  providers: [ApiService],
  exports:[ApiService]
})
export class ApiModule {}
