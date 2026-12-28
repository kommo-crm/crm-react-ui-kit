import React from 'react';

import { getPlainText } from '..';

describe('getPlainText', () => {
  it.each([
    ['a string', 'Sales', 'Sales'],
    ['strings and numbers', ['Leads (', 0, ')'], 'Leads (0)'],
    ['an element inside', ['Sales ', <b key="b">1</b>], undefined],
    ['an empty string', '', undefined],
    ['nothing', undefined, undefined],
    ['booleans and null', [false, null, true], undefined],
  ])('should return the text of %s', (_, children, expected) => {
    expect(getPlainText(children)).toBe(expected);
  });
});
