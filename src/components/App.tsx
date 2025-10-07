import React from 'react';
import type { Database } from '../core/db/Database';
import { type Table } from '../core/db/Table';
import TabsBar from './TabsBar';
import TableView from './table/TableView';
import DBInteractionSection from './toolbar/DBInteractionSection';
import TableInteractionSection from './toolbar/TableInteractionSection';
import UnionTablesInteractionSection from './toolbar/UnionTablesInteractionSection';
import { Tooltip } from 'react-tooltip';
import { ContextMenu, type ContextMenuProps } from './ContextMenu';
import { ContextMenuContext } from './ContextMenuContext';

interface AppProps { };

interface AppState {
    database: Database;
    selectedTable: Table;
    temporaryTables: Map<string, Table>;
    tableTabs: string[];
    contextMenuProps: ContextMenuProps;
};

export default class App extends React.Component<AppProps, AppState> {
    constructor (props: unknown) {
        super(props);

        this.state = {
            database: null,
            selectedTable: null,
            temporaryTables: new Map<string, Table>(),
            tableTabs: [],
            contextMenuProps: null
        };

        this.onSelectTable = this.onSelectTable.bind(this);
        this.onNewDb = this.onNewDb.bind(this);
        this.onAddTable = this.onAddTable.bind(this);
        this.onDeleteTable = this.onDeleteTable.bind(this);
        this.onContextMenuClose = this.onContextMenuClose.bind(this);
        this.setContextMenuProps = this.setContextMenuProps.bind(this);
        this.onAddTemporaryTable = this.onAddTemporaryTable.bind(this);
    }

    componentDidUpdate (prevProps: Readonly<AppProps>, prevState: Readonly<AppState>, snapshot?: any): void {
        if (prevState.database !== this.state.database) {
            this.updateTableTabs();
        }

        if (prevState.tableTabs !== this.state.tableTabs && isValidArray(this.state.tableTabs) && isNullOrUndefined(this.state.selectedTable)) {
            this.onSelectTable(this.state.tableTabs[0]);
        }
    }

    private onNewDb (database: Database): void {
        this.setState({ database });
    }

    private onAddTable (tableName: string): void {
        this.setState({ tableTabs: [...this.state.tableTabs, tableName] });
        this.onSelectTable(tableName);
    }

    private onDeleteTable (tableName: string): void {
        this.state.database.deleteTable(tableName);
        this.setState(prevState => ({ tableTabs: prevState.tableTabs.filter(tab => tab !== tableName) }));
        this.onSelectTable(this.state.tableTabs[0]);
    }

    private onSelectTable (tableName: string): void {
        if (!isValidString(tableName)) {
            this.setState({ selectedTable: null });
            return;
        }

        try {
            if (this.state.temporaryTables.has(tableName)) {
                const tempTable = this.state.temporaryTables.get(tableName);
                this.setState({ selectedTable: tempTable });
            } else {
                const table = this.state.database.getTable(tableName);
                this.setState({ selectedTable: table });
            }
        } catch (e) {
            alert(e.message);
        }
    }

    private updateTableTabs (): void {
        const db = this.state.database;
        if (isNullOrUndefined(db)) {
            this.setState({ tableTabs: [] });
            return;
        }

        const tableNames = db.getTableNameList();
        const tempTablesNames = Array.from(this.state.temporaryTables.keys());
        const allNames = [...tableNames, ...tempTablesNames];
        this.setState({ tableTabs: allNames });
    }

    private onAddTemporaryTable (table: Table): void {
        this.state.temporaryTables.set(table.name, table);
        this.updateTableTabs();
        this.onSelectTable(table.name);
    }

    private setContextMenuProps (props: ContextMenuProps): void {
        this.setState({ contextMenuProps: props });
    }

    private onContextMenuClose (): void {
        this.setState({ contextMenuProps: null });
    }

    render (): React.ReactNode {
        const { database, tableTabs, selectedTable, contextMenuProps } = this.state;
        const isTempTableSelected = this.state.temporaryTables.has(this.state.selectedTable?.name);

        return (
            <div className="tabular-app">
                <ContextMenuContext.Provider
                    value={{
                        setContextMenuProps: this.setContextMenuProps,
                        closeContextMenu: this.onContextMenuClose
                    }}
                >
                    <div className="toolbar">
                        <DBInteractionSection
                            database={database}
                            onNewDb={this.onNewDb} />
                        <TableInteractionSection
                            database={database}
                            selectedTable={selectedTable}
                            onAddTable={this.onAddTable} />
                        <UnionTablesInteractionSection
                            database={database}
                            temporalTablesNames={Array.from(this.state.temporaryTables.keys())}
                            onAddTemporaryTable={this.onAddTemporaryTable} />
                    </div>
                    <div className="table-content">
                        <TabsBar
                            tabs={tableTabs}
                            selectedTab={selectedTable?.name}
                            onSelectTab={this.onSelectTable}
                            onDeleteTable={this.onDeleteTable}
                        />
                        <TableView
                            table={selectedTable}
                            isEditable={!isTempTableSelected}
                        />
                    </div>
                    <Tooltip id="tabular-tooltip" delayShow={300} place='bottom'/>
                    {!isNullOrUndefined(contextMenuProps) && (
                        <ContextMenu
                            {...contextMenuProps}
                            onClose={this.onContextMenuClose}
                        />
                    )}
                </ContextMenuContext.Provider>
            </div>
        );
    }
}
