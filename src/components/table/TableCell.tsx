import React from 'react';
import type { Column } from '../../core/db/Column';
import TextBox from '../TextBox';

interface TableCellState {
    cellValue: string;
    editing: boolean;
    showTooltip: boolean;
}

interface TableCellProps {
    value: string;
    column: Readonly<Column>;
    rowIndex: number;
    colIndex: number;
    isEditable: boolean;
    onValueChange?: (rowIndex: number, colIndex: number, newValue: string) => void;
    onContextMenu?: (event: React.MouseEvent<HTMLTableCellElement>, rowIndex: number, colIndex: number) => void;
}

export default class TableCell extends React.Component<TableCellProps, TableCellState> {
    private _spanRef = React.createRef<HTMLSpanElement>();
    private resizeObserver?: ResizeObserver;

    constructor (props: TableCellProps) {
        super(props);
        this.state = {
            cellValue: props.value,
            editing: false,
            showTooltip: false
        };

        this.handleDoubleClick = this.handleDoubleClick.bind(this);
        this.handleChange = this.handleChange.bind(this);
        this.handleBlur = this.handleBlur.bind(this);
        this.onKeyDown = this.onKeyDown.bind(this);
        this.checkOverflow = this.checkOverflow.bind(this);
    }

    componentDidMount (): void {
        this.checkOverflow();
        if (this._spanRef.current) {
            this.resizeObserver = new ResizeObserver(() => this.checkOverflow());
            this.resizeObserver.observe(this._spanRef.current);
        }
    }

    private checkOverflow (): void {
        const el = this._spanRef.current;
        if (el) {
            const isOverflowing = el.scrollWidth > el.clientWidth;
            if (isOverflowing !== this.state.showTooltip) {
                this.setState({ showTooltip: isOverflowing });
            }
        }
    }

    private handleDoubleClick (): void {
        if (this.props.isEditable) {
            this.setState({ editing: true });
        }
    }

    private handleChange (newValue: string): void {
        this.setState({ cellValue: newValue });
    }

    private handleBlur (): void {
        this.notifyValueChange();
    }

    private onKeyDown (e: React.KeyboardEvent<HTMLInputElement>): void {
        switch (e.key) {
        case 'Escape':
            this.setState({ cellValue: this.props.value, editing: false });
            return;
        case 'Enter':
            this.notifyValueChange();
            return;
        default:
            return;
        }
    }

    private notifyValueChange (): void {
        const newValue = this.state.cellValue.trim();
        if (!this.props.column.isValid(newValue) && newValue !== '') {
            alert(`Value "${newValue}" is not valid for column type ${this.props.column.type}`);
            this.setState({ cellValue: this.props.value, editing: false });
            return;
        }

        this.setState({ editing: false });
        this.props.onValueChange(this.props.rowIndex, this.props.colIndex, newValue);
    }

    render (): React.ReactNode {
        const { rowIndex, colIndex, onContextMenu } = this.props;
        const { cellValue, editing, showTooltip } = this.state;

        return (
            <td onDoubleClick={this.handleDoubleClick}
                data-tooltip-id="tabular-tooltip"
                data-tooltip-content={showTooltip ? cellValue : ''}
                onContextMenu={(e) => onContextMenu(e, rowIndex, colIndex)}>
                {editing && (
                    <TextBox
                        id={`cell-${rowIndex}-${colIndex}-input`}
                        type="text"
                        value={cellValue}
                        onValueChange={this.handleChange}
                        onBlur={this.handleBlur}
                        onKeyDown={this.onKeyDown}
                    />
                )}
                <span style={{ display: editing ? 'none' : 'inline-block' }} ref={this._spanRef} >{cellValue}</span>
            </td>
        );
    }
}