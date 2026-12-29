import React, { type ReactNode, useState } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import { type SearchFilterProps } from '@ui-kit/components/Search';
import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { noop } from '@ui-kit/utils';

import {
  Select,
  SelectEmptyValueItemTheme,
  type SelectFilter,
  SelectItemTheme,
  SelectListTheme,
  SelectSearchTheme,
  SelectSearchIconTheme,
  SelectSearchInputTheme,
  SelectSearchClearTheme,
} from '..';

import { type SelectItem } from '../Select.types';
import { SelectRootTheme } from '../Select.theme';
import { useListPosition } from '../hooks/useListPosition/useListPosition';
import { createDefaultFilter } from '../utils/createDefaultFilter/createDefaultFilter';
import { type SelectSearchProps } from '../components/Search';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  act(() => {
    jest.runOnlyPendingTimers();
  });
  jest.useRealTimers();
});

/**
 * Calls the real placement and records its arguments.
 */
jest.mock('../hooks/useListPosition/useListPosition', () => {
  const actual = jest.requireActual('../hooks/useListPosition/useListPosition');

  return { ...actual, useListPosition: jest.fn(actual.useListPosition) };
});

const CURRENCIES: SelectItem[] = [
  { value: 'usd', option: 'US Dollar' },
  { value: 'eur', option: 'Euro' },
  { value: 'aed', option: 'United Arab Emirates Dirham' },
  { value: 'ars', option: 'Argentine Peso' },
];

const setupUser = () => {
  return userEvent.setup({
    advanceTimers: jest.advanceTimersByTime,
    delay: null,
  });
};

const wait = (ms: number) => {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
};

const renderItems = (items = CURRENCIES) => {
  return items.map((item) => (
    <Select.Item theme={SelectItemTheme} key={item.value} item={item} />
  ));
};

const renderField = () => [
  <Select.SearchIcon theme={SelectSearchIconTheme} key="icon" />,
  <Select.SearchInput
    theme={SelectSearchInputTheme}
    key="input"
    aria-label="Search currency"
  />,
  <Select.SearchClear theme={SelectSearchClearTheme} key="clear" />,
];

interface SearchSelectProps {
  searchProps?: SearchFilterProps<SelectFilter> &
    Omit<SelectSearchProps, 'theme' | 'children' | 'onSearch' | 'filter'>;
  options?: ReactNode;
  /**
   * State part before the options, e.g. `Select.Loading`.
   */
  states?: ReactNode;
  value?: SelectItem;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onChange?: (item: SelectItem) => void;
}

const SearchSelect = (props: SearchSelectProps) => {
  const {
    searchProps,
    options = renderItems(),
    states,
    value,
    isOpen,
    onOpenChange,
    onChange,
  } = props;

  return (
    <Select
      theme={SelectRootTheme}
      isDefaultOpen
      onOpenChange={onOpenChange}
      onChange={onChange}
      {...(value ? { value } : {})}
      {...(isOpen === undefined ? {} : { isOpen })}
    >
      <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
        <Select.Value placeholder="Currency" />
      </Select.Button>
      <Select.List theme={SelectListTheme}>
        <Select.Search theme={SelectSearchTheme} {...searchProps}>
          {renderField()}
        </Select.Search>
        {states}
        <Select.Options>{options}</Select.Options>
      </Select.List>
    </Select>
  );
};

const InContent = (props: { children: ReactNode }) => {
  return (
    <Select theme={SelectRootTheme} isDefaultOpen>
      <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
        <Select.Value placeholder="Currency" />
      </Select.Button>
      <Select.List theme={SelectListTheme}>
        {props.children}
        <Select.Options>{renderItems()}</Select.Options>
      </Select.List>
    </Select>
  );
};

const getInput = () =>
  screen.getByRole('combobox', { name: 'Search currency' });

const getOptionTexts = () => {
  return screen.queryAllByRole('option').map((option) => option.textContent);
};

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

