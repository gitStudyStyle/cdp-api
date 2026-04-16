import { ApiProperty } from "@nestjs/swagger";
import { Expose } from "class-transformer";

export class CdpRequestDto{
    @ApiProperty({description:`조회시작일(YYYY-MM-DD)`, example:'2026-04-01',required:true,default:'2026-04-01'})
    startDate:string

    @ApiProperty({description:`조회종료일(YYYY-MM-DD)`, example:'2026-04-30',required:true,default:'2026-04-30'})
    endDate:string    
}

export class CallHistoryDto{
    @ApiProperty({ example: '1111111111',description:'멤버십고객번호' }) 
    @Expose()
    custNo:string

    @ApiProperty({ example: '01012345678',description:'전화번호' })
    @Expose()
    tel:string

    @ApiProperty({ example: '테스트 질문입니다.',description:'상담요청내용' })
    @Expose()
    cnsQuest:string

    @ApiProperty({ example: '테스트 질문입니다.',description:'상담답변내용' })
    @Expose()
    cnsAnswer:string
}


export class CallHistoryResponseDto{
    @ApiProperty({type:[CallHistoryDto], description:'통화이력 리스트' })
    list:CallHistoryDto[]
}

