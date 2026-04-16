import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DbserviceService } from "./dbservice";

@Injectable()
export class CommonUtil {
  constructor(
    private readonly configService: ConfigService,
    private readonly dbService: DbserviceService
  ) {}

  async fillTemplate(template, variables: string[]) {
    const _template = await this.configService.get(`message.${template}`);
    return _template.replace(/{{(\d+)}}/g, (_, index) => {
      const i = parseInt(index, 10);
      return variables[i] ?? "";
    });
  }

  async regExp(data, type) {
    const email =
      /^[0-9a-zA-Z]([-_\.]?[0-9a-zA-Z])*@[0-9a-zA-Z]([-_\.]?[0-9a-zA-Z])*\.[a-zA-Z]{2,3}$/i;
    const telNum = /^(070|02|0[3-9]{1}[0-9]{1})[0-9]{3,4}[0-9]{4}$/;
    const phoneNum = /^01([0|1|6|7|8|9])-?([0-9]{3,4})-?([0-9]{4})$/;
    const number = /[0-9]/g;
    let result = true;
    switch (type) {
      case "email":
        result = email.test(data);
        break;
      case "telNum":
        result = telNum.test(data);
        break;
      case "phone":
        result = phoneNum.test(data);
        break;
      case "number":
        result = number.test(data);
        break;
      default:
        break;
    }
    return result;
  }

