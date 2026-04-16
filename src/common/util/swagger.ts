import { INestApplication } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { CommonResponseDto } from '../common.dto';
import { CallHistoryDto, CallHistoryResponseDto } from 'src/cdp/cdp.dto';

/**
 * ref : https://www.npmjs.com/package/@nestjs/swagger
 * @param app
 */
export function setupSwagger(app: INestApplication): void {
  const options = new DocumentBuilder()
    .setTitle('SSF CDP API')
    .setDescription('SSF CDP API DESCRIPTION')
    .setVersion('0.0.1')
    .addBearerAuth()
    // .addBearerAuth(
    //   {
    //     type: 'http',
    //     name: 'JWT',
    //     scheme: 'bearer',
    //     in: 'header',
    //   },
    //   'access-token',
    // )
    .build();
  
  const extraDtos = [CommonResponseDto,CallHistoryDto,CallHistoryResponseDto]
  const document = SwaggerModule.createDocument(app, options,{
    extraModels:extraDtos
  });
  SwaggerModule.setup('api-docs', app, document);
}
