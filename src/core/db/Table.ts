import mitt from 'mitt';
import { Column } from './Column';
import type { DbTypeEnum } from './DbTypeEnum';
import { Row } from './Row';

export enum TableEvents {
  rowsChanged = 'rowsChanged',
  columnsChanged = 'columnsChanged',
}

export class Table {
    private _name: string;
    private _columns: Column[];
    private _rows: Row[];
    private _emitter = mitt();

    constructor (tname: string) {
        this._name = tname;
        this._columns = [];
        this._rows = [];
    }

    get name (): string { return this._name; }
    get columns (): ReadonlyArray<Column> { return this._columns; }
    get rows (): ReadonlyArray<Row> { return this._rows; }

    addColumn (columnName: string, columnType: DbTypeEnum): void {
        if (!isValidString(columnName)) throw new Error('Column name must be specified');

        if (this._columns.some(c => c.name.toLowerCase() === columnName.toLowerCase())) {
            throw new Error(`Table already has column '${columnName}'`);
        }

        this._columns.push(new Column(columnName, columnType));
        this._rows.forEach(r => r.ValuesList.push(''));
        this._emitter.emit(TableEvents.columnsChanged);
    }

    addRow (row?: Row): void {
        if (this._columns.length < 1)
            throw new Error('Table doesn\'t have any column');

        if (!isNullOrUndefined(row)) {
            if (row.ValuesList.length !== this._columns.length) {
                throw new Error('Row has different number of values than table has columns.');
            }

            this._columns.forEach((col, i) => {
                if (!col.isValid(row.ValuesList[i])) {
                    throw new Error(`Wrong input data type for column '${col.name}'`);
                }
            });
        } else {
            row = this.getEmptyRow();
        }

        this._rows.push(row);
        this._emitter.emit(TableEvents.rowsChanged);
    }

    changeValue (newValue: string, columnIndex: number, rowIndex: number): void {
        if (columnIndex < 0 || columnIndex >= this._columns.length) throw new Error('Column index out of range');
        if (rowIndex < 0 || rowIndex >= this._rows.length) throw new Error('Row index out of range');

        if (!this._columns[columnIndex].isValid(newValue) && newValue !== '') {
            throw new Error('Wrong input data type!');
        }

        this._rows[rowIndex].ValuesList[columnIndex] = newValue;
        this._emitter.emit(TableEvents.rowsChanged);
    }

    deleteRow (rowIndex: number): void {
        if (rowIndex < 0 || rowIndex >= this._rows.length) throw new Error('Row index out of range');
        this._rows.splice(rowIndex, 1);
        this._emitter.emit(TableEvents.rowsChanged);
    }

    deleteColumn (columnIndex: number): void {
        if (columnIndex < 0 || columnIndex >= this._columns.length) throw new Error('Column index out of range');

        this._columns.splice(columnIndex, 1);
        this._rows.forEach(r => r.ValuesList.splice(columnIndex, 1));
        this._emitter.emit(TableEvents.columnsChanged);
    }

    internalAddUncheckedRow (row: Row): void {
        if (isNullOrUndefined(row)) throw new Error('Row is null');
        if (row.ValuesList.length !== this._columns.length)
            throw new Error('Row has different number of values than table has columns.');

        this._rows.push(row);
    }

    on (type: TableEvents, handler: () => void): void {
        this._emitter.on(type, handler);
    }

    off (type: TableEvents, handler: () => void): void {
        this._emitter.off(type, handler);
    }

    private getEmptyRow (): Row {
        return new Row(new Array(this._columns.length).fill(''));
    }
}