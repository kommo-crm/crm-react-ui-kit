import React from 'react';

import { hasContent } from '..';

describe('hasContent', () => {
  it.each([
    ['a text', 'text'],
    ['zero', 0],
    ['an element', <b key="b">text</b>],
    ['an array with a text', [null, 'text']],
  ])('should be true for %s', (_, node) => {
    expect(hasContent(node)).toBe(true);
  });

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['an empty string', ''],
    ['false', false],
    ['true', true],
    ['an empty array', []],
    ['an array of empty values', [null, false, '']],
  ])('should be false for %s', (_, node) => {
    expect(hasContent(node)).toBe(false);
  });
});