describe('Select.Search', () => {
  itFollowsComponentContract({
    component: Select.Search,
    displayName: 'Select.Search',
    props: {
      theme: SelectSearchTheme,
      children: (
        <Select.SearchInput
          theme={SelectSearchInputTheme}
          aria-label="Search currency"
        />
      ),
    },
    wrapper: InContent,
  });

  const InSearch = ({ children }: { children: ReactNode }) => (
    <InContent>
      <Select.Search theme={SelectSearchTheme} value="usd">
        {children}
      </Select.Search>
    </InContent>
  );

  itFollowsComponentContract({
    component: Select.SearchIcon,
    displayName: 'Select.SearchIcon',
    props: { theme: SelectSearchIconTheme },
    wrapper: InSearch,
  });

  itFollowsComponentContract({
    component: Select.SearchInput,
    displayName: 'Select.SearchInput',
    props: { theme: SelectSearchInputTheme },
    wrapper: InSearch,
  });

  itFollowsComponentContract({
    component: Select.SearchClear,
    displayName: 'Select.SearchClear',
    props: { theme: SelectSearchClearTheme },
    wrapper: InSearch,
  });

  itFollowsComponentContract({
    component: Select.EmptyValueItem,
    displayName: 'Select.EmptyValueItem',
    props: {
      item: { value: 0, option: 'Not selected' },
      theme: SelectEmptyValueItemTheme,
    },
    wrapper: ({ children }) => <SearchSelect options={children} />,
  });

  it('should throw a context error outside Select.List', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(noop);

    expect(() =>
      render(
        <Select theme={SelectRootTheme} isDefaultOpen>
          <Select.Search theme={SelectSearchTheme}>
            {renderField()}
          </Select.Search>
        </Select>
      )
    ).toThrow('`Select.Search` must be used within `Select.List`');

    consoleError.mockRestore();
  });

  it('should take the focus on open', () => {
    render(<SearchSelect />);

    expect(getInput()).toHaveFocus();
  });

  it('should leave the focus to the options on a touch device', () => {
    Object.defineProperty(window, 'ontouchstart', {
      configurable: true,
      value: null,
    });

    try {
      render(<SearchSelect />);

      expect(screen.getByRole('listbox')).toHaveFocus();
    } finally {
      delete (window as Partial<Window>).ontouchstart;
    }
  });

  it('should filter the options on each key, with no pause', async () => {
    const user = setupUser();

    render(<SearchSelect />);

    await user.type(getInput(), 'eu');

    expect(getOptionTexts()).toEqual(['Euro']);
  });

  it('should apply an empty query at once', async () => {
    const user = setupUser();

    render(<SearchSelect />);

    await user.type(getInput(), 'eur');
    await user.clear(getInput());

    expect(getOptionTexts()).toHaveLength(4);
  });

  it('should call onSearch with the trimmed query on each change without searchDelay', async () => {
    const user = setupUser();
    const onSearch = jest.fn();

    render(<SearchSelect searchProps={{ onSearch, filter: null }} />);

    await user.type(getInput(), ' eu ');

    expect(onSearch.mock.calls).toEqual([['e'], ['eu']]);
  });

  describe('with searchDelay', () => {
    const byTitle: SelectFilter = (query) => (item) =>
      String(item.option).toLowerCase().includes(query);

    it('should call onSearch once, searchDelay after the last change', async () => {
      const user = setupUser();
      const onSearch = jest.fn();

      render(
        <SearchSelect
          searchProps={{ onSearch, filter: null, searchDelay: 300 }}
        />
      );

      await user.type(getInput(), 'eur');
      wait(299);

      expect(onSearch).not.toHaveBeenCalled();

      wait(1);

      expect(onSearch.mock.calls).toEqual([['eur']]);
    });

    it('should filter the options at once while onSearch waits', async () => {
      const user = setupUser();
      const onSearch = jest.fn();

      render(
        <SearchSelect
          searchProps={{ onSearch, filter: byTitle, searchDelay: 300 }}
        />
      );

      await user.type(getInput(), 'eu');

      expect(getOptionTexts()).toEqual(['Euro']);
      expect(onSearch).not.toHaveBeenCalled();
    });

    it('should call onSearch with an empty string at once when the query is cleared', async () => {
      const user = setupUser();
      const onSearch = jest.fn();

      render(
        <SearchSelect
          searchProps={{ onSearch, filter: null, searchDelay: 300 }}
        />
      );

      await user.type(getInput(), 'eur');
      wait(300);
      await user.clear(getInput());

      expect(onSearch.mock.calls).toEqual([['eur'], ['']]);
    });

    it('should send a pending query to onSearch and select a found option on Enter', async () => {
      const user = setupUser();
      const onSearch = jest.fn();
      const onChange = jest.fn();

      render(
        <SearchSelect
          onChange={onChange}
          searchProps={{ onSearch, filter: byTitle, searchDelay: 300 }}
        />
      );

      await user.keyboard('{ArrowDown}');
      await user.type(getInput(), 'arg{Enter}');

      expect(onSearch.mock.calls).toEqual([['arg'], ['']]);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(CURRENCIES[3]);
    });

    it('should keep the highlight until onSearch gets the query with filter={null}', async () => {
      const user = setupUser();

      const getHighlighted = () => {
        const id = getInput().getAttribute('aria-activedescendant');

        return id ? document.getElementById(id)?.textContent : null;
      };

      render(
        <SearchSelect
          value={CURRENCIES[2]}
          searchProps={{ onSearch: noop, filter: null, searchDelay: 300 }}
        />
      );

      await user.keyboard('{ArrowDown}');

      const highlighted = getHighlighted();

      await user.type(getInput(), 'e');

      expect(highlighted).not.toBe(CURRENCIES[0].option);
      expect(getHighlighted()).toBe(highlighted);

      wait(300);

      expect(getHighlighted()).toBe(CURRENCIES[0].option);
    });

    it('should keep the highlight on its option when a key hides Select.EmptyValueItem', async () => {
      const user = setupUser();

      const getHighlighted = () => {
        const id = getInput().getAttribute('aria-activedescendant');

        return id ? document.getElementById(id)?.textContent : null;
      };

      render(
        <SearchSelect
          value={CURRENCIES[2]}
          searchProps={{ onSearch: noop, filter: null, searchDelay: 300 }}
          options={[
            <Select.EmptyValueItem
              key="none"
              theme={SelectEmptyValueItemTheme}
              item={{ value: 0, option: 'Not selected' }}
            />,
            ...renderItems(),
          ]}
        />
      );

      await user.keyboard('{ArrowDown}');

      const highlighted = getHighlighted();

      await user.type(getInput(), 'e');

      expect(highlighted).toBe(CURRENCIES[3].option);
      expect(getHighlighted()).toBe(highlighted);
    });

    it('should hide Select.EmptyValueItem as soon as the query is not empty', async () => {
      const user = setupUser();

      render(
        <SearchSelect
          searchProps={{ onSearch: noop, filter: null, searchDelay: 300 }}
          options={[
            <Select.EmptyValueItem
              key="none"
              theme={SelectEmptyValueItemTheme}
              item={{ value: 0, option: 'Not selected' }}
            />,
            ...renderItems(),
          ]}
        />
      );

      expect(getOptionTexts()).toContain('Not selected');

      await user.type(getInput(), 'e');

      expect(getOptionTexts()).not.toContain('Not selected');
      expect(getOptionTexts()).toHaveLength(4);
    });
  });

  it('should place the panel by the button of its Select', () => {
    render(<SearchSelect />);

    expect(useListPosition).toHaveBeenLastCalledWith(
      expect.objectContaining({
        isOpened: true,
        popupRef: { current: expect.any(HTMLElement) },
        buttonRef: {
          current: screen.getByRole('button', { name: 'Currency' }),
        },
        isSearchable: true,
        onFocusRequest: expect.any(Function),
      })
    );
  });

  it('should select the first found option on Enter right after typing', async () => {
    const user = setupUser();
    const onChange = jest.fn();

    render(<SearchSelect onChange={onChange} />);

    await user.keyboard('{ArrowDown}');
    await user.type(getInput(), 'arg{Enter}');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(CURRENCIES[3]);
  });

  it('should select the highlighted option when the value comes with the answer to an empty query', async () => {
    const user = setupUser();
    const onChange = jest.fn();
    const searchProps = { onSearch: noop, filter: null };
    const renderSelect = (value: SelectItem, items: SelectItem[]) => (
      <SearchSelect
        value={value}
        searchProps={searchProps}
        options={renderItems(items)}
        onChange={onChange}
      />
    );

    const { rerender } = render(renderSelect(CURRENCIES[0], CURRENCIES));

    await user.type(getInput(), 'x');
    rerender(renderSelect(CURRENCIES[0], [CURRENCIES[1]]));
    await user.clear(getInput());
    rerender(renderSelect(CURRENCIES[3], [CURRENCIES[1]]));
    rerender(renderSelect(CURRENCIES[3], CURRENCIES));

    const id = getInput().getAttribute('aria-activedescendant');
    const highlighted = id ? document.getElementById(id)?.textContent : null;

    await user.keyboard('{Enter}');

    expect(highlighted).toBe(CURRENCIES[3].option);
    expect(onChange).toHaveBeenCalledWith(CURRENCIES[3]);
  });

  it('should highlight the first option of the answer of a server', async () => {
    const user = setupUser();
    const onChange = jest.fn();
    const searchProps = { onSearch: noop, filter: null };
    const renderSelect = (items: SelectItem[]) => (
      <SearchSelect
        searchProps={searchProps}
        options={renderItems(items)}
        onChange={onChange}
      />
    );

    const { rerender } = render(renderSelect(CURRENCIES));

    await user.type(getInput(), 'r');
    rerender(renderSelect([CURRENCIES[1], CURRENCIES[3], CURRENCIES[0]]));
    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith(CURRENCIES[1]);
  });

  describe('the highlight after a change of the options', () => {
    const [DOLLAR, EURO, DIRHAM, PESO] = CURRENCIES;

    const getHighlighted = () => {
      const id = getInput().getAttribute('aria-activedescendant');

      return id ? document.getElementById(id)?.textContent : null;
    };

    const renderSelect = (items: SelectItem[], isLoading = false) => (
      <SearchSelect
        searchProps={{ onSearch: noop, filter: null }}
        options={renderItems(items)}
        states={<Select.Loading isLoading={isLoading} />}
      />
    );

    it('should stay on the first found option when others come before it', async () => {
      const user = setupUser();
      const { rerender } = render(
        <SearchSelect options={renderItems([DOLLAR, PESO])} />
      );

      await user.type(getInput(), 'e');
      expect(getHighlighted()).toBe(PESO.option);
      rerender(<SearchSelect options={renderItems([EURO, DOLLAR, PESO])} />);
      expect(getHighlighted()).toBe(PESO.option);
    });

    it('should stay on the first option of an answer when a portion comes before it', async () => {
      const user = setupUser();
      const { rerender } = render(renderSelect([DOLLAR, EURO]));

      await user.type(getInput(), 'e');
      rerender(renderSelect([DIRHAM, EURO]));
      expect(getHighlighted()).toBe(DIRHAM.option);
      rerender(renderSelect([PESO, DIRHAM, EURO]));
      expect(getHighlighted()).toBe(DIRHAM.option);
    });

    it('should keep its index in the answer after an arrow', async () => {
      const user = setupUser();
      const { rerender } = render(renderSelect([DOLLAR, EURO, DIRHAM]));

      await user.type(getInput(), 'e');
      await user.keyboard('{ArrowDown}');
      expect(getHighlighted()).toBe(EURO.option);
      rerender(renderSelect([DIRHAM, DOLLAR, EURO]));
      expect(getHighlighted()).toBe(DOLLAR.option);
    });

    it('should keep its index in the options that show again after loading', async () => {
      const user = setupUser();
      const { rerender } = render(renderSelect([DOLLAR, EURO]));

      await user.keyboard('{ArrowDown>2/}');
      expect(getHighlighted()).toBe(EURO.option);
      rerender(renderSelect([DOLLAR, EURO], true));
      rerender(renderSelect([PESO, DOLLAR, EURO]));
      expect(getHighlighted()).toBe(DOLLAR.option);
    });
  });

  it('should highlight the first found option, not the value', async () => {
    const user = setupUser();
    const onChange = jest.fn();

    render(<SearchSelect value={CURRENCIES[2]} onChange={onChange} />);

    await user.type(getInput(), 'a');

    expect(getOptionTexts()).toEqual([
      'US Dollar',
      'United Arab Emirates Dirham',
      'Argentine Peso',
    ]);
    expect(screen.getByText('US Dollar').closest('li')).toHaveClass('hovered');

    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith(CURRENCIES[0]);
  });

  describe('with a value', () => {
    const OPTIONS = Array.from({ length: 12 }, (_, index) => ({
      value: `option${index + 1}`,
      option: `Option ${index + 1}`,
    }));

    it('should select the first found option on Enter, not the value', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(
        <SearchSelect
          value={OPTIONS[11]}
          options={renderItems(OPTIONS)}
          onChange={onChange}
        />
      );

      await user.type(getInput(), '1');

      expect(screen.getByText('Option 1').closest('li')).toHaveClass('hovered');

      await user.keyboard('{Enter}');

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(OPTIONS[0]);
    });

    it('should select the highlighted option when the query hides the value', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(
        <SearchSelect
          value={OPTIONS[1]}
          options={renderItems(OPTIONS)}
          onChange={onChange}
        />
      );

      await user.type(getInput(), '1');
      await user.keyboard('{ArrowDown}');

      expect(screen.getByText('Option 10').closest('li')).toHaveClass(
        'hovered'
      );

      await user.keyboard('{Enter}');

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(OPTIONS[9]);
    });
  });

  describe('Select.EmptyValueItem', () => {
    const empty = { value: 0, option: 'No bot selected' };
    const bot = { value: 1, option: 'Salesbot' };
    const options = [
      <Select.EmptyValueItem
        key="empty"
        item={empty}
        theme={SelectEmptyValueItemTheme}
      />,
      <Select.Item key="bot" item={bot} theme={SelectItemTheme} />,
    ];

    it.each([undefined, null, () => () => true])(
      'should exclude the empty value from results and keyboard selection (filter %p)',
      async (filter) => {
        const user = setupUser();
        const onChange = jest.fn();

        render(
          <SearchSelect
            searchProps={{ filter }}
            options={options}
            onChange={onChange}
          />
        );

        expect(getOptionTexts()).toEqual([empty.option, bot.option]);
        await user.type(getInput(), 'bot');
        expect(getOptionTexts()).toEqual([bot.option]);
        await user.keyboard('{Enter}');
        expect(onChange).toHaveBeenCalledWith(bot);
      }
    );

    it('should have its own theme and the states of an option', async () => {
      const user = setupUser();
      const theme = {
        ...SelectEmptyValueItemTheme,
        '--crm-ui-kit-select-empty-value-item-color': 'rgb(1, 2, 3)',
      };

      render(
        <SearchSelect
          value={empty}
          options={[
            <Select.EmptyValueItem key="empty" item={empty} theme={theme} />,
            options[1],
          ]}
        />
      );

      const row = screen.getByRole('option', { name: empty.option });
      const styles = getThemeStyles(row);

      expect(styles).toContain(
        '--crm-ui-kit-select-empty-value-item-color: rgb(1, 2, 3);'
      );
      expect(styles).not.toContain('--crm-ui-kit-select-item-');
      expect(row).toHaveClass('selected', 'hovered');

      await user.keyboard('{ArrowDown}');

      expect(row).toHaveClass('selected');
      expect(row).not.toHaveClass('hovered');
    });

    it('should restore the selectable empty value when the query clears', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<SearchSelect options={options} onChange={onChange} />);

      await user.type(getInput(), 'No bot selected');
      expect(getOptionTexts()).toEqual([]);
      await user.clear(getInput());
      await user.click(screen.getByRole('option', { name: empty.option }));
      expect(onChange).toHaveBeenCalledWith(empty);
    });
  });

  it('should create the check of the options once per change of the query', async () => {
    const user = setupUser();
    const filter = jest.fn<ReturnType<SelectFilter>, Parameters<SelectFilter>>(
      (query) => (item) => String(item.option).toLowerCase().includes(query)
    );

    const { rerender } = render(<SearchSelect searchProps={{ filter }} />);

    await user.type(getInput(), 'eu');
    rerender(<SearchSelect searchProps={{ filter }} options={renderItems()} />);

    expect(filter.mock.calls).toEqual([['e'], ['eu']]);
    expect(getOptionTexts()).toEqual(['Euro']);
  });

  it('should check the applied query again when the filter reference changes', async () => {
    const user = setupUser();
    const byTitle: SelectFilter = (query) => (item) =>
      String(item.option).toLowerCase().includes(query);
    const onlyDollar: SelectFilter = () => (item) => item.value === 'usd';

    const { rerender } = render(
      <SearchSelect searchProps={{ filter: byTitle }} />
    );

    await user.type(getInput(), 'eu');
    expect(getOptionTexts()).toEqual(['Euro']);

    rerender(<SearchSelect searchProps={{ filter: onlyDollar }} />);

    expect(getOptionTexts()).toEqual(['US Dollar']);
  });

  describe('with filter={null}', () => {
    it('should show the options as they are', async () => {
      const user = setupUser();

      render(<SearchSelect searchProps={{ filter: null }} />);

      await user.type(getInput(), 'zzz');

      expect(getOptionTexts()).toHaveLength(4);
    });

    it('should do nothing more on the key that applied a pending query', async () => {
      const user = setupUser();
      const onChange = jest.fn();
      const onSearch = jest.fn();

      render(
        <SearchSelect
          searchProps={{ filter: null, onSearch, searchDelay: 300 }}
          onChange={onChange}
        />
      );

      await user.type(getInput(), 'x{Enter}');

      expect(onSearch).toHaveBeenCalledWith('x');
      expect(onChange).not.toHaveBeenCalled();

      await user.keyboard('{Enter}');

      expect(onChange).toHaveBeenCalledWith(CURRENCIES[0]);
    });
  });

  describe('query modes', () => {
    const ControlledSearch = (props: {
      onChange: (value: string) => void;
      onSearch: (query: string) => void;
    }) => {
      const { onChange, onSearch } = props;

      const [query, setQuery] = useState('');

      const handleChange = (nextQuery: string) => {
        onChange(nextQuery);
        setQuery(nextQuery);
      };

      const searchProps = {
        value: query,
        onChange: handleChange,
        onSearch,
        filter: createDefaultFilter,
      };

      return <SearchSelect searchProps={searchProps} />;
    };

    it('should show the query of the parent in the controlled mode', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<SearchSelect searchProps={{ value: 'eu', onChange }} />);

      await user.type(getInput(), 'r');

      expect(onChange).toHaveBeenCalledWith('eur');
      expect(getInput()).toHaveValue('eu');
    });

    it('should keep the typed query with an undefined value', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<SearchSelect searchProps={{ value: undefined, onChange }} />);

      await user.type(getInput(), 'e');

      expect(onChange).toHaveBeenCalledWith('e');
      expect(getInput()).toHaveValue('e');
    });

    it('should stay controlled when the value is gone after the mount', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      const { rerender } = render(
        <SearchSelect searchProps={{ value: 'eu', onChange }} />
      );

      rerender(<SearchSelect searchProps={{ onChange }} />);

      expect(getInput()).toHaveValue('');

      await user.type(getInput(), 'r');

      expect(onChange).toHaveBeenCalledWith('r');
      expect(getInput()).toHaveValue('');
    });

    it.each([
      ['controlled', true],
      ['uncontrolled', false],
    ])(
      'should reset a query when the list closes in the %s mode',
      async (_, isControlled) => {
        const user = setupUser();
        const onChange = jest.fn();
        const onSearch = jest.fn();

        render(
          isControlled ? (
            <ControlledSearch onChange={onChange} onSearch={onSearch} />
          ) : (
            <SearchSelect
              searchProps={{ onChange, onSearch, filter: createDefaultFilter }}
            />
          )
        );

        await user.type(getInput(), 'eur');
        onChange.mockClear();
        onSearch.mockClear();
        await user.keyboard('{Escape}');

        expect(onChange).toHaveBeenCalledWith('');
        expect(onSearch).toHaveBeenCalledWith('');

        await user.click(screen.getByRole('button', { name: 'Currency' }));

        expect(getInput()).toHaveValue('');
        expect(getOptionTexts()).toHaveLength(4);
      }
    );

    it('should not call the callbacks when the list closes without a query', async () => {
      const user = setupUser();
      const onChange = jest.fn();
      const onSearch = jest.fn();

      render(
        <SearchSelect
          searchProps={{ onChange, onSearch, filter: createDefaultFilter }}
        />
      );

      await user.type(getInput(), 'e{Backspace}');
      onChange.mockClear();
      onSearch.mockClear();
      await user.keyboard('{Escape}');

      expect(onChange).not.toHaveBeenCalled();
      expect(onSearch).not.toHaveBeenCalled();
    });
  });

  it('should keep a controlled query through StrictMode effect replay until the panel closes', async () => {
    const user = setupUser();
    const onChange = jest.fn();
    const onSearch = jest.fn();

    render(
      <React.StrictMode>
        <SearchSelect
          searchProps={{
            value: 'Euro',
            onChange,
            onSearch,
            filter: createDefaultFilter,
          }}
        />
      </React.StrictMode>
    );

    expect(onChange).not.toHaveBeenCalled();
    expect(onSearch).not.toHaveBeenCalled();
    expect(getOptionTexts()).toEqual(['Euro']);

    await user.keyboard('{Escape}');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('');
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('');
  });

  it('should select the highlighted result with the numeric keypad Enter', () => {
    const onChange = jest.fn();

    render(<SearchSelect onChange={onChange} value={CURRENCIES[1]} />);
    fireEvent.keyDown(getInput(), { key: 'Enter', code: 'NumpadEnter' });

    expect(onChange).toHaveBeenCalledWith(CURRENCIES[1]);
  });

  it.each([{ isComposing: true }, { isComposing: false, keyCode: 229 }])(
    'should leave a pending query on a key of an IME input (%j)',
    async (ime) => {
      const user = setupUser();
      const onSearch = jest.fn();

      render(
        <SearchSelect
          searchProps={{ onSearch, filter: null, searchDelay: 300 }}
        />
      );

      await user.type(getInput(), 'eur');
      fireEvent.keyDown(getInput(), { key: 'Enter', ...ime });

      expect(onSearch).not.toHaveBeenCalled();

      fireEvent.keyDown(getInput(), { key: 'Enter' });

      expect(onSearch).toHaveBeenCalledWith('eur');
    }
  );

  it('should pass to the options only the keys of the input', async () => {
    const user = setupUser();
    const onChange = jest.fn();

    render(
      <Select theme={SelectRootTheme} isDefaultOpen onChange={onChange}>
        <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
          <Select.Value placeholder="Currency" />
        </Select.Button>
        <Select.List theme={SelectListTheme}>
          <Select.Search theme={SelectSearchTheme}>
            {renderField()}
            <button type="button">Recent</button>
          </Select.Search>
          <Select.Options>{renderItems()}</Select.Options>
        </Select.List>
      </Select>
    );

    await user.keyboard('{ArrowDown}');
    screen.getByRole('button', { name: 'Recent' }).focus();
    await user.keyboard('{Enter}');

    expect(onChange).not.toHaveBeenCalled();

    getInput().focus();
    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith(CURRENCIES[0]);
  });

  it('should run the key handler of the consumer before its own', async () => {
    const user = setupUser();
    const onChange = jest.fn();
    const onKeyDown = jest.fn((event: React.KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
      }
    });

    render(<SearchSelect searchProps={{ onKeyDown }} onChange={onChange} />);

    await user.keyboard('{ArrowDown}{Enter}');

    expect(onKeyDown).toHaveBeenCalledTimes(2);
    expect(onChange).not.toHaveBeenCalled();

    onKeyDown.mockImplementation(noop);
    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith(CURRENCIES[0]);
  });
});

