import { ApiProperty } from "@nestjs/swagger";

export class CommonResponseDto<T>{
    @ApiProperty({ example: 'OK', description: '응답 코드' })
    code: string;
    @ApiProperty({ example: '조회 완료 되었습니다.', description: '응답 메시지' })
    message: string;
    @ApiProperty({ description: '응답 데이터' })
    data:T;
}