import { findText, getCompletion } from '../utils/findText';

describe('findText', () => {
  it.each([
    ['Blue Harbor', 'HAR', ['Blue ', 'Har', 'bor']],
    ['Harbor (UK) + Sons', '(uk) +', ['Harbor ', '(UK) +', ' Sons']],
    ['no, no', 'no', ['', 'no', ', no']],
  ])(
    'should split %p by the first %p',
    (text, query, [before, match, after]) => {
      expect(findText(text, query)).toEqual({ before, match, after });
    }
  );

  /**
   * `İ` becomes two characters in lower case and would shift the match.
   */
  it('should keep the place of a match after a letter that gets longer', () => {
    expect(findText('İİ Nova', 'nova')).toEqual({
      before: 'İİ ',
      match: 'Nova',
      after: '',
    });
  });

  it.each(['', 'zzz'])('should find nothing for %p', (query) => {
    expect(findText('Nova', query)).toBeNull();
  });
});

describe('getCompletion', () => {
  it.each([
    ['Nova Logistics', '', 'Nova Logistics'],
    ['Nova Logistics', 'NO', 'va Logistics'],
    ['Nova Logistics', 'log', ''],
    ['Nova', 'nova', ''],
  ])('should complete %p after %p with %p', (text, typed, expected) => {
    expect(getCompletion(text, typed)).toBe(expected);
  });
});
