import { getListName } from '../components/List/getListName';

import '@testing-library/jest-dom';

/**
 * Renders a field and returns the names of it and of its list.
 */
const getNames = (html: string) => {
  document.body.innerHTML = html;

  const input = document.querySelector('input');
  const list = document.body.appendChild(document.createElement('ul'));

  list.setAttribute('role', 'listbox');
  Object.entries(getListName(input)).forEach(([name, value]) =>
    list.setAttribute(name, value)
  );

  return { input, list };
};

describe('getListName', () => {
  it.each([
    [
      'Company name',
      '<p id="name">Company name</p><input aria-labelledby="name" aria-label="Field" />',
    ],
    [
      'Company',
      '<label for="field">Label</label><input id="field" aria-label="Company" />',
    ],
    [
      'Company of the lead',
      '<label for="field">Company</label><label for="field">of the lead</label><input id="field" title="Title" />',
    ],
    ['Company', '<label>Company<i aria-hidden="true">*</i><input /></label>'],
    ['Company', '<input title="Company" placeholder="Type a name" />'],
  ])('should return %p, as the browser does for %s', (name, html) => {
    const { input, list } = getNames(html);

    expect(input).toHaveAccessibleName(name);
    expect(list).toHaveAccessibleName(name);
  });

  it('should return no name for a field without one', () => {
    expect(getListName(document.createElement('input'))).toEqual({});
    expect(getListName(null)).toEqual({});
  });
});
