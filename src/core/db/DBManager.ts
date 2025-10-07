import { Database } from './Database';
import { ColumnDto } from './DTOs/ColumnDto';
import { DatabaseDto } from './DTOs/DatabaseDto';
import { RowDto } from './DTOs/RowDto';
import { TableDto } from './DTOs/TableDto';
import { Row } from './Row';

class _DbManager {
    readonly DbFormatSaving = 'json';
    private readonly DbFormat = 'TinyDB';

    createDB (dbname: string): Database | null {
        if (!isValidString(dbname)) return null;
        return new Database(dbname);
    }

    serialize (db: Database): string {
        const dto = new DatabaseDto(
            this.DbFormat,
            1,
            db.name,
            Array.from(db.tablesDict.values()).map(t =>
                new TableDto(
                    t.name,
                    t.columns.map(c => new ColumnDto(c.name, c.type)),
                    t.rows.map(r => new RowDto([...r.ValuesList]))
                ))
        );
        return JSON.stringify(dto, null, 2);
    }

    deserialize (text: string): Database {
        const dto: DatabaseDto = JSON.parse(text);

        if (dto.format !== this.DbFormat) throw new Error('Unknown DB format');
        if (dto.version !== 1) throw new Error(`Unsupported version ${dto.version}`);

        const db = new Database(dto.dbName);
        dto.tables.forEach(t => {
            db.addTable(t.name);
            const table = db.getTable(t.name);

            t.columns.forEach(c => table.addColumn(c.name, c.type));
            t.rows.forEach(r => table.addRow(new Row(r.values)));
        });

        return db;
    }
}

export const DbManager = new _DbManager();