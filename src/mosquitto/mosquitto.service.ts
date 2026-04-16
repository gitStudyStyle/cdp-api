import { Inject, Injectable } from '@nestjs/common';
import { CommonUtil } from 'src/common/util/commonUtil';
import { LogService } from 'src/common/util/log.service';
import { ICS_MQTT_CLIENT } from 'src/mqtt/mqtt.providers';

@Injectable()
export class MosquittoService {
    private readonly _class = '[MosquittoService]'
    constructor(
        @Inject(ICS_MQTT_CLIENT) private readonly icsMqtt,
        private readonly logService:LogService,
        private readonly commonUtil:CommonUtil
    ){}

    async publish(topic,message){
        let defaultLogs = `${this._class}[publish]`
        let logTemplate = 'pass'
        let logText = `${defaultLogs} ${await this.commonUtil.fillTemplate(logTemplate,['Omni Token 전달'])}`
        try{
            this.icsMqtt.publish(topic,JSON.stringify(message))
            await this.logService.write(logText,'INFO')
        }catch(error){
            logTemplate = 'fail'
            let logText = `${defaultLogs} ${await this.commonUtil.fillTemplate(logTemplate,['Omni Token 전달'])}`
            await this.logService.write(logText,'ERROR')
        }
    } 
}