describe('Select.Search twice in a list box', () => {
  const TwoFields = (props: {
    isSecondShown: boolean;
    firstQuery?: string;
    onFirstSearch?: (query: string) => void;
  }) => {
    const { isSecondShown, firstQuery, onFirstSearch } = props;
    const firstSearchProps: SearchFilterProps<SelectFilter> = onFirstSearch
      ? { onSearch: onFirstSearch, filter: createDefaultFilter }
      : {};

    return (
      <InContent>
        <Select.Search
          theme={SelectSearchTheme}
          {...firstSearchProps}
          {...(firstQuery === undefined ? {} : { value: firstQuery })}
        >
          <Select.SearchInput
            theme={SelectSearchInputTheme}
            aria-label="First"
          />
        </Select.Search>
        {isSecondShown && (
          <Select.Search theme={SelectSearchTheme}>
            <Select.SearchInput
              theme={SelectSearchInputTheme}
              aria-label="Second"
            />
          </Select.Search>
        )}
        <>
          <button type="button">Add currency</button>
        </>
      </InContent>
    );
  };

  it('should give the focus of the field to the field shown in its place', () => {
    const { rerender } = render(<TwoFields isSecondShown={false} />);

    expect(screen.getByRole('combobox', { name: 'First' })).toHaveFocus();

    rerender(<TwoFields isSecondShown />);

    expect(screen.getByRole('combobox', { name: 'Second' })).toHaveFocus();

    rerender(<TwoFields isSecondShown={false} />);

    expect(screen.getByRole('combobox', { name: 'First' })).toHaveFocus();
  });

  it('should leave the focus on the other control when another field is shown', () => {
    const { rerender } = render(<TwoFields isSecondShown={false} />);
    const otherButton = screen.getByRole('button', { name: 'Add currency' });

    act(() => {
      otherButton.focus();
    });
    rerender(<TwoFields isSecondShown />);

    expect(otherButton).toHaveFocus();
  });

  it('should apply a changed query only when its field is shown again', () => {
    const onFirstSearch = jest.fn();
    const { rerender } = render(
      <TwoFields isSecondShown firstQuery="" onFirstSearch={onFirstSearch} />
    );

    rerender(
      <TwoFields
        isSecondShown
        firstQuery="peso"
        onFirstSearch={onFirstSearch}
      />
    );
    expect(onFirstSearch).not.toHaveBeenCalled();

    rerender(
      <TwoFields
        isSecondShown={false}
        firstQuery="peso"
        onFirstSearch={onFirstSearch}
      />
    );
    expect(onFirstSearch).toHaveBeenCalledTimes(1);
    expect(onFirstSearch).toHaveBeenCalledWith('peso');
    expect(getOptionTexts()).toEqual(['Argentine Peso']);
  });

  it('should show the last mounted field', () => {
    render(<TwoFields isSecondShown />);

    expect(
      screen.getByRole('combobox', { name: 'Second' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('combobox', { name: 'First' })
    ).not.toBeInTheDocument();
  });

  it('should show the first field with its query again when the last one unmounts', () => {
    const { rerender } = render(<TwoFields isSecondShown firstQuery="peso" />);

    expect(getOptionTexts()).toHaveLength(CURRENCIES.length);

    rerender(<TwoFields isSecondShown={false} firstQuery="peso" />);

    expect(screen.getByRole('combobox', { name: 'First' })).toHaveValue('peso');
    expect(getOptionTexts()).toEqual(['Argentine Peso']);
  });
});

describe('Select.Search ARIA', () => {
  it('should make the field a combobox of the listbox with the options', () => {
    render(<SearchSelect value={CURRENCIES[1]} />);

    const input = getInput();
    const listbox = screen.getByRole('listbox');
    const options = screen.getAllByRole('option');

    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    expect(input).toHaveAttribute('aria-controls', listbox.id);
    expect(listbox.id).not.toBe('');
    expect(listbox).toHaveAttribute('tabindex', '-1');
    expect(options).toHaveLength(4);
    expect(new Set(options.map((option) => option.id)).size).toBe(4);
    expect(
      options.map((option) => option.getAttribute('aria-selected'))
    ).toEqual(['false', 'true', 'false', 'false']);
  });

  it('should point the field to the highlighted option', async () => {
    const user = setupUser();

    render(<SearchSelect />);

    await user.keyboard('{ArrowDown}{ArrowDown}');

    const highlighted = screen.getByText('Euro').closest('li');

    expect(highlighted).toHaveClass('hovered');
    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      highlighted?.id
    );

    await user.type(getInput(), 'peso');

    expect(getInput()).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option').id
    );
  });

  it('should point the field to the empty listbox and to no option when no option is shown', async () => {
    const user = setupUser();

    const { rerender } = render(<SearchSelect />);

    await user.keyboard('{ArrowDown}');
    rerender(<SearchSelect options={[]} searchProps={{ filter: null }} />);

    expect(getInput()).toHaveAttribute(
      'aria-controls',
      screen.getByRole('listbox').id
    );
    expect(getInput()).not.toHaveAttribute('aria-activedescendant');
  });

  it('should keep the options out of the Tab order', async () => {
    const user = setupUser();

    render(
      <Select theme={SelectRootTheme} isDefaultOpen>
        <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
          <Select.Value placeholder="Currency" />
        </Select.Button>
        <Select.List theme={SelectListTheme}>
          <Select.Search theme={SelectSearchTheme}>
            {renderField()}
          </Select.Search>
          <Select.Options>{renderItems()}</Select.Options>
          <>
            <button type="button">Add currency</button>
          </>
        </Select.List>
      </Select>
    );

    await user.tab();

    expect(screen.getByRole('button', { name: 'Add currency' })).toHaveFocus();
  });

  it('should keep the roles of a plain list without a search field', () => {
    render(
      <Select theme={SelectRootTheme} isDefaultOpen value={CURRENCIES[1]}>
        <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
          <Select.Value placeholder="Currency" />
        </Select.Button>
        <Select.List theme={SelectListTheme}>
          <Select.Options>{renderItems()}</Select.Options>
        </Select.List>
      </Select>
    );

    const list = screen.getByRole('list');

    expect(list).toHaveAttribute('tabindex', '0');
    expect(list).not.toHaveAttribute('id');
    screen.getAllByRole('listitem').forEach((option) => {
      expect(option).not.toHaveAttribute('id');
      expect(option).not.toHaveAttribute('aria-selected');
    });
  });
});

