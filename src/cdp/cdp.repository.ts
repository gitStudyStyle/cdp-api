import { Injectable } from "@nestjs/common";
import { CommonUtil } from "src/common/util/commonUtil";
import { LogService } from "src/common/util/log.service";

@Injectable()
export class CdpRepository{
    private readonly _class = `[CdpRepository]`
    constructor(
        private readonly logService:LogService,
        private readonly commonUtil:CommonUtil
    ){}

    async getCallHistory(params){
        const defaultLog = `${this._class}[getCallHistory]`
        let logText:string
        try{
            let queryParams = {
                table:'od_counsel',
                type:'select',
                whereParams:[['REG_DT','betweendate',[params.startDate,params.endDate]]],
                setFields:['cust_no','tel','cns_quest','cns_answer'],
                setValues:[]
            }
            return  await this.commonUtil.executeOracleQuery(queryParams)
        }catch(error){
            logText = `${defaultLog}[ERROR] : ${JSON.stringify(error)}`
            await this.logService.write(logText,'ERROR')
        }   
    }


    
}