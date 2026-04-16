import { Module } from '@nestjs/common';
import { MosquittoService } from './mosquitto.service';
import { CommonModule } from 'src/common/common.module';
import { MultiMqttModule } from 'src/mqtt/mqtt.module';

@Module({
  imports:[CommonModule,MultiMqttModule],
  providers: [MosquittoService],
  exports:[MosquittoService]
})
export class MosquittoModule {}
