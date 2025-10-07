import React from 'react';
import { ContextMenuContext } from './ContextMenuContext';

interface TabsBarProps {
    tabs: string[];
    selectedTab: string;
    onSelectTab: (tab: string) => void;
    onDeleteTable: (tableName: string) => void;
}

export default class TabsBar extends React.Component<TabsBarProps> {
    static contextType = ContextMenuContext;
    declare context: React.ContextType<typeof ContextMenuContext>;

    constructor (props: TabsBarProps) {
        super(props);
    }

    private setSelectedTab (tab: string): void {
        this.props.onSelectTab(tab);
    }

    private handleContextMenu (event: React.MouseEvent<HTMLDivElement>, tab: string): void {
        event.preventDefault();

        this.context.setContextMenuProps({
            items: [
                {
                    label: 'Delete Table',
                    onClick: () => this.props.onDeleteTable(tab)
                }
            ],
            parentElement: event.currentTarget
        });
    }

    render (): React.ReactNode {
        return (
            <div className="tabs-bar">
                {this.props.tabs.map(tab => (
                    <div
                        key={tab}
                        className={`tab${this.props.selectedTab === tab ? ' active' : ''}`}
                        onClick={() => this.setSelectedTab(tab)}
                        onContextMenu={(event) => this.handleContextMenu(event, tab)}
                    >
                        {tab}
                    </div>
                ))}
            </div>
        );
    }
}