export {};

declare global {
    function isValidString (value: string): boolean;
    function isValidNumber (value: number): boolean;
    function isNullOrUndefined<T> (value: T): boolean;
    function isValidArray<T> (value: T[] | ReadonlyArray<T>): boolean;
}

const _global: any = typeof globalThis !== 'undefined' ? globalThis : {};

_global.isNullOrUndefined = function (value: any): boolean {
    if (typeof value === 'undefined' || value === null) {
        return true;
    } else {
        return false;
    }
};

_global.isValidString = function (value: string): boolean {
    return typeof value === 'string' && !isNullOrUndefined(value) && value !== '';
};

_global.isValidNumber = function (value: number): boolean {
    if (typeof value !== 'number' || isNaN(value)) {
        return false;
    } else {
        return true;
    }
};

_global.isValidArray = function (value: []): boolean {
    if (typeof value === 'undefined' || value === null || value.length === 0) {
        return false;
    } else {
        return true;
    }
};