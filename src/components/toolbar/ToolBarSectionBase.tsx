import React from 'react';

interface ToolbarProps { }

interface ToolbarState { };

export default abstract class ToolBarSectionBase<Props extends ToolbarProps, State extends ToolbarState> extends React.Component<Props, State> {
    private _label: string;

    constructor (props: Props) {
        super(props);

        this._label = this.getLabel();
    }

    render (): React.ReactNode {
        return (
            <div className="toolbar-group-container">
                <div className="toolbar-group-title">{this._label}</div>
                <div className="toolbar-group">
                    <div className="toolbar-group-buttons">
                        {this.renderButtonsSection()}
                    </div>
                    <div className="toolbar-group-inputs">
                        {this.renderInputsSection()}
                    </div>
                </div>
            </div>
        );
    }

    protected abstract getLabel(): string;

    protected abstract renderButtonsSection(): React.ReactNode;

    protected abstract renderInputsSection(): React.ReactNode;
}
