import React from 'react';
import type { Row } from '../../core/db/Row';
import type { Column } from '../../core/db/Column';
import TableCell from './TableCell';

interface TableRowProps {
    row: Readonly<Row>;
    rowIndex: number;
    columns: ReadonlyArray<Column>;
    onCellValueChange?: (rowIndex: number, colIndex: number, newValue: string) => void;
    isEditable: boolean;
    onCellContextMenu?: (event: React.MouseEvent<HTMLTableCellElement>, rowIndex: number, colIndex: number) => void;
}

export default class TableRow extends React.Component<TableRowProps> {
    render (): React.ReactNode {
        const { row, rowIndex, columns, onCellValueChange, isEditable, onCellContextMenu } = this.props;
        return (
            <tr>
                {columns.map((col, colIndex) => (
                    <TableCell
                        key={`row-${rowIndex}-cell-${colIndex}`}
                        value={row.ValuesList[colIndex]}
                        column={col}
                        rowIndex={rowIndex}
                        colIndex={colIndex}
                        isEditable={isEditable}
                        onValueChange={onCellValueChange}
                        onContextMenu={onCellContextMenu}
                    />
                ))}
            </tr>
        );
    }
}