import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CdpService } from './cdp.service';
import { CallHistoryResponseDto, CdpRequestDto } from './cdp.dto';
import { ApiHeader, ApiOkResponse, ApiOperation, ApiTags, getSchemaPath } from '@nestjs/swagger';
import { CommonResponseDto } from 'src/common/common.dto';

@Controller('/api/v1/cdp')
@ApiTags('CDP API')
export class CdpController {
    constructor(
        private readonly cdpService : CdpService
    ){}


    @Post('/getCallHistory')
    @ApiOperation({summary: '전화상담이력',description: '전화상담이력을 조회한다'})
    @ApiOkResponse({
        description:'성공',
        schema:{
            allOf:[{$ref:getSchemaPath(CommonResponseDto)},{properties:{data:{$ref:getSchemaPath(CallHistoryResponseDto)}}}]
        }
    })
    async getCallHistory(@Body() params:CdpRequestDto){
        return this.cdpService.getCallHistory(params)
    }

    @Get()
    async cryptoTest(@Query() mode:string,text:string){
        return this.cdpService.cryptoTest(mode,text)
    }
}
