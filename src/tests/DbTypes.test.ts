import '../Extensions';
import { Column } from '../core/db/Column';
import { DbTypeEnum } from '../core/db/DbTypeEnum';

describe('Column.IsValid TimeInvl', () => {
    const col = new Column('Shift', DbTypeEnum.TimeInvl);

    test.each([
        ['08:00-09:30', true],
        ['08:00 - 17:00', true],
        ['09:30\t12:00', true],
        ['18:00-07:59', false],
        ['aa:bb-11:00', false],
        ['10:00', false]
    ])('IsValid("%s") -> %s', (input, expected) => {
        expect(col.isValid(input)).toBe(expected);
    });
});
