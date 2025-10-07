import { DatabaseEvents, type Database } from '../../core/db/Database';
import type { Table } from '../../core/db/Table';
import Button from '../Button';
import TextBox from '../TextBox';
import ToolBarSectionBase from './ToolBarSectionBase';

interface UnionTablesInteractionSectionProps {
    database: Database;
    temporalTablesNames: string[];
    onAddTemporaryTable: (table: Table) => void;
}

interface UnionTablesInteractionSectionState {
    unionTable1Name: string;
    unionTable2Name: string;
    tablesCount: number;
}

export default class UnionTablesInteractionSection extends ToolBarSectionBase<UnionTablesInteractionSectionProps, UnionTablesInteractionSectionState> {
    constructor (props: UnionTablesInteractionSectionProps) {
        super(props);

        this.state = {
            unionTable1Name: '',
            unionTable2Name: '',
            tablesCount: props.database?.countOfTables() ?? 0
        };

        this.handleUnionTable1NameChange = this.handleUnionTable1NameChange.bind(this);
        this.handleUnionTable2NameChange = this.handleUnionTable2NameChange.bind(this);
        this.handleUnionTables = this.handleUnionTables.bind(this);
        this.updateTablesCount = this.updateTablesCount.bind(this);

        props.database?.on(DatabaseEvents.tablesChanged, this.updateTablesCount);
    }

    componentDidUpdate (prevProps: Readonly<UnionTablesInteractionSectionProps>, prevState: Readonly<UnionTablesInteractionSectionState>, snapshot?: any): void {
        if (prevProps.database !== this.props.database) {
            prevProps.database?.off(DatabaseEvents.tablesChanged, this.updateTablesCount);
            this.updateTablesCount();
            this.props.database?.on(DatabaseEvents.tablesChanged, this.updateTablesCount);
        }
    }

    componentWillUnmount (): void {
        this.props.database?.off(DatabaseEvents.tablesChanged, this.updateTablesCount);
    }

    protected override getLabel (): string { return 'Operations with tables'; }

    private handleUnionTables (distinct: boolean): void {
        const table1Name = this.state.unionTable1Name.trim();
        const table2Name = this.state.unionTable2Name.trim();
        let unionTableName = `${table1Name}_union_${table2Name}${(distinct ? '_distinct' : '')}`;
        unionTableName = this.ensureUniqueName(unionTableName);

        const { database, onAddTemporaryTable } = this.props;
        try {
            const table = database.unionTables(table1Name, table2Name, unionTableName, distinct);
            onAddTemporaryTable(table);
        } catch (error) {
            alert(error.message);
        }
    }

    private ensureUniqueName (baseName: string): string {
        const { database, temporalTablesNames } = this.props;
        if (baseName.trim().length === 0) baseName = 'temp';
        let name = baseName;
        let index = 1;
        while (database.tableExists(name) || temporalTablesNames.includes(name)) {
            name = baseName + index;
            index++;
        }
        return name;
    }

    private handleUnionTable1NameChange (newValue: string): void {
        this.setState({ unionTable1Name: newValue });
    }

    private handleUnionTable2NameChange (newValue: string): void {
        this.setState({ unionTable2Name: newValue });
    }

    private updateTablesCount = (): void => {
        this.setState({ tablesCount: this.props.database?.countOfTables() ?? 0 });
    };

    protected override renderButtonsSection (): React.ReactNode {
        const disabledTooltip = this.getDisabledTooltipText();
        const isCanUnion = !isValidString(disabledTooltip);

        return (
            <>
                <Button
                    onClick={() => this.handleUnionTables(false)}
                    disabled={!isCanUnion}
                    disabledTooltip={disabledTooltip}>
                    Union all
                </Button>
                <Button
                    onClick={() => this.handleUnionTables(true)}
                    disabled={!isCanUnion}
                    disabledTooltip={disabledTooltip}>
                    Union distinct
                </Button>
            </>
        );
    }

    private getDisabledTooltipText (): string {
        const db = this.props.database;
        const { unionTable1Name, unionTable2Name } = this.state;

        if (isNullOrUndefined(db)) {
            return 'No database to union tables';
        }

        if (db.countOfTables() <= 1) {
            return 'Not enough tables to union';
        }

        if (!isValidString(unionTable1Name.trim())) {
            return 'Table1 name is invalid';
        }

        if (!isValidString(unionTable2Name.trim())) {
            return 'Table2 name is invalid';
        }

        if (unionTable1Name.trim() === unionTable2Name.trim()) {
            return 'Table names must be different';
        }

        return '';
    }

    protected override renderInputsSection (): React.ReactNode {
        return (
            <>
                <TextBox id='unionTable1Name'
                    label="Union table1 name"
                    value={this.state.unionTable1Name}
                    onValueChange={this.handleUnionTable1NameChange} />
                <TextBox id='unionTable2Name'
                    label="Union table2 name"
                    value={this.state.unionTable2Name}
                    onValueChange={this.handleUnionTable2NameChange}
                    withoutSpecialChars={true} />
            </>
        );
    }
}