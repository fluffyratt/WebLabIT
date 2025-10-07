import type { ColumnDto } from './ColumnDto';
import type { RowDto } from './RowDto';

export class TableDto {
    name: string;
    columns: ColumnDto[];
    rows: RowDto[];

    constructor (name: string, columns: ColumnDto[], rows: RowDto[]) {
        this.name = name;
        this.columns = columns;
        this.rows = rows;
    }
}