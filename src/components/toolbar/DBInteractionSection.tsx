import React from 'react';
import Button from '../Button';
import TextBox from '../TextBox';
import ToolBarSectionBase from './ToolBarSectionBase';
import type { Database } from '../../core/db/Database';
import { DbManager } from '../../core/db/DbManager';

interface DBInteractionSectionProps {
    database: Database;
    onNewDb: (newDb: Database) => void;
}

interface DBInteractionSectionState {
    dbName: string;
}

export default class DBInteractionSection extends ToolBarSectionBase<DBInteractionSectionProps, DBInteractionSectionState> {
    private _fileInputRef = React.createRef<HTMLInputElement>();

    constructor (props: DBInteractionSectionProps) {
        super(props);

        this.state = {
            dbName: ''
        };

        this.handleDBNameChange = this.handleDBNameChange.bind(this);
        this.handleFileChange = this.handleFileChange.bind(this);
        this.handleNewDb = this.handleNewDb.bind(this);
        this.handleSaveDb = this.handleSaveDb.bind(this);
        this.handleOpenClick = this.handleOpenClick.bind(this);
    }

    protected override getLabel (): string { return 'DB interaction'; }

    private handleDBNameChange (newValue: string): void {
        this.setState({ dbName: newValue });
    }

    private async handleFileChange (event: React.ChangeEvent<HTMLInputElement>): Promise<void> {
        try {
            const file = !isNullOrUndefined(event.target.files) ? event.target.files[0] : null;
            if (isNullOrUndefined(file)) { return; }

            const text = await file.text();
            const db = DbManager.deserialize(text);
            this.props.onNewDb(db);
            if (!isNullOrUndefined(event.currentTarget)) {
                event.currentTarget.value = '';
            }
        } catch (error) {
            alert(error.message);
        }
    }

    private handleNewDb (): void {
        const dbName = this.state.dbName.trim();
        const newDb = DbManager.createDB(dbName);
        this.props.onNewDb(newDb);
    }

    private handleOpenClick (): void {
        const ref = this._fileInputRef.current;
        ref?.click();
    }

    private handleSaveDb (): void {
        const db = this.props.database;
        const content = DbManager.serialize(db);

        const blob = new Blob([content], { type: DbManager.DbFormatSaving });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${db.name}.${DbManager.DbFormatSaving}`;
        a.click();
        URL.revokeObjectURL(url);
    }

    protected override renderButtonsSection (): React.ReactNode {
        const isHasDb = !isNullOrUndefined(this.props.database);
        const isDbNameEmpty = this.state.dbName.trim().length === 0;
        return (
            <>
                <Button
                    onClick={this.handleNewDb}
                    disabled={isDbNameEmpty}
                    disabledTooltip="DB name can't be empty">
                    New database
                </Button>
                <Button
                    onClick={this.handleSaveDb}
                    disabled={!isHasDb}
                    disabledTooltip="No database to save">
                    Save database
                </Button>
                <Button onClick={this.handleOpenClick}>
                    Open database
                </Button>
            </>
        );
    }

    protected override renderInputsSection (): React.ReactNode {
        return (
            <>
                <TextBox id='dbName'
                    label="DB name"
                    value={this.state.dbName}
                    onValueChange={this.handleDBNameChange}
                    withoutSpecialChars={true} />
                <input
                    ref={this._fileInputRef}
                    type="file"
                    accept={`.${DbManager.DbFormatSaving}`}
                    className="toolbar-file"
                    onChange={this.handleFileChange}
                />
            </>
        );
    }
}
