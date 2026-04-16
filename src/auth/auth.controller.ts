import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { CreateApiKeyDto } from './strategy/dto/auth.create.apikey.dto';
import { setAuthorizationDto } from './auth.dto';

@Controller('/api/v1/auth')
@ApiTags('Authorization API')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // @ApiOperation({summary:"ApiKey생성 API",description:"신규프로젝트코드 ApiKey발급(apiKey.config.json에 Append"})
  // @ApiCreatedResponse({description:"프로젝트코드+yyyymmdd(SHA512)",type:CreateApiKeyDto})
  // @Put('/:projCd')
  // async createApiKey(@Param('projCd') projCd:string){
  //     console.log(`start`);

  //     return this.authService.createApiKey(projCd)
  // }

  // @Get('/test')
  // @UseGuards(AuthGuard('api-key'))
  // async test(){
  //     console.log(`test`);
  // }

  // @Post('/setAuthorization')
  // @ApiOperation({summary:"Fcm Token 적재 및 API Token 정보 저장",description:"로그인한 사용자에 대한 정보를 REDIS 에 저장합니다."})
  // async setAuthorization(@Body() params: setAuthorizationDto) {
  //     return this.authService.setAuthorization(params);
  // }
}
