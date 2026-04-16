import { Body, Controller, Post } from '@nestjs/common';
import { FirebaseService } from './firebase.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { pushTestDto } from './firebase.dto';

@Controller('/api/v1/firebase')
@ApiTags('firebase')
export class FirebaseController {
    constructor(
        private readonly firebaseService:FirebaseService
    ){}

    @Post('/pushTest')
    @ApiOperation({summary:'FCM Push TEST',description:'FCM Push Test를 한다.'})
    async pushTest(@Body() params:pushTestDto){
        return await this.firebaseService.test(params)
    }
}
