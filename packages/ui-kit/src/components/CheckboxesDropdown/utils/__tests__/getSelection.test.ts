import { getSelection } from '../getSelection';

const ITEMS = [
  { value: 'ny', option: 'New York' },
  { value: 'la', option: 'Los Angeles' },
];

describe('getSelection', () => {
  it.each([
    ['none without selected values', [], ITEMS, 'none'],
    ['some with a part of the options', ['ny'], ITEMS, 'some'],
    ['all with every option', ['ny', 'la'], ITEMS, 'all'],
    [
      'all with every option and a value not among them',
      ['ny', 'la', 'ch'],
      ITEMS,
      'all',
    ],
    ['some with values and no options', ['ny'], [], 'some'],
  ])('should return %s', (_, values, items, expected) => {
    expect(getSelection(new Set(values), items, true)).toBe(expected);
  });

  it('should return some for an incomplete list with every option selected', () => {
    expect(getSelection(new Set(['ny', 'la']), ITEMS, false)).toBe('some');
  });
});
