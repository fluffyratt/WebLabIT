import '../Extensions';
import { DbManager } from '../core/db/DbManager';
import type { Database } from '../core/db/Database';
import type { Table } from '../core/db/Table';
import { Row } from '../core/db/Row';
import { DbTypeEnum } from '../core/db/DbTypeEnum';

function SetupSampleDb (db: Database): void {
    db.addTable('Products');
    const t1: Table = db.getTable('Products');
    t1.addColumn('Id', DbTypeEnum.Integer);
    t1.addColumn('Name', DbTypeEnum.String);
    t1.addColumn('Price', DbTypeEnum.Real);
    t1.addRow(new Row(['1', 'Bread', '2.5']));
    t1.addRow(new Row(['2', 'Milk', '31.2']));

    db.addTable('Sales');
    const t2: Table = db.getTable('Sales');
    t2.addColumn('ProductId', DbTypeEnum.Integer);
    t2.addColumn('Qty', DbTypeEnum.Integer);
    t2.addRow(new Row(['1', '3']));
    t2.addRow(new Row(['2', '1']));
}

describe('DbManager.Save / Load', () => {
    test('SaveDB_ThenLoadDB_Restores_Exact_Schema_And_Data', () => {
        const original: Database = DbManager.createDB('TestDb');
        SetupSampleDb(original);

        const jsonDb: string = DbManager.serialize(original);

        const restored: Database = DbManager.deserialize(jsonDb);
        const originalTables = ['Products', 'Sales'];

        for (const tableName of originalTables) {
            const tOrig: Table = original.getTable(tableName);
            const tRest: Table = restored.getTable(tableName);

            expect(tRest.columns.length).toBe(tOrig.columns.length);
            for (let i = 0; i < tOrig.columns.length; i++) {
                expect(tRest.columns[i].name).toBe(tOrig.columns[i].name);
                expect(tRest.columns[i].type).toBe(tOrig.columns[i].type);
            }

            expect(tRest.rows.length).toBe(tOrig.rows.length);
            for (let r = 0; r < tOrig.rows.length; r++) {
                const origVals = tOrig.rows[r].ValuesList;
                const restVals = tRest.rows[r].ValuesList;

                expect(restVals.length).toBe(origVals.length);

                const equal =
                    origVals.length === restVals.length &&
                    origVals.every((v, idx) => v === restVals[idx]);

                if (!equal) {
                    throw new Error(
                        `Row ${r} in '${tableName}' differs: ` +
                        `[${origVals.join(',')}] vs [${restVals.join(',')}]`
                    );
                }
            }
        }
    });
});
