import type { TableDto } from './TableDto';

export class DatabaseDto {
    format: string;
    version: number;
    dbName: string;
    tables: TableDto[];

    constructor (format: string, version: number, dbName: string, tables: TableDto[]) {
        this.format = format;
        this.version = version;
        this.dbName = dbName;
        this.tables = tables;
    }
}