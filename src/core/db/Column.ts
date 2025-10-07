import { DbTypeEnum } from './DbTypeEnum';

export class Column {
    private _name: string;
    private _type: DbTypeEnum;

    constructor (name: string, type: DbTypeEnum) {
        this._name = name;
        this._type = type;
    }

    get name (): string {
        return this._name;
    }

    get type (): DbTypeEnum {
        return this._type;
    }

    isValid (value: string): boolean {
        switch (this._type) {
        case DbTypeEnum.Char:
            return value.length === 1;
        case DbTypeEnum.Integer:
            return /^-?\d+$/.test(value);
        case DbTypeEnum.Real:
            return !isNaN(Number(value));
        case DbTypeEnum.String:
            return true;
        case DbTypeEnum.Time:
            return !isNaN(Date.parse(`1970-01-01T${value}`));
        case DbTypeEnum.TimeInvl: {
            const parts = value.split(/[\s\t\-–—]+/).filter(x => isValidString(x));
            if (parts.length !== 2) return false;

            const a = Date.parse(`1970-01-01T${parts[0]}`);
            const b = Date.parse(`1970-01-01T${parts[1]}`);
            return !isNaN(a) && !isNaN(b) && a < b;
        }
        default:
            return false;
        }
    }
}