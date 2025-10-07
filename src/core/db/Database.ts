import mitt from 'mitt';
import { Row } from './Row';
import { Table } from './Table';

export enum DatabaseEvents {
  tablesChanged = 'tablesChanged',
}

export class Database {
    private _name: string;
    private _tablesDict: Map<string, Table>;
    private _emitter = mitt();

    constructor (dbname: string) {
        this._name = dbname;
        this._tablesDict = new Map();
    }

    get name (): string { return this._name; }
    get tablesDict (): ReadonlyMap<string, Table> { return this._tablesDict; }

    addTable (tableName: string): void {
        if (!isValidString(tableName)) throw new Error('Table name must be specified.');
        if (this._tablesDict.has(tableName)) throw new Error(`Table '${tableName}' already exists!`);
        this._tablesDict.set(tableName, new Table(tableName));
        this._emitter.emit(DatabaseEvents.tablesChanged);
    }

    getTable (tableName: string): Table {
        const t = this._tablesDict.get(tableName);
        if (!t) throw new Error(`Table '${tableName}' doesn't exist`);
        return t;
    }

    deleteTable (tableName: string): void {
        if (!this._tablesDict.delete(tableName)) {
            throw new Error(`Table '${tableName}' doesn't exist`);
        }

        this._emitter.emit(DatabaseEvents.tablesChanged);
    }

    getTableNameList (): string[] {
        return [...this._tablesDict.keys()];
    }

    tableExists (tableName: string): boolean {
        return this._tablesDict.has(tableName);
    }

    countOfTables (): number {
        return this._tablesDict.size;
    }

    unionTables (table1: string, table2: string, unionName: string, distinct: boolean = false): Table {
        const t1 = this.getTable(table1);
        const t2 = this.getTable(table2);

        if (t1.columns.length !== t2.columns.length)
            throw new Error('Tables have different number of columns.');

        const result = new Table(unionName);
        t1.columns.forEach((c1, i) => {
            const c2 = t2.columns[i];
            if (c1.name !== c2.name) throw new Error(`Column mismatch '${c1.name}' vs '${c2.name}'`);
            if (c1.type !== c2.type) throw new Error(`Type mismatch for '${c1.name}'`);
            result.addColumn(c1.name, c1.type);
        });

        const seen = new Set<string>();
        const addRowIfNeeded = (src: Row): void => {
            const key = src.toString();
            if (!distinct || !seen.has(key)) {
                seen.add(key);
                const copy = new Row([...src.ValuesList]);
                result.internalAddUncheckedRow(copy);
            }
        };

        t1.rows.forEach(r => addRowIfNeeded(r));
        t2.rows.forEach(r => addRowIfNeeded(r));

        return result;
    }

    on (type: DatabaseEvents, handler: () => void): void {
        this._emitter.on(type, handler);
    }

    off (type: DatabaseEvents, handler: () => void): void {
        this._emitter.off(type, handler);
    }
}