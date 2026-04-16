import { Module } from "@nestjs/common";
import { DbserviceService } from "./util/dbservice";
import { CryptoService } from "./util/crypto.service";
import { HttpModule } from "@nestjs/axios";
import { Conventionsservice } from "./util/conventions.service";
import { LogService } from "./util/log.service";
import { CommonUtil } from "./util/commonUtil";

@Module({
  imports: [CryptoService, HttpModule],
  providers: [
    DbserviceService,
    Conventionsservice,
    LogService,
    CommonUtil,
    CryptoService,
  ],
  exports: [
    CryptoService,
    DbserviceService,
    Conventionsservice,
    LogService,
    CommonUtil,
  ],
})
export class CommonModule {}
