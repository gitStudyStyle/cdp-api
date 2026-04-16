import { SHA3 as sha3 } from "crypto-js";
import * as cryptoDb from "mysql-aes";
import * as bcrypt from "bcrypt";
import * as CryptoJS from "crypto-js";
import { LogService } from "./log.service";
import { SHA512 } from "crypto-js";
import * as crypto from "crypto";
import { spawn } from "child_process";
import * as java from "java"
import { assert } from "console";

export class CryptoService {
  private readonly saltRounds = 10;
  private readonly key = "meta-ics";
  private readonly iterations = 1000;
  private readonly keyLength = 8; // DES key: 64bit = 8 bytes
  private readonly algorithm = "des-cbc";
  private readonly ivLength = 8;
  private readonly jarConfPath = process.env.JAR_CONF_PATH
 
  
  constructor(
    private readonly cryptoKey = process.env.CRYPTO_KEY,
    private readonly kolonKey = process.env.KOLON_CRYPTO_KEY,
    private readonly logService: LogService
  ) {}
  async sha3NoSalt(plainText: string) {
    console.info(`plainText =>${plainText}`);
    return sha3(plainText).toString();
    // return cryptoJs.
  }

  async sha512NoSalt(plainText: string) {
    // this.logService.log(`plainText => ${plainText}`);
    return SHA512(plainText).toString();
  }

  /**
   * DB Algorithm Encrypt
   * @param plainText
   * @returns encryptText
   */
  async encryptoDB(plainText: string) {
    return cryptoDb.encrypt(plainText, this.cryptoKey);
  }

  /**
   * DB Algorithm Decrypt
   * @param plainText
   * @returns decryptText
   */
  async decryptoDB(plainText: string) {
    return cryptoDb.decrypt(plainText, this.cryptoKey);
  }

  async hashWithBcrypt(plainText: string): Promise<string> {
    return await bcrypt.hash(plainText, this.saltRounds);
  }

  async compareWithBcrypt(plainText: string, hashed: string): Promise<boolean> {
    return await bcrypt.compare(plainText, hashed);
  }

  encryptWithJasyptStyle(plainText: string): string {
    const salt = crypto.randomBytes(8); // 64비트 salt
    const keyIv = crypto.pbkdf2Sync(this.key, salt, this.iterations, this.keyLength + this.ivLength, "md5");
    const desKey = keyIv.slice(0, this.keyLength);
    const iv = keyIv.slice(this.keyLength);

    const cipher = crypto.createCipheriv(this.algorithm, desKey, iv);
    let encrypted = cipher.update(plainText, "utf8", "base64");
    encrypted += cipher.final("base64");

    // salt + 암호문을 base64로 붙여서 Jasypt 방식처럼 구성
    const fullEncrypted = Buffer.concat([salt, Buffer.from(encrypted, "base64")]).toString("base64");
    return fullEncrypted;
  }

  encrypt(plainText: string): string {
    // 8바이트 (64비트) salt 생성
    const salt = crypto.randomBytes(8);

    // 키 파생
    const key = crypto.pbkdf2Sync(this.key, salt, this.iterations, this.keyLength, "md5");

    const cipher = crypto.createCipheriv(this.algorithm, key, salt.slice(0, 8)); // IV로 salt 앞 8바이트 사용
    let encrypted = cipher.update(plainText, "utf8", "base64");
    encrypted += cipher.final("base64");

    // 결과: ENC(salt + encrypted)
    const result = Buffer.concat([salt, Buffer.from(encrypted, "base64")]).toString("base64");
    return result;
  }

  async execute(mode: "encrypt" | "decrypt", payload, gb: "01" | "02"): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      // const jarPath =
      //   process.env.NODE_ENV === "local"
      //     ? "C:/DEV/project/aes256.jar"
      //     : `${process.env.JAR_PATH}/aes256.jar`;
      const jarPath = `${process.env.JAR_PATH}/aes256.jar`;
      const password = process.env.CRYPTO_KEY || "d32metam20ivr25skt1cccvoc10app02";
      const child = spawn("java", ["-jar", jarPath, mode]);

      let output = "";
      let errorOutput = "";

      child.stdout.on("data", (data) => {
        output += data.toString();
      });

      child.stderr.on("data", (data) => {
        errorOutput += data.toString();
      });

      child.on("close", (code) => {
        if (code === 0) {
          resolve(output.trim());
        } else {
          reject(new Error(errorOutput || `Process exited with code ${code}`));
        }
      });

      child.stdin.write(password + "\n");
      child.stdin.write(gb + "\n");
      child.stdin.write(payload);
      // child.stdin.write("\n");
      child.stdin.end();
    });
  }

  async petraCrypto(mode: 'encrypt' | 'decrypt', data: any) {
    let targetKeys = ['custNm']
    const aesAlgKey = process.env.AES_ALG_KEY
    java.classpath.push(process.env.JAR_PATH)

    const pcaSessionPool = java.import("sinsiway.PcaSessionPool")

    const getSession = () => {
      return new Promise<any>((resolve, reject) => {
        pcaSessionPool.initialize(this.jarConfPath, "", (err, rtn) => {
          if (err) return reject(err)

          pcaSessionPool.getSession("", "", "", (err, session) => {
            if (err) return reject(err)
            resolve(session)
          })
        })
      })
  }

  const session = await getSession()
  
  const cryptoFn = (value: string) => {
    if (mode === 'encrypt') {
      return session.encryptSync(aesAlgKey, value)
    } else {
      return session.decryptSync(aesAlgKey, value)
    }
  }

  const processData = (input: any): any => {
    if (input === null || input === undefined) return input

    if (typeof input === 'string') {
      return cryptoFn(input)
    }

    if (Array.isArray(input)) {
      return input.map(item => processData(item))
    }

    if (typeof input === 'object') {
      const result = { ...input }

      targetKeys.forEach(key => {
        if (result[key] && typeof result[key] === 'string') {
          result[key] = cryptoFn(result[key])
        }
      })

      return result
    }

    return input
  }

  return processData(data)
}

  // decryptWithJasyptStyle(encryptedText: string): string {
  //   const base64Data = encryptedText.replace(/^ENC\((.*)\)$/, '$1');
  //   const buffer = Buffer.from(base64Data, 'base64');

  //   const salt = buffer.slice(0, 8);
  //   const encrypted = buffer.slice(8);

  //   const keyIv = crypto.pbkdf2Sync(this.key, salt, this.iterations, this.keyLength + this.ivLength, 'md5');
  //   const desKey = keyIv.slice(0, this.keyLength);
  //   const iv = keyIv.slice(this.keyLength);

  //   const decipher = crypto.createDecipheriv(this.algorithm, desKey, iv);
  //   let decrypted = decipher.update(encrypted, 'base64', 'utf8');
  //   decrypted += decipher.final('utf8');

  //   return decrypted;
  // }
}
