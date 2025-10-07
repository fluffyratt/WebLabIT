import React from 'react';
import type { ContextMenuItem } from './ContextMenu';
import { ContextMenuContext } from './ContextMenuContext';

export interface ComboBoxItem {
    text: string;
    tag?: any;
}

interface ComboBoxProps {
    items: ComboBoxItem[];
    selectedItem: ComboBoxItem;
    onSelectedItemChange?: (item: ComboBoxItem) => void;
}

export default class ComboBox extends React.Component<ComboBoxProps> {
    static contextType = ContextMenuContext;
    declare context: React.ContextType<typeof ContextMenuContext>;
    private wrapperRef = React.createRef<HTMLDivElement>();

    constructor (props: ComboBoxProps) {
        super(props);
        this.state = {
            isOpen: false
        };

        this.openContextMenu = this.openContextMenu.bind(this);
        this.selectItem = this.selectItem.bind(this);
    }

    openContextMenu (): void {
        const menuItems = this.getMenuItems();
        this.context.setContextMenuProps({
            items: menuItems,
            parentElement: this.wrapperRef.current
        });
    }

    selectItem (item: ComboBoxItem): void {
        this.setState({ isOpen: false });
        this.props.onSelectedItemChange(item);
    }

    private getMenuItems (): ContextMenuItem[] {
        return this.props.items.map(item => ({
            label: item.text,
            isSelected: item.text === this.props.selectedItem.text,
            onClick: () => this.selectItem(item)
        }));
    }

    render (): React.ReactNode {
        const { selectedItem } = this.props;

        return (
            <div className="comboBox" ref={this.wrapperRef}>
                <div className="comboBox-selected" onClick={this.openContextMenu}>
                    {selectedItem.text}
                </div>
            </div>
        );
    }
}
