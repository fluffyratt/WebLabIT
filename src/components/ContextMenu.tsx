import React from 'react';

export interface ContextMenuItem {
  label: string;
  isSelected?: boolean;
  onClick: () => void;
}

export interface ContextMenuProps {
  items: ContextMenuItem[];
  parentElement: HTMLElement;
  onClose?: () => void;
  width?: number | string;
}

interface ContextMenuState {
  x: number;
  y: number;
  width: number | string;
}

export class ContextMenu extends React.Component<ContextMenuProps, ContextMenuState> {
    private menuRef = React.createRef<HTMLUListElement>();
    private readonly MENU_OFFSET = 0;

    constructor (props: ContextMenuProps) {
        super(props);

        this.state = {
            x: 0,
            y: 0,
            width: props.width ?? props.parentElement.offsetWidth
        };

        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleDocumentMouseDown = this.handleDocumentMouseDown.bind(this);
        this.positionMenu = this.positionMenu.bind(this);
        this.onItemClicked = this.onItemClicked.bind(this);
    }

    componentDidMount (): void {
        requestAnimationFrame(() => this.positionMenu());
        window.addEventListener('resize', this.positionMenu, { passive: true });
        window.addEventListener('scroll', this.positionMenu, { passive: true });
        document.addEventListener('mousedown', this.handleDocumentMouseDown, true);
        document.addEventListener('keydown', this.handleKeyDown, true);
    }

    componentDidUpdate (prevProps: ContextMenuProps): void {
        if (prevProps.parentElement !== this.props.parentElement || prevProps.items !== this.props.items) {
            this.positionMenu();
        }
    }

    componentWillUnmount (): void {
        window.removeEventListener('resize', this.positionMenu);
        window.removeEventListener('scroll', this.positionMenu);
        document.removeEventListener('mousedown', this.handleDocumentMouseDown, true);
        document.removeEventListener('keydown', this.handleKeyDown, true);
    }

    private handleKeyDown (e: KeyboardEvent): void {
        if (e.key === 'Escape') {
            this.props.onClose();
        }
    }

    private handleDocumentMouseDown (e: MouseEvent): void {
        const menu = this.menuRef.current;
        if (!isNullOrUndefined(menu) && !menu.contains(e.target as Node)) {
            this.props.onClose();
        }
    }

    private positionMenu (): void {
        const parentRect = this.props.parentElement.getBoundingClientRect();
        const menu = this.menuRef.current;

        let desiredLeft = parentRect.left + window.scrollX;
        let desiredTop = parentRect.bottom + window.scrollY + this.MENU_OFFSET;

        const vwLeft = window.scrollX;
        const vwTop = window.scrollY;
        const vwRight = vwLeft + window.innerWidth;
        const vwBottom = vwTop + window.innerHeight;

        let w = 0,
            h = 0;
        if (!isNullOrUndefined(menu)) {
            const prevVis = menu.style.visibility;
            const prevDisp = menu.style.display;

            if (!isValidNumber(menu.offsetWidth) || !isValidNumber(menu.offsetHeight)) {
                menu.style.visibility = 'hidden';
                menu.style.display = 'block';
            }
            w = menu.offsetWidth;
            h = menu.offsetHeight;
            menu.style.visibility = prevVis;
            menu.style.display = prevDisp;
        }

        if (isValidNumber(w) && desiredLeft + w > vwRight) {
            desiredLeft = Math.max(vwLeft, parentRect.right + window.scrollX - w);
        }
        if (isValidNumber(h) && desiredTop + h > vwBottom) {
            const above = parentRect.top + window.scrollY - h - this.MENU_OFFSET;
            desiredTop = above >= vwTop ? above : Math.max(vwTop, vwBottom - h);
        }

        if (isValidNumber(w)) desiredLeft = Math.min(Math.max(desiredLeft, vwLeft), vwRight - w);
        if (isValidNumber(h)) desiredTop = Math.min(Math.max(desiredTop, vwTop), vwBottom - h);

        this.setState({ x: desiredLeft, y: desiredTop });
    }

    private onItemClicked (item: ContextMenuItem) : void {
        try {
            item.onClick();
        } catch (error) {
            alert(error.message);
        } finally {
            this.props.onClose();
        }
    }

    render (): React.ReactNode {
        const { items } = this.props;
        if (!isValidArray(items)) return null;

        const { x, y, width } = this.state;

        return (
            <ul
                ref={this.menuRef}
                className="context-menu"
                style={{ top: y, left: x, width }}
                onContextMenu={(e) => e.preventDefault()}
            >
                {items.map((item, index) => (
                    <li
                        key={index}
                        className={`context-menu-item ${item.isSelected ? 'active' : ''}`}
                        onClick={() => this.onItemClicked(item)}
                    >
                        {item.label}
                    </li>
                ))}
            </ul>
        );
    }
}
