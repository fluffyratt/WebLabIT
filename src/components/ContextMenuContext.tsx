import React from 'react';
import type { ContextMenuProps } from './ContextMenu';

interface ContextMenuContextValue {
  setContextMenuProps: (props: ContextMenuProps) => void;
  closeContextMenu: () => void;
}

export const ContextMenuContext = React.createContext<ContextMenuContextValue>({
    setContextMenuProps: () => {},
    closeContextMenu: () => {}
});
