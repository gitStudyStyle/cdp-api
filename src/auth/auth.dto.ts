import { ApiProperty } from "@nestjs/swagger"
import { set } from "lodash"

export class setAuthorizationDto {
    @ApiProperty({description: '사용자 ID',default:'user123',example: 'user123',required: true})    
    userId:string

    @ApiProperty({description: 'FCM 토큰',default:'fcm_token_123',example: 'fcm_token_123',required: true})
    fcmToken:string    
}   