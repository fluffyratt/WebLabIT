export class Row {
    private _valuesList: string[];

    constructor (valuesList?: string[]) {
        this._valuesList = valuesList ?? [];
    }

    get ValuesList (): string[] { return this._valuesList;}

    toString (): string {
        return this.ValuesList.map(v => v ?? '').join('\u001F');
    }
}