  async setDateFormat(type, fmt, date?) {
    let conversion: any;
    if (type == "string") {
      const newDate = !date ? new Date() : date;
      const regExpNum = /[^0-9]/g;
      const regDashYYmmddHHmmss =
        /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/;
      const regYyyyMMdd = /^(\d{4})(\d{2})(\d{2})$/;
      if (fmt == "yyyyMMddHHmmss") {
        conversion = new Date(
          newDate.getTime() - newDate.getTimezoneOffset() * 60000
        ).toISOString();
        conversion = conversion.replace(regExpNum, "").substring(0, 14);
      } else if (fmt == "yyyy-MM-dd HH:mm:ss") {
        conversion = new Date(
          newDate.getTime() - newDate.getTimezoneOffset() * 60000
        ).toISOString();
        conversion = conversion.replace(regExpNum, "").substring(0, 14);
        conversion = conversion.replace(
          regDashYYmmddHHmmss,
          "$1-$2-$3 $4:$5:$6"
        );
      } else if (fmt == "yyyyMMdd") {
        conversion = newDate
          .toLocaleString("ko-KR", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          })
          .replace(/[-.]/g, "");
        conversion = conversion.replace(/\s/g, "");
      }
    } else if (type == "date") {
      const newDate = !date ? new Date() : date;
      if (fmt == "yyyyMMddHHmmss") {
        //console.log(`date ==>${date}`)
        const pattern = "$1-$2-$3 $4:$5:$6";
        const regExp = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/;
        conversion = new Date(newDate.replace(regExp, pattern));
      }
    }
    return conversion;
  }

  static async checkMimeType(m) {
    let flag = true;
    let type;
    if (m.match(/\/(jpg|jpeg|png|PNG)$/)) {
      type = "IMAGE";
    } else if (
      m.match(/\/(vnd.openxmlformats-officedocument.spreadsheetml.sheet|csv)$/)
    ) {
      type = "EXCEL";
    } else if (m.match(/\/(pdf)$/)) {
      type = "PDF";
    } else if (m.match(/\/(video)$/)) {
      type = "VIDEO";
    } else if (m.match(/\/(vnd.ms-powerpoint)$/)) {
      type = "PPT";
    } else {
      type = "NOMATCH";
      flag = false;
    }
    return { flag, type };
  }

  async makeIPCCResponse(data) {}
  async excuteProcedure(name, params) {
    const outParams = params.filter(
      (param) => typeof param === "string" && param.startsWith("@")
    );
    const inParams = params.filter(
      (param) => !(typeof param === "string" && param.startsWith("@"))
    );
    const bindValues = inParams.map((p) => (p === undefined ? null : p));
    const placeholders = params
      .map((p) => (typeof p === "string" && p.startsWith("@") ? p : "?"))
      .join(",\n    ");
    const query = `CALL ${name}(\n    ${placeholders}\n)`;
    const cbq = outParams.length > 0 ? `SELECT ${outParams.join(", ")}` : "";
    return await this.dbService.excuteProcedure(query, bindValues, cbq);
  }
  async executeQuery(params) {
    const { table, type, whereParams, setFields, setValues } = params;

    let query = "";
    let where = "";
    let values: any[] = [];

    console.info(`table=>`, table);
    console.info(`type=>`, type);
    console.info(`whereParams=>`, JSON.stringify(whereParams));
    console.info(`setFields=>`, JSON.stringify(setFields));
    console.info(`setValues=>`, JSON.stringify(setValues));

    if (
      whereParams &&
      whereParams.length > 0 &&
      ["select", "update", "delete"].includes(type)
    ) {
      const clauses: string[] = [];

      whereParams.forEach(([key, operator = "=", value]) => {
        switch (operator.toLowerCase()) {
          case "between":
            clauses.push(`${key} BETWEEN ? AND ?`);
            values.push(value[0], value[1]);
            break;

          case "in":
            const placeholders = value.map(() => "?").join(", ");
            clauses.push(`${key} IN (${placeholders})`);
            values.push(...value);
            break;

          case "like":
            clauses.push(`${key} LIKE ?`);
            values.push(value);
            break;

          case ">":
          case "<":
          case ">=":
          case "<=":
          case "!=":
            clauses.push(`${key} ${operator} ?`);
            values.push(value);
            break;

          case "is null":
            clauses.push(`${key} IS NULL`);
            break;

          case "is not null":
            clauses.push(`${key} IS NOT NULL`);
            break;

          default:
            clauses.push(`${key} = ?`);
            values.push(value);
        }
      });

      where = "WHERE " + clauses.join(" AND ");
    }

    switch (type) {
      case "select": {
        const columns =
          setFields && setFields.length > 0 ? setFields.join(", ") : "*";

        query = `SELECT ${columns} FROM ${table} ${where}`;
        break;
      }

      case "insert": {
        if (
          !setFields ||
          setFields.length === 0 ||
          !setValues ||
          setFields.length !== setValues.length
        ) {
          throw new Error(
            await this.fillTemplate("fail", [`${table} ${type} 필드 불일치`])
          );
        }

        const placeholders = setFields.map(() => "?").join(", ");
        query = `INSERT INTO ${table} (${setFields.join(", ")}) VALUES (${placeholders})`;
        values = [...setValues];
        break;
      }

      case "update": {
        if (
          !setFields ||
          setFields.length === 0 ||
          !setValues ||
          setFields.length !== setValues.length
        ) {
          throw new Error(
            await this.fillTemplate("fail", [`${table} ${type} 필드 불일치`])
          );
        }

        const setClause = setFields.map((col) => `${col} = ?`).join(", ");
        values = [...setValues, ...values];
        query = `UPDATE ${table} SET ${setClause} ${where}`;
        break;
      }
      case "delete": {
        if (!where)
          throw new Error(
            await this.fillTemplate("fail", [`${table} ${type}`])
          );
        query = `DELETE FROM ${table} ${where}`;
        break;
      }
      case "truncate": {
        query = `TRUNCATE TABLE ${table}`;
        break;
      }
      case "drop": {
        query = `DROP TABLE ${table}`;
        break;
      }
      default:
        throw new Error(
          await this.fillTemplate("notSupported", [`${table} ${type}`])
        );
    }
    return await this.dbService.excuteQuery(query, values);
  }

  async executeOracleQuery(params) {
    const { table, type, whereParams, setFields, setValues } = params;

    let query = "";
    let where = "";
    let values: any[] = [];

    console.info(`table=>`, table);
    console.info(`type=>`, type);
    console.info(`whereParams=>`, JSON.stringify(whereParams));
    console.info(`setFields=>`, JSON.stringify(setFields));
    console.info(`setValues=>`, JSON.stringify(setValues));

    if (
      whereParams &&
      whereParams.length > 0 &&
      ["select", "update", "delete"].includes(type)
    ) {
      const clauses: string[] = [];

      whereParams.forEach(([key, operator = "=", value]) => {
        switch (operator.toLowerCase()) {
          case "between":
            clauses.push(`${key} BETWEEN :${values.length + 1} AND :${values.length + 2}`);
            values.push(value[0], value[1]);
            break;
          case "betweendate": 
            const from = value[0];
            const to = value[1];

            if (!from || !to) {
              throw new Error(`BETWEEN DATE requires two values: ${key}`);
            }

            // 날짜 문자열 → Oracle DATE 변환
            clauses.push(
              `${key} BETWEEN TO_DATE(:${values.length + 1}, 'YYYY-MM-DD')
                          AND TO_DATE(:${values.length + 2}, 'YYYY-MM-DD')`
            );

            values.push(from, to);
            break;
          case "in":
            const placeholders = value.map(() => "?").join(", ");
            clauses.push(`${key} IN (${placeholders})`);
            values.push(...value);
            break;

          case "like":
            clauses.push(`${key} LIKE ?`);
            values.push(value);
            break;

          case ">":
          case "<":
          case ">=":
          case "<=":
          case "!=":
            clauses.push(`${key} ${operator} ?`);
            values.push(value);
            break;

          case "is null":
            clauses.push(`${key} IS NULL`);
            break;

          case "is not null":
            clauses.push(`${key} IS NOT NULL`);
            break;

          default:
            clauses.push(`${key} = ?`);
            values.push(value);
        }
      });

      where = "WHERE " + clauses.join(" AND ");
    }

    switch (type) {
      case "select": {
        const columns =
          setFields && setFields.length > 0 ? setFields.join(", ") : "*";

        query = `SELECT ${columns} FROM ${table} ${where}`;
        break;
      }

      case "insert": {
        if (
          !setFields ||
          setFields.length === 0 ||
          !setValues ||
          setFields.length !== setValues.length
        ) {
          throw new Error(
            await this.fillTemplate("fail", [`${table} ${type} 필드 불일치`])
          );
        }

        const placeholders = setFields.map(() => "?").join(", ");
        query = `INSERT INTO ${table} (${setFields.join(", ")}) VALUES (${placeholders})`;
        values = [...setValues];
        break;
      }

      case "update": {
        if (
          !setFields ||
          setFields.length === 0 ||
          !setValues ||
          setFields.length !== setValues.length
        ) {
          throw new Error(
            await this.fillTemplate("fail", [`${table} ${type} 필드 불일치`])
          );
        }

        const setClause = setFields.map((col) => `${col} = ?`).join(", ");
        values = [...setValues, ...values];
        query = `UPDATE ${table} SET ${setClause} ${where}`;
        break;
      }
      case "delete": {
        if (!where)
          throw new Error(
            await this.fillTemplate("fail", [`${table} ${type}`])
          );
        query = `DELETE FROM ${table} ${where}`;
        break;
      }
      case "truncate": {
        query = `TRUNCATE TABLE ${table}`;
        break;
      }
      case "drop": {
        query = `DROP TABLE ${table}`;
        break;
      }
      default:
        throw new Error(
          await this.fillTemplate("notSupported", [`${table} ${type}`])
        );
    }
    return await this.dbService.excuteQuery(query, values);
  }
  
}
