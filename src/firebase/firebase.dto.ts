import { ApiProperty } from "@nestjs/swagger";

export class pushTestDto{
    @ApiProperty({description:'fcmtoken'})
    fcmToken:string

    @ApiProperty({description:'payload 값',examples:{userid:'system'},default:{userid:'system'}})
    payload:object
}