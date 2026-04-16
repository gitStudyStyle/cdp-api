import { Body, Controller, Post } from '@nestjs/common';
import { RedisService } from './redis.service';

@Controller('/api/v1/redis')
export class RedisController {
    constructor(
        private readonly redisService: RedisService
    ){}

    // @Post('/setData')
    // async setData(@Body() params:any){
    //     return await this.redisService.put(params.key, params.value,1000 * 60 * 60 * 24); // 1 day
    // }
}

