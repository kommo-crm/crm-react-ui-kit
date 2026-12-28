import React from 'react';

import { type SelectItem } from '../../../Select.types';
import { createDefaultFilter } from '../createDefaultFilter';

const item = (option: string, title?: string): SelectItem => ({
  value: option,
  option,
  title,
});

const elementItem = (title: string): SelectItem => ({
  value: title,
  option: React.createElement('b', null, 'Visible label'),
  title,
});

const matches = (query: string, selectItem: SelectItem) =>
  createDefaultFilter(query)(selectItem);

describe('createDefaultFilter', () => {
  it('should match every option for an empty query', () => {
    expect(matches('', item('Euro'))).toBe(true);
    expect(matches('', elementItem(''))).toBe(true);
  });

  it('should match a part of a word, case-insensitive', () => {
    expect(matches('EUR', item('euro'))).toBe(true);
    expect(matches('ro', item('Euro'))).toBe(true);
    expect(matches('dollar', item('Euro'))).toBe(false);
  });

  it('should match query words in any order, each inside a word of the option', () => {
    expect(matches('sal tem', item('Sales template'))).toBe(true);
    expect(matches('tem sal', item('Sales template'))).toBe(true);
    expect(matches('sal  tem', item('Sales template'))).toBe(true);
    expect(matches('sales template x', item('Sales template'))).toBe(false);
  });

  it('should need a word of the option for each word of the query', () => {
    expect(matches('sa sal', item('Sales template'))).toBe(false);
    expect(matches('sa sal', item('Sales salary'))).toBe(true);
  });

  it('should try another word of the option when the first match blocks the next query word', () => {
    expect(matches('a ab', item('ab a'))).toBe(true);
  });

  it('should check a long query of words found in many option words without trying every order', () => {
    const title = Array.from({ length: 14 }, (_, index) => `a${index}`).join(
      ' '
    );

    const start = performance.now();

    expect(matches(`${'a '.repeat(13)}z`, item(title))).toBe(false);
    expect(matches(`${'a '.repeat(13)}a13`, item(title))).toBe(true);
    expect(performance.now() - start).toBeLessThan(1000);
  });

  it('should count repeated words in a long query', () => {
    const repeated = 'a '.repeat(800);
    const check = createDefaultFilter(repeated + 'other');
    const start = performance.now();

    expect(check(item('other ' + 'ab '.repeat(800)))).toBe(true);
    expect(check(item('other ' + 'ab '.repeat(799) + 'z'))).toBe(false);
    expect(performance.now() - start).toBeLessThan(250);
  });

  it('should treat special characters of the query as text', () => {
    expect(matches('(eu', item('Euro (EU)'))).toBe(true);
    expect(matches('+1', item('Phone +1'))).toBe(true);
    expect(matches('.', item('U.S. Dollar'))).toBe(true);
    expect(matches('.*', item('Euro'))).toBe(false);
  });

  it('should search by title when it is given', () => {
    expect(matches('kwanza', item('AOA', 'Angolan Kwanza'))).toBe(true);
    expect(matches('aoa', item('AOA', 'Angolan Kwanza'))).toBe(false);
  });

  it('should check the new title when an option changes under the same query', () => {
    const currency = item('GBP', 'British Pound');
    const check = createDefaultFilter('sterling');

    expect(check(currency)).toBe(false);
    currency.title = 'Pound sterling';
    expect(check(currency)).toBe(true);
  });

  it('should search by title for an option that is an element', () => {
    expect(matches('wel', elementItem('Welcome bot'))).toBe(true);
    expect(matches('visible', elementItem('Welcome bot'))).toBe(false);
  });

  it('should match nothing but an empty query for an element option with an empty title', () => {
    expect(matches('a', elementItem(''))).toBe(false);
  });
});
