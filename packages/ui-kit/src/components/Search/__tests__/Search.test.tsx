import React, { useState, type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import { noop } from '@ui-kit/utils';

import {
  Search,
  SearchPrimaryTheme,
  type SearchProps,
  SearchIconTheme,
  SearchInputTheme,
  SearchClearTheme,
} from '..';

import '@testing-library/jest-dom';

const renderSearch = (props: Partial<SearchProps> = {}) => {
  const handleChange = jest.fn();

  render(
    <Search theme={SearchPrimaryTheme} onChange={handleChange} {...props}>
      <Search.Icon theme={SearchIconTheme} />
      <Search.Input
        theme={SearchInputTheme}
        placeholder="Search"
        aria-label="Search contacts"
      />
      <Search.Clear theme={SearchClearTheme} />
    </Search>
  );

  return handleChange;
};

const getInput = () => screen.getByRole('textbox', { name: 'Search contacts' });

/**
 * The clear button is hidden from assistive technology, so it has no role
 * to query by.
 */
const queryClear = () => document.querySelector('button');

const SearchWrapper = ({ children }: { children: ReactNode }) => (
  <Search theme={SearchPrimaryTheme} defaultValue="query">
    {children}
  </Search>
);

/**
 * Text of the style that a theme class sets on the element.
 */
const getThemeStyles = (element: HTMLElement) =>
  Array.from(document.head.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .filter((content) =>
      Array.from(element.classList).some((className) =>
        content.startsWith(`.${className} {`)
      )
    )
    .join('');

describe('Search', () => {
  it('should be defined', () => {
    expect(Search).toBeDefined();
    expect(Search.Icon).toBeDefined();
    expect(Search.Input).toBeDefined();
    expect(Search.Clear).toBeDefined();
  });

  itFollowsComponentContract({
    component: Search,
    displayName: 'Search',
    props: {
      theme: SearchPrimaryTheme,
      children: <Search.Input theme={SearchInputTheme} />,
    },
  });

  itFollowsComponentContract({
    component: Search.Icon,
    displayName: 'Search.Icon',
    props: { theme: SearchIconTheme },
    wrapper: SearchWrapper,
  });

  itFollowsComponentContract({
    component: Search.Input,
    displayName: 'Search.Input',
    props: { theme: SearchInputTheme },
    wrapper: SearchWrapper,
  });

  itFollowsComponentContract({
    component: Search.Clear,
    displayName: 'Search.Clear',
    props: { theme: SearchClearTheme },
    wrapper: SearchWrapper,
  });

  it.each([
    [
      'Search',
      <Search
        key="part"
        data-testid="part"
        theme={{ ...SearchPrimaryTheme, '--crm-ui-kit-search-height': '1px' }}
      >
        <Search.Input theme={SearchInputTheme} />
      </Search>,
      '--crm-ui-kit-search-height: 1px;',
    ],
    [
      'Search.Icon',
      <Search.Icon
        key="part"
        data-testid="part"
        theme={{ ...SearchIconTheme, '--crm-ui-kit-search-icon-size': '1px' }}
      />,
      '--crm-ui-kit-search-icon-size: 1px;',
    ],
    [
      'Search.Input',
      <Search.Input
        key="part"
        data-testid="part"
        theme={{
          ...SearchInputTheme,
          '--crm-ui-kit-search-input-font-size': '1px',
        }}
      />,
      '--crm-ui-kit-search-input-font-size: 1px;',
    ],
    [
      'Search.Clear',
      <Search.Clear
        key="part"
        data-testid="part"
        theme={{ ...SearchClearTheme, '--crm-ui-kit-search-clear-size': '1px' }}
      />,
      '--crm-ui-kit-search-clear-size: 1px;',
    ],
  ])('should set the theme of %s on its element', (_, part, style) => {
    render(part, { wrapper: SearchWrapper });

    expect(getThemeStyles(screen.getByTestId('part'))).toContain(style);
  });

  it('should call onChange on typing and keep the typed query in uncontrolled mode', async () => {
    const handleChange = renderSearch();

    await userEvent.type(getInput(), 'eu');

    expect(handleChange).toHaveBeenNthCalledWith(1, 'e');
    expect(handleChange).toHaveBeenNthCalledWith(2, 'eu');
    expect(getInput()).toHaveValue('eu');
  });

  it('should give the input the ARIA attributes of the host over the consumer ones', () => {
    render(
      <Search
        theme={SearchPrimaryTheme}
        inputAriaProps={{ 'role': 'combobox', 'aria-autocomplete': 'list' }}
      >
        <Search.Input
          theme={SearchInputTheme}
          role="searchbox"
          aria-autocomplete="none"
          aria-label="Search contacts"
        />
      </Search>
    );

    const input = screen.getByRole('combobox', { name: 'Search contacts' });

    expect(input).toHaveAttribute('aria-autocomplete', 'list');
  });

  it('should start with defaultValue in uncontrolled mode', () => {
    renderSearch({ defaultValue: 'euro' });

    expect(getInput()).toHaveValue('euro');
  });

  it('should show the value and not change it without a new value in controlled mode', async () => {
    const handleChange = renderSearch({ value: 'eu' });

    await userEvent.type(getInput(), 'r');

    expect(handleChange).toHaveBeenCalledWith('eur');
    expect(getInput()).toHaveValue('eu');
  });

  it('should stay uncontrolled with an undefined value', async () => {
    const handleChange = renderSearch({ value: undefined });

    await userEvent.type(getInput(), 'e');

    expect(handleChange).toHaveBeenCalledWith('e');
    expect(getInput()).toHaveValue('e');
  });

  it('should stay controlled with an empty string value', async () => {
    const handleChange = renderSearch({ value: '' });

    await userEvent.type(getInput(), 'e');

    expect(handleChange).toHaveBeenCalledWith('e');
    expect(getInput()).toHaveValue('');
  });

  it('should stay controlled when the value is gone after the mount', async () => {
    const handleChange = jest.fn();
    const renderWith = (props: Partial<SearchProps>) => (
      <Search theme={SearchPrimaryTheme} onChange={handleChange} {...props}>
        <Search.Input theme={SearchInputTheme} aria-label="Search contacts" />
      </Search>
    );

    const { rerender } = render(renderWith({ value: 'eu' }));

    rerender(renderWith({}));

    expect(getInput()).toHaveValue('');

    await userEvent.type(getInput(), 'r');

    expect(handleChange).toHaveBeenCalledWith('r');
    expect(getInput()).toHaveValue('');
  });

  it('should stay uncontrolled when a value comes after the mount', async () => {
    const handleChange = jest.fn();
    const renderWith = (props: Partial<SearchProps>) => (
      <Search theme={SearchPrimaryTheme} onChange={handleChange} {...props}>
        <Search.Input theme={SearchInputTheme} aria-label="Search contacts" />
      </Search>
    );

    const { rerender } = render(renderWith({}));

    rerender(renderWith({ value: 'eu' }));

    expect(getInput()).toHaveValue('');

    await userEvent.type(getInput(), 'r');

    expect(getInput()).toHaveValue('r');
  });

  it('should follow the value of the parent in controlled mode', async () => {
    const ControlledSearch = () => {
      const [query, setQuery] = useState('');

      const handleChange = (nextQuery: string) => {
        setQuery(nextQuery);
      };

      return (
        <Search
          theme={SearchPrimaryTheme}
          value={query}
          onChange={handleChange}
        >
          <Search.Input theme={SearchInputTheme} aria-label="Search contacts" />
          <Search.Clear theme={SearchClearTheme} />
        </Search>
      );
    };

    render(<ControlledSearch />);

    await userEvent.type(getInput(), 'euro');
    expect(getInput()).toHaveValue('euro');

    await userEvent.click(queryClear() as HTMLButtonElement);
    expect(getInput()).toHaveValue('');
  });

  it('should show the clear button only while the query is not empty', async () => {
    renderSearch();

    expect(queryClear()).not.toBeInTheDocument();

    await userEvent.type(getInput(), 'e');

    expect(queryClear()).toBeInTheDocument();
  });

  it('should clear the query, call onChange and keep focus in the field on a click on the clear button', async () => {
    const handleChange = renderSearch({ defaultValue: 'euro' });
    const handleBlur = jest.fn();

    getInput().focus();
    getInput().addEventListener('blur', handleBlur);
    await userEvent.click(queryClear() as HTMLButtonElement);

    expect(handleBlur).not.toHaveBeenCalled();
    expect(handleChange).toHaveBeenCalledWith('');
    expect(getInput()).toHaveValue('');
    expect(getInput()).toHaveFocus();
    expect(queryClear()).not.toBeInTheDocument();
  });

  it('should focus the field on a click on the clear button when the field had no focus', async () => {
    renderSearch({ defaultValue: 'euro' });

    await userEvent.click(queryClear() as HTMLButtonElement);

    expect(getInput()).toHaveFocus();
  });

  it('should keep the clear button out of the tab order and hidden from assistive technology', async () => {
    renderSearch({ defaultValue: 'euro' });

    expect(queryClear()).toHaveAttribute('tabindex', '-1');
    expect(queryClear()).toHaveAttribute('aria-hidden', 'true');
    expect(queryClear()).toHaveAttribute('type', 'button');

    getInput().focus();
    await userEvent.tab();

    expect(document.body).toHaveFocus();
  });

  it('should run consumer handlers of the clear button before the internal ones', async () => {
    const calls: string[] = [];
    const handleChange = jest.fn(() => calls.push('change'));
    const handleClick = jest.fn(() => calls.push('click'));
    const handleMouseDown = jest.fn((event: React.MouseEvent) =>
      calls.push(`mousedown, prevented: ${event.defaultPrevented}`)
    );

    render(
      <Search
        theme={SearchPrimaryTheme}
        defaultValue="euro"
        onChange={handleChange}
      >
        <Search.Input theme={SearchInputTheme} aria-label="Search contacts" />
        <Search.Clear
          theme={SearchClearTheme}
          onClick={handleClick}
          onMouseDown={handleMouseDown}
        />
      </Search>
    );

    getInput().focus();
    await userEvent.click(queryClear() as HTMLButtonElement);

    expect(calls).toEqual(['mousedown, prevented: false', 'click', 'change']);
    expect(getInput()).toHaveValue('');
    expect(getInput()).toHaveFocus();
  });

  it('should keep the query when the consumer prevents the click of the clear button', async () => {
    const handleChange = jest.fn();

    render(
      <Search
        theme={SearchPrimaryTheme}
        defaultValue="euro"
        onChange={handleChange}
      >
        <Search.Input theme={SearchInputTheme} aria-label="Search contacts" />
        <Search.Clear
          theme={SearchClearTheme}
          onClick={(event) => event.preventDefault()}
        />
      </Search>
    );

    await userEvent.click(queryClear() as HTMLButtonElement);

    expect(handleChange).not.toHaveBeenCalled();
    expect(getInput()).toHaveValue('euro');
  });

  it('should turn autocomplete off by default and let the consumer turn it on', () => {
    const { rerender } = render(
      <Search theme={SearchPrimaryTheme}>
        <Search.Input theme={SearchInputTheme} aria-label="Search contacts" />
      </Search>
    );

    expect(getInput()).toHaveAttribute('autocomplete', 'off');
    expect(getInput()).toHaveAttribute('type', 'text');

    rerender(
      <Search theme={SearchPrimaryTheme}>
        <Search.Input
          theme={SearchInputTheme}
          aria-label="Search contacts"
          autoComplete="on"
        />
      </Search>
    );

    expect(getInput()).toHaveAttribute('autocomplete', 'on');
  });

  it('should pass the native attributes and handlers to the field', async () => {
    const handleKeyDown = jest.fn();

    render(
      <Search theme={SearchPrimaryTheme}>
        <Search.Input
          theme={SearchInputTheme}
          aria-label="Search contacts"
          name="contacts"
          maxLength={3}
          onKeyDown={handleKeyDown}
        />
      </Search>
    );

    await userEvent.type(getInput(), 'euro');

    expect(getInput()).toHaveAttribute('name', 'contacts');
    expect(getInput()).toHaveValue('eur');
    expect(handleKeyDown).toHaveBeenCalledTimes(4);
  });

  it('should render the kit icons by default and replace them with children', () => {
    const { rerender } = render(
      <Search theme={SearchPrimaryTheme} defaultValue="euro">
        <Search.Icon theme={SearchIconTheme} data-testid="icon" />
        <Search.Input theme={SearchInputTheme} aria-label="Search contacts" />
        <Search.Clear theme={SearchClearTheme} data-testid="clear" />
      </Search>
    );

    expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('icon').querySelector('svg')).toBeInTheDocument();
    expect(
      screen.getByTestId('clear').querySelector('svg')
    ).toBeInTheDocument();

    rerender(
      <Search theme={SearchPrimaryTheme} defaultValue="euro">
        <Search.Icon theme={SearchIconTheme} data-testid="icon">
          <i data-testid="own-icon" />
        </Search.Icon>
        <Search.Input theme={SearchInputTheme} aria-label="Search contacts" />
        <Search.Clear theme={SearchClearTheme} data-testid="clear">
          <i data-testid="own-clear" />
        </Search.Clear>
      </Search>
    );

    expect(screen.getByTestId('icon')).toContainElement(
      screen.getByTestId('own-icon')
    );
    expect(screen.getByTestId('icon').querySelector('svg')).toBeNull();
    expect(screen.getByTestId('clear')).toContainElement(
      screen.getByTestId('own-clear')
    );
    expect(screen.getByTestId('clear').querySelector('svg')).toBeNull();
  });

  it.each([
    ['Search.Input', <Search.Input theme={SearchInputTheme} key="input" />],
    ['Search.Clear', <Search.Clear theme={SearchClearTheme} key="clear" />],
  ])(
    'should throw a context error when %s is used outside Search',
    (name, part) => {
      jest.spyOn(console, 'error').mockImplementation(noop);

      expect(() => render(part)).toThrow(
        `\`${name}\` must be used within \`Search\``
      );

      jest.restoreAllMocks();
    }
  );
});
