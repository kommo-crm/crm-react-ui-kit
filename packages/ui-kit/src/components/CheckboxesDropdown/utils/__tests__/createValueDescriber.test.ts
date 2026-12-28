import { createValueDescriber } from '../createValueDescriber';

const LABELS = {
  none: 'None selected',
  all: 'All',
  more: (count: number) => `+${count} more`,
};

const VALUE = [
  { value: 'ny', option: 'New York' },
  { value: 'la', option: 'Los Angeles' },
  { value: 'ch', option: 'Chicago' },
];

const getTexts = (maxVisibleValues: number) =>
  createValueDescriber(LABELS, maxVisibleValues)(VALUE, 'some').map(
    (row) => row.text
  );

describe('createValueDescriber', () => {
  it('should return the text of none without a list of options', () => {
    expect(createValueDescriber(LABELS, 5)(VALUE, 'none')).toEqual([
      { text: 'None selected' },
    ]);
  });

  it('should return the text of all without a list of options', () => {
    expect(createValueDescriber(LABELS, 5)(VALUE, 'all')).toEqual([
      { text: 'All' },
    ]);
  });

  it('should list the options up to the limit and count the rest', () => {
    expect(getTexts(2)).toEqual(['New York', 'Los Angeles', '+1 more']);
  });

  it('should list every option within the limit without a row of the rest', () => {
    expect(getTexts(3)).toEqual(['New York', 'Los Angeles', 'Chicago']);
  });

  it('should give each option its title', () => {
    expect(createValueDescriber(LABELS, 1)(VALUE, 'some')[0]).toEqual({
      text: 'New York',
      title: 'New York',
    });
  });

  it.each([
    ['zero', 0],
    ['a negative number', -2],
    ['a fraction below 1', 0.5],
    ['NaN', NaN],
  ])('should show one option for %s', (_, maxVisibleValues) => {
    expect(getTexts(maxVisibleValues)).toEqual(['New York', '+2 more']);
  });

  it('should round a fractional limit down', () => {
    expect(getTexts(2.9)).toEqual(['New York', 'Los Angeles', '+1 more']);
  });

  it('should show every option for Infinity', () => {
    expect(getTexts(Infinity)).toEqual(['New York', 'Los Angeles', 'Chicago']);
  });
});
