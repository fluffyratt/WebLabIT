import type { DbTypeEnum } from '../DbTypeEnum';

export class ColumnDto {
    name: string;
    type: DbTypeEnum;

    constructor (name: string, type: DbTypeEnum) {
        this.name = name;
        this.type = type;
    }
}