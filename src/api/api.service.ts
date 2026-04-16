import { Injectable } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { lastValueFrom, map } from "rxjs";
import { AxiosResponse } from "axios";
import { RedisService } from "src/redis/redis.service";
import * as https from "https";
import * as tls from "tls";
@Injectable()
export class ApiService {
  constructor(private axios: HttpService, private redisService: RedisService) {}
  // async sendAxios(options:any):Promise<any>{
  //     let response,status
  //     try{
  //         response = await lastValueFrom(
  //             this.axios.request({ ...options }).pipe(
  //               map((response) => {
  //                 return {code:'OK',status : response.status,data : response.data}
  //               }),
  //             ),
  //         )
  //     }catch(err){
  //        response = {status : "ERROR",data:{code:'NG',message:`${JSON.stringify(err)}`}}
  //     }
  //     return response
  // }

  async callIVRAPI(host, port, path, payload: Record<string, any>): Promise<any> {
    const reqData = JSON.stringify(payload);

    return new Promise((resolve, reject) => {
      const request = [
        `POST ${path} HTTP/1.1`,
        `Host: ${host}:${port}`,
        `Content-Type: application/json`,
        `Content-Length: ${Buffer.byteLength(reqData)}`,
        `Connection: close`,
        ``,
        reqData,
      ].join("\r\n");

      const socket = tls.connect(port, host, { rejectUnauthorized: false }, () => {
        socket.write(request);
      });

      let rawData = "";

      socket.on("data", (chunk) => {
        rawData += chunk.toString();
      });

      socket.on("end", () => {
        try {
          // HTTP 헤더와 body 분리
          const body = rawData
            .split(/\r\n\r\n/)
            .slice(1)
            .join("\r\n\r\n");
          // chunked transfer encoding 처리: 16진수 크기 줄 제거
          const cleanBody = body
            .split(/\r\n/)
            .filter((line) => !/^[0-9a-f]+$/i.test(line)) // 16진수 chunk size 제거
            .join("");
          const parsed = JSON.parse(cleanBody);
          resolve(parsed);
        } catch (err) {
          reject(new Error(`Failed to parse response JSON: ${err.message}\nRAW: ${rawData}`));
        }
      });

      socket.on("error", (err) => {
        reject(err);
      });
    });
  }

  async sendAxios(options: any, tokenFlag?): Promise<any> {
    let response: any;
    if (tokenFlag) {
      let tokenObj = await this.redisService.get("apiToken");
      options.headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenObj.accessToken}`,
        ...options.headers,
      };
    }
    if (options.method === "GET") {
      const data = options.data;
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(data)) {
        if (value !== undefined && value !== null) {
          params.append(key, String(value));
        }
      }
      if (options.url.includes("?")) {
        options.url += "&" + params.toString();
      } else {
        options.url += "?" + params.toString();
      }
    }
    console.log("request값 확인:", options);

    try {
      response = await lastValueFrom(
        this.axios
          .request({
            ...options,
          })
          .pipe(
            map((response) => {
              console.info(`API Response : ${JSON.stringify(response.data)}`);
              return response.data;
            })
          )
      );
    } catch (err) {
      console.info(`API Request Error: ${JSON.stringify(err)}`);
    }
    return response;
  }
}
