import { Injectable } from '@nestjs/common';
import { CdpRepository } from './cdp.repository';
import { CommonUtil } from 'src/common/util/commonUtil';
import { LogService } from 'src/common/util/log.service';
import { CryptoService } from 'src/common/util/crypto.service';

@Injectable()
export class CdpService {
    private readonly _class = `[CdpService]`
    constructor(
        private readonly cdpRepository:CdpRepository,
        private readonly commonUtil:CommonUtil,
        private readonly logService:LogService,
        private readonly cryptoService:CryptoService
    ){}

    async getCallHistory(params){
        const defaultLog = `${this._class}[getCallHistory]`
        const resData = {code:'OK',message:await this.commonUtil.fillTemplate('pass',['조회']),data:{} as any}                
        let logText:string
        try{
            const response = await this.cdpRepository.getCallHistory(params)
            resData.data.list = await this.cryptoService.petraCrypto('decrypt',response)
            return resData
        }catch(error){
            logText = `${defaultLog}[ERROR] : ${error}`
            await this.logService.write(logText,'ERROR')
        }
        return resData;
    }

    async cryptoTest(mode,text){
        const response = await this.cryptoService.petraCrypto(mode,text)
        return response
    }
}