describe('Select.Options with a search', () => {
  const CurrencyItem = (props: { item: SelectItem }) => {
    return <Select.Item theme={SelectItemTheme} item={props.item} />;
  };

  const CurrencyRow = (props: { currency: SelectItem }) => {
    return <div>{props.currency.option}</div>;
  };

  it('should render children that are not options after the options', () => {
    render(
      <SearchSelect
        options={[
          ...renderItems(CURRENCIES.slice(0, 2)),
          <CurrencyItem key="aed" item={CURRENCIES[2]} />,
          <CurrencyRow key="ars" currency={CURRENCIES[3]} />,
          'Loading more',
        ]}
      />
    );

    const list = screen.getByRole('listbox');

    expect(getOptionTexts()).toEqual([
      'US Dollar',
      'Euro',
      'United Arab Emirates Dirham',
    ]);
    expect(list.nextSibling).toHaveTextContent('Argentine Peso');
    expect(list.parentElement).toHaveTextContent(/Loading more$/);
  });

  it('should filter a wrapper that takes the prop item as an option', async () => {
    const user = setupUser();

    render(
      <SearchSelect
        options={CURRENCIES.map((item) => (
          <CurrencyItem key={item.value} item={item} />
        ))}
      />
    );

    await user.type(getInput(), 'peso');

    expect(getOptionTexts()).toEqual(['Argentine Peso']);
  });

  it('should count the index of an option among the shown options', async () => {
    const user = setupUser();
    const onChange = jest.fn();

    render(
      <SearchSelect
        isOpen
        onChange={onChange}
        options={CURRENCIES.map((item, index) => (
          <Select.Item
            theme={SelectItemTheme}
            key={item.value}
            item={item}
            index={index + 10}
          />
        ))}
      />
    );

    await user.type(getInput(), 'peso');
    const option = within(screen.getByRole('listbox')).getByRole('option');

    expect(option).toHaveClass('hovered');

    await user.click(option);

    expect(onChange).toHaveBeenCalledWith(CURRENCIES[3]);
    expect(option).toHaveTextContent('Argentine Peso');
    expect(option).toHaveClass('hovered');
  });
});

describe('Select.List', () => {
  it('should use the supplied item index in a plain list', async () => {
    const user = setupUser();
    const onChange = jest.fn();

    render(
      <Select theme={SelectRootTheme} isOpen onChange={onChange}>
        <Select.List theme={SelectListTheme}>
          <Select.Item item={CURRENCIES[0]} index={2} theme={SelectItemTheme} />
          <Select.Item item={CURRENCIES[1]} index={0} theme={SelectItemTheme} />
        </Select.List>
      </Select>
    );
    const options = screen.getAllByRole('listitem');

    expect(options[0]).not.toHaveAttribute('role', 'option');
    await user.click(options[0]);
    expect(onChange).toHaveBeenLastCalledWith(CURRENCIES[0]);
    expect(options[0]).toHaveClass('hovered');
    expect(options[1]).not.toHaveClass('hovered');
    await user.click(options[1]);
    expect(options[0]).not.toHaveClass('hovered');
    expect(options[1]).toHaveClass('hovered');
  });
});
