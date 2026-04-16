// src/common/middleware/fcm-token.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common'
import { Request, Response, NextFunction } from 'express'
import { RedisService } from '../../redis/redis.service'
import { LogService } from '../util/log.service'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class TokenMiddleware implements NestMiddleware {
  constructor(
    private readonly redisService: RedisService,
    private readonly logService: LogService,
    private readonly configService: ConfigService,
  ) {}

  private readonly whitelist = this.configService.get('whiteList') || []


  async use(req: Request, res: Response, next: NextFunction) {
    const path = req.originalUrl.split('?')[0]
    try{
      const isWhitelisted = await this.whitelist.some(whitePath => {
        if (whitePath.endsWith('/**')) {
          const basePath = whitePath.replace('/**', '')
          return path.startsWith(basePath)
        }
        return path === whitePath
      })
  
      if (isWhitelisted) {
        return next()
      }
  
      const token = req.headers['x-fcm-token']
      if (!token || typeof token !== 'string') {
        return res.status(401).json({ message: 'FCM Token Not Found!' })
      }
      const projCd = token.split('::')[0]
      const userCd = token.split('::')[1]
      const fcmToken= token.split('::')[2]
      const key = `${projCd}${userCd}`
      const redisExists = await this.redisService.isExist(key)
      const redisData = await this.redisService.get(key)      
      if (!redisExists || redisData.fcmToken !== fcmToken) {
        return res.status(401).json({ message: 'Invalid FCM Token!' })
      }else{
        // const userCheck:any = await this.userService.getUserInfo({projCd,userCd}) 
        // if(userCheck.code !== 'OK'){
        //   return res.status(401).json({message:'User Not Found'})
        // }
      }
      req['redis'] = {key:key,data:redisData} 
      return next()
    }catch(error){

    }
  }


}
