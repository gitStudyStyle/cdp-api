import { Module } from '@nestjs/common';
import { CdpController } from './cdp.controller';
import { CdpService } from './cdp.service';
import { CdpRepository } from './cdp.repository';
import { CommonModule } from 'src/common/common.module';

@Module({
  imports:[CommonModule],
  controllers: [CdpController],
  providers: [CdpService,CdpRepository]
})
export class CdpModule {}
