import type { Database } from '../../core/db/Database';
import { DbTypeEnum } from '../../core/db/DbTypeEnum';
import { TableEvents, type Table } from '../../core/db/Table';
import Button from '../Button';
import type { ComboBoxItem } from '../ComboBox';
import ComboBox from '../ComboBox';
import TextBox from '../TextBox';
import ToolBarSectionBase from './ToolBarSectionBase';

interface TableInteractionSectionProps {
    database: Database;
    selectedTable: Table;
    onAddTable: (tableName: string) => void;
}

interface TableInteractionSectionState {
    tableName: string;
    columnName: string;
    selectedTypeMenuItem: ComboBoxItem;
    columnsCount: number;
}

export default class TableInteractionSection extends ToolBarSectionBase<TableInteractionSectionProps, TableInteractionSectionState> {
    private menuItems: ComboBoxItem[];

    constructor (props: TableInteractionSectionProps) {
        super(props);
        this.menuItems = this.getAvailableTypesMenuItems();
        this.state = {
            tableName: '',
            columnName: '',
            selectedTypeMenuItem: this.menuItems[0],
            columnsCount: props.selectedTable?.columns.length ?? 0
        };

        this.handleAddTable = this.handleAddTable.bind(this);
        this.handleAddColumn = this.handleAddColumn.bind(this);
        this.handleAddRow = this.handleAddRow.bind(this);
        this.handleTableNameChange = this.handleTableNameChange.bind(this);
        this.handleColumnNameChange = this.handleColumnNameChange.bind(this);
        this.handleTypeMenuItemChange = this.handleTypeMenuItemChange.bind(this);
        this.updateColumnsCount = this.updateColumnsCount.bind(this);

        props.selectedTable?.on(TableEvents.columnsChanged, this.updateColumnsCount);
    }

    componentDidUpdate (prevProps: Readonly<TableInteractionSectionProps>, prevState: Readonly<TableInteractionSectionState>, snapshot?: any): void {
        if (prevProps.selectedTable !== this.props.selectedTable) {
            prevProps.selectedTable?.off(TableEvents.columnsChanged, this.updateColumnsCount);
            this.updateColumnsCount();
            this.props.selectedTable?.on(TableEvents.columnsChanged, this.updateColumnsCount);
        }
    }

    componentWillUnmount (): void {
        this.props.selectedTable?.off(TableEvents.columnsChanged, this.updateColumnsCount);
    }

    protected override getLabel (): string { return 'Table interaction'; }

    private getAvailableTypesMenuItems (): ComboBoxItem[] {
        const types = [DbTypeEnum.Char, DbTypeEnum.Integer, DbTypeEnum.Real, DbTypeEnum.String, DbTypeEnum.Time, DbTypeEnum.TimeInvl];
        const menuItems = types.map(type => ({ text: type.toString(), tag: type }));

        return menuItems;
    }

    private handleAddTable (): void {
        try {
            this.props.database.addTable(this.state.tableName);
        } catch (error) {
            alert(error.message);
            return;
        }
        this.props.onAddTable(this.state.tableName);
    }

    private handleAddColumn (): void {
        try {
            this.props.selectedTable.addColumn(this.state.columnName, this.state.selectedTypeMenuItem.tag);
        } catch (error) {
            alert(error.message);
        }
    }

    private handleAddRow (): void {
        try {
            this.props.selectedTable.addRow();
        } catch (error) {
            alert(error.message);
        }
    }

    private handleTableNameChange (newValue: string): void {
        this.setState({ tableName: newValue });
    }

    private handleColumnNameChange (newValue: string): void {
        this.setState({ columnName: newValue });
    }

    private handleTypeMenuItemChange (item: ComboBoxItem): void {
        this.setState({ selectedTypeMenuItem: item });
    }

    private updateColumnsCount (): void {
        this.setState({ columnsCount: this.props.selectedTable?.columns.length ?? 0 });
    }

    protected override renderButtonsSection (): React.ReactNode {
        const { selectedTable } = this.props;
        const { tableName, columnName, columnsCount } = this.state;

        const isHasDb = !isNullOrUndefined(this.props.database);
        const isHasTable = !isNullOrUndefined(selectedTable);
        const isHasColumn = isHasTable && columnsCount > 0;
        const isTableNameValid = isValidString(tableName.trim());
        const isColumnNameValid = isValidString(columnName.trim());
        return (
            <>
                <Button
                    onClick={this.handleAddTable}
                    disabled={!isHasDb || !isTableNameValid}
                    disabledTooltip={!isHasDb ? 'No database to add table' : 'Table name is invalid'}>
                    Add table
                </Button>
                <Button
                    onClick={this.handleAddColumn}
                    disabled={!isHasDb || !isHasTable || !isColumnNameValid}
                    disabledTooltip={!isHasTable ? 'No table selected' : 'Column name is invalid'}>
                    Add column
                </Button>
                <Button
                    onClick={this.handleAddRow}
                    disabled={!isHasColumn}
                    disabledTooltip={!isHasColumn ? 'No column selected' : ''}>
                    Add row
                </Button>
            </>
        );
    }

    protected override renderInputsSection (): React.ReactNode {
        return (
            <>
                <TextBox id='tableName'
                    label="Table name"
                    value={this.state.tableName}
                    onValueChange={this.handleTableNameChange}
                    withoutSpecialChars={true} />
                <div className='column-inputs'>
                    <TextBox id='columnName'
                        label="Column name"
                        value={this.state.columnName}
                        onValueChange={this.handleColumnNameChange}
                        withoutSpecialChars={true} />
                    <ComboBox items={this.menuItems}
                        selectedItem={this.state.selectedTypeMenuItem}
                        onSelectedItemChange={this.handleTypeMenuItemChange} />
                </div>
            </>
        );
    }

}