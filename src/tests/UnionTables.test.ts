import '../Extensions';
import { Database } from '../core/db/Database';
import type { Table } from '../core/db/Table';
import { DbTypeEnum } from '../core/db/DbTypeEnum';
import { Row } from '../core/db/Row';

function AddSchema (t: Table, ...cols: Array<[string, DbTypeEnum]>): void {
    for (const [name, type] of cols) {
        t.addColumn(name, type);
    }
}

function makeTwoTables (
    cols: Array<[string, DbTypeEnum]>,
    dataPairs: Array<[string[], string[]]>,
    name1 = 'T1',
    name2 = 'T2'
): { db: Database; t1: Table; t2: Table } {
    const db = new Database('TestDB');
    db.addTable(name1);
    db.addTable(name2);

    const t1 = db.getTable(name1);
    const t2 = db.getTable(name2);

    AddSchema(t1, ...cols);
    AddSchema(t2, ...cols);

    for (const [r1, r2] of dataPairs) {
        if (!isNullOrUndefined(r1)) t1.addRow(new Row(r1));
        if (!isNullOrUndefined(r2)) t2.addRow(new Row(r2));
    }

    return { db, t1, t2 };
}

describe('unionTables', () => {
    test('Union_SameSchema_NoDistinct_MergesAllRows_PreservesOrder_AndName', () => {
        const cols: Array<[string, DbTypeEnum]> = [
            ['Id', DbTypeEnum.Integer],
            ['Name', DbTypeEnum.String]
        ];

        const pairs: Array<[string[], string[]]> = [
            [['1', 'Ann'], null],
            [['2', 'Bob'], ['3', 'Carl']],
            [null, ['4', 'Dana']]
        ];

        const { db } = makeTwoTables(cols, pairs);
        const result = db.unionTables('T1', 'T2', 'Union', false);

        expect(result.name).toBe('Union');
        expect(result.columns.length).toBe(2);

        expect(result.columns[0].name).toBe('Id');
        expect(result.columns[0].type).toBe(DbTypeEnum.Integer);

        expect(result.columns[1].name).toBe('Name');
        expect(result.columns[1].type).toBe(DbTypeEnum.String);

        expect(result.rows.length).toBe(4);
        expect(result.rows[0].ValuesList).toEqual(['1', 'Ann']);
        expect(result.rows[1].ValuesList).toEqual(['2', 'Bob']);
        expect(result.rows[2].ValuesList).toEqual(['3', 'Carl']);
        expect(result.rows[3].ValuesList).toEqual(['4', 'Dana']);
    });

    test('Union_SameSchema_Distinct_RemovesDuplicates', () => {
        const cols: Array<[string, DbTypeEnum]> = [
            ['A', DbTypeEnum.String],
            ['B', DbTypeEnum.String]
        ];

        const pairs: Array<[string[], string[]]> = [
            [['x', '1'], ['x', '1']],
            [['y', '2'], ['z', '3']]
        ];

        const { db } = makeTwoTables(cols, pairs);
        const result = db.unionTables('T1', 'T2', 'U', true);

        expect(result.rows.length).toBe(3);
        const rows = result.rows.map(r => r.ValuesList);

        expect(rows).toEqual(
            expect.arrayContaining([
                ['x', '1'],
                ['y', '2'],
                ['z', '3']
            ])
        );
    });

    test('Union_Throws_When_ColumnCountDiffers', () => {
        const db = new Database('DB');
        db.addTable('A');
        db.addTable('B');

        const A = db.getTable('A');
        const B = db.getTable('B');

        A.addColumn('Id', DbTypeEnum.Integer);
        B.addColumn('Id', DbTypeEnum.Integer);
        B.addColumn('Name', DbTypeEnum.String);

        expect(() => db.unionTables('A', 'B', 'U'))
            .toThrow('Tables have different number of columns.');
    });

    test('Union_Throws_When_ColumnNameMismatch', () => {
        const db = new Database('DB');
        db.addTable('A');
        db.addTable('B');

        const A = db.getTable('A');
        const B = db.getTable('B');

        A.addColumn('Id', DbTypeEnum.Integer);
        B.addColumn('ID', DbTypeEnum.Integer);

        expect(() => db.unionTables('A', 'B', 'U'))
            .toThrow('Column mismatch \'Id\' vs \'ID\'');
    });

    test('Union_Throws_When_ColumnTypeMismatch', () => {
        const db = new Database('DB');
        db.addTable('A');
        db.addTable('B');

        const A = db.getTable('A');
        const B = db.getTable('B');

        A.addColumn('Id', DbTypeEnum.Integer);
        B.addColumn('Id', DbTypeEnum.String);

        expect(() => db.unionTables('A', 'B', 'U'))
            .toThrow('Type mismatch for \'Id\'');
    });
});
