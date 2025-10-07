import React from 'react';
import TableRow from './TableRow';
import type { Row } from '../../core/db/Row';
import type { Column } from '../../core/db/Column';
import { TableEvents, type Table } from '../../core/db/Table';
import { ContextMenuContext } from '../ContextMenuContext';
import type { ContextMenuItem } from '../ContextMenu';

interface TableViewProps {
    table: Table;
    isEditable: boolean;
}
interface TableViewState {
    tableName: string;
    rows : ReadonlyArray<Row>;
    columns : ReadonlyArray<Column>;
}

export default class TableView extends React.Component<TableViewProps, TableViewState> {
    static contextType = ContextMenuContext;
    declare context: React.ContextType<typeof ContextMenuContext>;

    constructor (props: TableViewProps) {
        super(props);

        this.state = {
            tableName: props.table?.name ?? '',
            rows: [],
            columns: []
        };

        this.handleCellValueChange = this.handleCellValueChange.bind(this);
        this.setNewTableRows = this.setNewTableRows.bind(this);
        this.setNewTableColumns = this.setNewTableColumns.bind(this);
        this.onCellContextMenu = this.onCellContextMenu.bind(this);
    }

    componentDidMount (): void {
        this.setNewTableRows();
        this.setNewTableColumns();
        this.props.table?.on(TableEvents.rowsChanged, this.setNewTableRows);
        this.props.table?.on(TableEvents.columnsChanged, this.setNewTableColumns);
    }

    componentDidUpdate (prevProps: Readonly<TableViewProps>, prevState: Readonly<TableViewState>, snapshot?: any): void {
        if (prevProps.table !== this.props.table) {
            prevProps.table?.off(TableEvents.rowsChanged, this.setNewTableRows);
            prevProps.table?.off(TableEvents.columnsChanged, this.setNewTableColumns);
            this.setNewTableRows();
            this.setNewTableColumns();
            this.setState({ tableName: this.props.table?.name ?? '' });
            this.props.table?.on(TableEvents.rowsChanged, this.setNewTableRows);
            this.props.table?.on(TableEvents.columnsChanged, this.setNewTableColumns);
        }
    }

    componentWillUnmount (): void {
        this.props.table?.off(TableEvents.rowsChanged, this.setNewTableRows);
        this.props.table?.off(TableEvents.columnsChanged, this.setNewTableColumns);
    }

    private handleCellValueChange (rowIndex: number, colIndex: number, newValue: string): void {
        try {
            this.props.table.changeValue(newValue, colIndex, rowIndex);
        } catch (error) {
            alert(error.message);
        }
    }

    private setNewTableRows (): void {
        const newRows = [...(this.props.table?.rows ?? [])];
        this.setState({ rows: newRows });
    }

    private setNewTableColumns (): void {
        const newColumns = [...(this.props.table?.columns ?? [])];
        this.setState({ columns: newColumns });
    }

    private onCellContextMenu (event: React.MouseEvent<HTMLTableCellElement>, rowIndex: number, colIndex: number): void {
        event.preventDefault();
        const items = this.getContextMenuItems(rowIndex, colIndex);
        if (items.length === 0) {
            return;
        }
        this.context.setContextMenuProps({
            items,
            parentElement: event.currentTarget,
            width: 'fit-content'
        });
    }

    private getContextMenuItems (rowIndex: number, colIndex: number): ContextMenuItem[] {
        const items: ContextMenuItem[] = [];
        if (isValidNumber(rowIndex) && rowIndex >= 0) {
            items.push({
                label: 'Delete Row',
                onClick: () => this.props.table.deleteRow(rowIndex)
            });
        }

        if (isValidNumber(colIndex) && colIndex >= 0) {
            items.push({
                label: 'Delete Column',
                onClick: () => this.props.table.deleteColumn(colIndex)
            });
        }

        return items;
    }

    render (): React.ReactNode {
        const { isEditable } = this.props;
        const { rows, columns, tableName } = this.state;
        if (!isValidArray(columns)) {
            return null;
        }

        return (
            <div className="table-view">
                <table>
                    <thead>
                        <tr>
                            {columns.map((col, index) => (
                                <th key={col.name} onContextMenu={(e) => this.onCellContextMenu(e, null, index)}>
                                    {col.name}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, rowIndex) => (
                            <TableRow
                                key={`row-${tableName}-${row.toString()}-${rowIndex}`}
                                row={row}
                                rowIndex={rowIndex}
                                columns={columns}
                                onCellValueChange={this.handleCellValueChange}
                                isEditable={isEditable}
                                onCellContextMenu={this.onCellContextMenu}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }
}