import React from 'react';

interface ButtonProps {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
    disabledTooltip?: string;
}

export default class Button extends React.Component<ButtonProps> {
    render (): React.ReactNode {
        const { children, onClick, disabled = false, disabledTooltip } = this.props;

        return (
            <button
                type='button'
                className='button-style'
                onClick={onClick}
                disabled={disabled}
                data-tooltip-content={disabled ? disabledTooltip : ''}
                data-tooltip-id="tabular-tooltip"
            >
                {children}
            </button>
        );
    }
}
