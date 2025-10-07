import React from 'react';

interface TextBoxProps {
    id: string;
    label?: string;
    value: string;
    type?: string;
    className?: string;
    onValueChange: (newValue: string) => void;
    onBlur?: () => void;
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    withoutSpecialChars?: boolean;
}

export default class TextBox extends React.Component<TextBoxProps> {
    static defaultProps = {
        withoutSpecialChars: false
    };

    constructor (props: TextBoxProps) {
        super(props);

        this.onChange = this.onChange.bind(this);
        this.onSubmit = this.onSubmit.bind(this);
    }

    private onChange (e: React.ChangeEvent<HTMLInputElement>): void {
        const value = e.target.value;
        const specialCharPattern = /[^a-zA-Z0-9\s]/;

        if (this.props.withoutSpecialChars && specialCharPattern.test(value)) {
            return;
        }

        this.props.onValueChange(value);
    };

    private onSubmit (e: React.FormEvent<HTMLFormElement>): void {
        e.preventDefault();
    }

    render (): React.ReactNode {
        const { id, label, value, type = 'text', className, onBlur, onKeyDown } = this.props;

        return (
            <form className={`textbox ${className ?? ''}`.trim()} autoComplete='off' onSubmit={this.onSubmit}>
                <input
                    id={id}
                    type={type}
                    placeholder={label}
                    autoComplete='off'
                    value={value}
                    onChange={this.onChange}
                    onBlur={onBlur}
                    onKeyDown={onKeyDown}
                    autoFocus={true}
                />
                {isValidString(label) ? (<label htmlFor={id}>{label}</label>) : null}
            </form>
        );
    }
}
