import React, { type ReactNode } from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { type SearchFilterProps } from '@ui-kit/components/Search';
import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import {
  Select,
  SelectEmptyValueItemTheme,
  type SelectFilter,
  type SelectGroupProps,
  type SelectGroupTitleProps,
  SelectGroupTitleTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchTheme,
  type SelectItem,
  type SelectProps,
  type SelectStickyTitles,
  SelectSearchInputTheme,
  SelectEmptyTheme,
  SelectErrorTheme,
} from '..';

interface TestGroup {
  /**
   * Key of the group.
   */
  id: string;
  /**
   * Title of the group.
   */
  title: string;
  /**
   * Labels of the options, their values too.
   */
  options: string[];
}

const GROUPS: TestGroup[] = [
  { id: 'leads', title: 'Leads', options: ['Date', 'Stage', 'Budget'] },
  { id: 'chats', title: 'Conversations', options: ['Channel', 'Reply time'] },
  { id: 'empty', title: 'Nothing here', options: [] },
  { id: 'contact', title: 'Contact', options: ['Contact name', 'Phone'] },
];

const createItem = (option: string): SelectItem => ({ value: option, option });

const renderGroups = (groups = GROUPS) =>
  groups.map(({ id, title, options }) => (
    <Select.Group key={id}>
      <Select.GroupTitle theme={SelectGroupTitleTheme}>
        {title}
      </Select.GroupTitle>
      {options.map((option) => (
        <Select.Item
          key={option}
          theme={SelectItemTheme}
          item={createItem(option)}
        />
      ))}
    </Select.Group>
  ));

interface GroupedSelectProps extends Omit<SelectProps, 'theme' | 'children'> {
  /**
   * Children of Select.Options.
   */
  options?: ReactNode;
  /**
   * Handler of the search; with it the consumer finds the options.
   */
  onSearch?: (query: string) => void;
  /**
   * Pause before `onSearch`.
   */
  searchDelay?: number;
  /**
   * Own check of the options; it works without `onSearch`.
   */
  filter?: SelectFilter;
  /**
   * Flag, the list has a search field.
   */
  hasSearch?: boolean;
  /**
   * State parts before the options, e.g. Select.Loading.
   */
  states?: ReactNode;
  /**
   * Titles that stay in view.
   */
  stickyTitles?: SelectStickyTitles;
  /**
   * Handler of the end of the list.
   */
  onLoadMore?: () => void;
}

/**
 * Returns the props of the search: with `onSearch` the field needs `filter`.
 */
const getSearchProps = ({
  onSearch,
  searchDelay,
  filter,
}: GroupedSelectProps): SearchFilterProps<SelectFilter> =>
  onSearch ? { onSearch, searchDelay, filter: null } : { filter };

const GroupedSelect = ({
  options = renderGroups(),
  onSearch,
  searchDelay,
  filter,
  hasSearch = true,
  states,
  stickyTitles,
  onLoadMore,
  ...selectProps
}: GroupedSelectProps) => (
  <Select {...selectProps} theme={SelectRootTheme} isDefaultOpen>
    <Select.Button theme={SelectButtonLightTheme}>
      <Select.Value placeholder="Field" />
    </Select.Button>
    <Select.List theme={SelectListTheme}>
      {hasSearch && (
        <Select.Search
          theme={SelectSearchTheme}
          {...getSearchProps({ onSearch, searchDelay, filter })}
        >
          <Select.SearchInput
            theme={SelectSearchInputTheme}
            aria-label="Search"
          />
        </Select.Search>
      )}
      {states}
      <Select.Options stickyTitles={stickyTitles} onLoadMore={onLoadMore}>
        {options}
      </Select.Options>
      <Select.Empty theme={SelectEmptyTheme}>No options found</Select.Empty>
    </Select.List>
  </Select>
);

const ROW_HEIGHT = 36;
const VIEWPORT_HEIGHT = 261;

const getViewport = () => {
  const viewport = screen
    .getByRole('listbox')
    .closest<HTMLElement>('[data-radix-scroll-area-viewport]');

  if (!viewport) {
    throw new Error('The list has no scroll area');
  }

  return viewport;
};

/**
 * Returns the index and the count that place each title in the stack.
 */
const getStackPlaces = () =>
  Array.from(
    getViewport().querySelectorAll<HTMLElement>('[role="presentation"][title]'),
    ({ style }) =>
      ['group-index', 'groups-count'].map((name) =>
        style.getPropertyValue(`--crm-ui-kit-option-${name}`)
      )
  );

const createRect = (top: number, height: number): DOMRect => ({
  x: 0,
  y: top,
  top,
  left: 0,
  right: 300,
  bottom: top + height,
  width: 300,
  height,
  toJSON: () => null,
});

/**
 * Gives the rows of the list a height: jsdom has no layout. Titles and options
 * stand one under another, 36 px each.
 */
const mockLayout = () => {
  const isRow = (element: Element) =>
    element.matches('li[title], [role="presentation"][title]');

  jest
    .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
    .mockReturnValue(VIEWPORT_HEIGHT);

  const spy = jest.spyOn(Element.prototype, 'getBoundingClientRect');

  spy.mockImplementation(() => {
    const element = spy.mock.contexts.at(-1) as Element;
    const viewport = element.closest('[class*="viewport"]');

    if (!viewport || viewport === element) {
      return createRect(0, VIEWPORT_HEIGHT);
    }

    const rows = [...viewport.querySelectorAll('*')].filter(isRow);
    const firstRow = isRow(element)
      ? element
      : [...element.querySelectorAll('*')].find(isRow);
    const top = rows.indexOf(firstRow ?? element) * ROW_HEIGHT;

    return createRect(top - viewport.scrollTop, ROW_HEIGHT);
  });
};

const getHighlighted = () => {
  const id = screen.getByRole('combobox').getAttribute('aria-activedescendant');

  return id ? document.getElementById(id)?.textContent : null;
};

const getOptionNames = () =>
  screen.getAllByRole('option').map((option) => option.textContent);

const getGroupNames = () =>
  screen.getAllByRole('group').map((group) => {
    const id = group.getAttribute('aria-labelledby');

    return id ? document.getElementById(id)?.textContent : null;
  });

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Select.Group', () => {
  itFollowsComponentContract({
    component: Select.Group,
    displayName: 'Select.Group',
    props: {
      children: (
        <Select.Item theme={SelectItemTheme} item={createItem('Date')} />
      ),
    },
    wrapper: ({ children }: { children: ReactNode }) => (
      <GroupedSelect options={children} stickyTitles="stack" />
    ),
  });

  it('should select an option of a group, close the list and show the option without the group', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();

    render(<GroupedSelect onChange={onChange} />);
    await user.click(screen.getByRole('option', { name: 'Channel' }));

    expect(onChange.mock.calls).toEqual([[createItem('Channel')]]);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveTextContent(/^Channel$/);
  });

  it('should scroll to the group on a click on its title and leave the value, the focus and the highlight', async () => {
    const onChange = jest.fn();
    const onOpenChange = jest.fn();
    const user = userEvent.setup();

    mockLayout();
    render(
      <GroupedSelect
        defaultValue={createItem('Date')}
        onChange={onChange}
        onOpenChange={onOpenChange}
      />
    );
    await waitFor(() => expect(getHighlighted()).toBe('Date'));
    await user.click(screen.getByText('Conversations'));

    /**
     * The group starts at row 4.
     */
    expect(getViewport().scrollTop).toBe(4 * ROW_HEIGHT);
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(getHighlighted()).toBe('Date');
    expect(screen.getByRole('option', { name: 'Date' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(onChange).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  describe('a double click on a title', () => {
    let time = 0;

    beforeEach(() => {
      time = 1000;
      jest
        .spyOn(Event.prototype, 'timeStamp', 'get')
        .mockImplementation(() => time);
    });

    const openAndClickTitle = (
      init: MouseEventInit = { detail: 1, clientX: 40, clientY: 100 }
    ) => {
      const onChange = jest.fn();

      mockLayout();
      render(<GroupedSelect onChange={onChange} />);
      fireEvent.click(screen.getByText('Conversations'), init);

      return {
        onChange,
        option: screen.getByRole('option', { name: 'Reply time' }),
      };
    };

    const waitForDelay = () => {
      time += 550;
    };

    it('should not select the option that comes under the pointer', () => {
      const { onChange, option } = openAndClickTitle();

      fireEvent.click(option, { detail: 1, clientX: 42, clientY: 101 });
      fireEvent.click(option, { detail: 1, clientX: 60, clientY: 101 });
      expect(onChange).not.toHaveBeenCalled();

      fireEvent.click(option, { detail: 1, clientX: 60, clientY: 160 });
      expect(onChange.mock.calls).toEqual([[createItem('Reply time')]]);
    });

    it('should end with a click at another point', () => {
      const { onChange, option } = openAndClickTitle();

      fireEvent.click(screen.getByText('Conversations'), {
        detail: 1,
        clientX: 90,
        clientY: 100,
      });
      fireEvent.click(option, { detail: 1, clientX: 40, clientY: 100 });
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('should follow the pause that the system sets for a double click', () => {
      const { onChange, option } = openAndClickTitle();

      waitForDelay();
      fireEvent.click(option, { detail: 2, clientX: 40, clientY: 100 });
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should select the option at the same point after a pause', () => {
      const { onChange, option } = openAndClickTitle();

      waitForDelay();
      fireEvent.click(option, { detail: 1, clientX: 40, clientY: 100 });
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('should not be seen in two calls of `click()`', () => {
      const { onChange, option } = openAndClickTitle({ detail: 0 });

      act(() => option.click());
      expect(onChange).toHaveBeenCalledTimes(1);
    });
  });

  it('should select an option right after a click on a title that does not scroll the list', () => {
    const onChange = jest.fn();

    render(<GroupedSelect onChange={onChange} />);
    fireEvent.click(screen.getByText('Conversations'), { detail: 1 });
    fireEvent.click(screen.getByRole('option', { name: 'Channel' }), {
      detail: 1,
    });

    expect(onChange.mock.calls).toEqual([[createItem('Channel')]]);
  });

  it('should open at the first option of a repeated value and keep the highlight on the second one', async () => {
    const groups = [
      { id: 'first', title: 'Contact', options: ['Phone', 'Email'] },
      { id: 'second', title: 'Company', options: ['Address', 'Phone'] },
    ];
    const user = userEvent.setup();
    const getSelect = () => (
      <GroupedSelect
        defaultValue={createItem('Phone')}
        options={renderGroups(groups)}
      />
    );
    const getHighlightedIndex = () =>
      screen
        .getAllByRole('option')
        .findIndex((option) => option.classList.contains('hovered'));

    const { rerender } = render(getSelect());

    await waitFor(() => expect(getHighlightedIndex()).toBe(0));
    await user.keyboard('{ArrowUp}');
    expect(getHighlightedIndex()).toBe(3);

    rerender(getSelect());
    expect(getHighlightedIndex()).toBe(3);
  });

  it('should move the highlight to a value that the consumer changes in an open list', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    const getSelect = (value: string) => (
      <GroupedSelect value={createItem(value)} onChange={onChange} isOpen />
    );

    mockLayout();

    const { rerender } = render(getSelect('Date'));

    await waitFor(() => expect(getHighlighted()).toBe('Date'));
    rerender(getSelect('Phone'));
    expect(getHighlighted()).toBe('Phone');
    expect(getViewport().scrollTop).toBeGreaterThan(0);

    await user.keyboard('{ArrowUp}');
    expect(getHighlighted()).toBe('Contact name');
    await user.keyboard('{Enter}');
    expect(onChange.mock.calls).toEqual([[createItem('Contact name')]]);
  });

  it('should highlight nothing when the consumer changes the value to one that is not in the list, and the value when it comes', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    const getSelect = (value: string, groups = GROUPS.slice(0, 2)) => (
      <GroupedSelect
        value={createItem(value)}
        options={renderGroups(groups)}
        onChange={onChange}
        isOpen
      />
    );

    const { rerender } = render(getSelect('Date'));

    await waitFor(() => expect(getHighlighted()).toBe('Date'));
    rerender(getSelect('Phone'));
    expect(getHighlighted()).toBeNull();
    await user.keyboard('{Enter}');
    expect(onChange).not.toHaveBeenCalled();

    rerender(getSelect('Phone', GROUPS));
    expect(getHighlighted()).toBe('Phone');
    await user.keyboard('{ArrowUp}{Enter}');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should keep the highlight of the user when new portions take it to the former index of the value', async () => {
    const user = userEvent.setup();

    const getSelect = (portions: number) => {
      const added = ['First', 'Second', 'Third'].slice(0, portions);
      const [leads, ...others] = GROUPS;

      return (
        <GroupedSelect
          defaultValue={createItem('Budget')}
          options={renderGroups([
            { ...leads, options: [...added, ...leads.options] },
            ...others,
          ])}
        />
      );
    };

    const { rerender } = render(getSelect(0));

    await user.type(screen.getByRole('combobox'), 'date');
    await waitFor(() => expect(getHighlighted()).toBe('Date'));
    await user.clear(screen.getByRole('combobox'));
    await waitFor(() => expect(getHighlighted()).toBe('Budget'));
    rerender(getSelect(1));
    expect(getHighlighted()).toBe('Budget');
    await user.keyboard('{ArrowUp}');
    expect(getHighlighted()).toBe('Stage');

    rerender(getSelect(2));
    expect(getHighlighted()).toBe('Stage');
    rerender(getSelect(3));
    expect(getHighlighted()).toBe('Stage');
  });

  it.each([false, true])(
    'should highlight the first option of the answer to a server search (with loading: %s)',
    async (hasLoading) => {
      const onSearch = jest.fn();
      const user = userEvent.setup();
      const getSelect = (options: string[], isLoading = false) => (
        <GroupedSelect
          options={renderGroups([{ id: 'contact', title: 'Contact', options }])}
          states={<Select.Loading isLoading={isLoading} />}
          onSearch={onSearch}
        />
      );

      const { rerender } = render(getSelect(['Email', 'Phone', 'City']));

      await user.type(screen.getByRole('combobox'), 'e');
      await waitFor(() => expect(getHighlighted()).toBe('Email'));

      if (hasLoading) {
        rerender(getSelect(['Email', 'Phone', 'City'], true));
      }

      rerender(getSelect(['Address', 'Street', 'Email']));
      expect(getHighlighted()).toBe('Address');

      /**
       * An option that the user goes to keeps the highlight.
       */
      await user.keyboard('{ArrowDown}');
      expect(getHighlighted()).toBe('Street');
      rerender(getSelect(['Address', 'Index', 'Street', 'Email']));
      expect(getHighlighted()).toBe('Street');
    }
  );

  it('should highlight the first option again when a server search without a value is cleared', async () => {
    const onSearch = jest.fn();
    const user = userEvent.setup();
    const getSelect = (options: string[]) => (
      <GroupedSelect
        options={renderGroups([{ id: 'contact', title: 'Contact', options }])}
        onSearch={onSearch}
      />
    );

    const { rerender } = render(getSelect(['Phone']));

    await user.type(screen.getByRole('combobox'), 'p');
    await waitFor(() => expect(getHighlighted()).toBe('Phone'));
    await user.clear(screen.getByRole('combobox'));
    await waitFor(() => expect(onSearch).toHaveBeenLastCalledWith(''));

    /**
     * The consumer renders the former options once more before the answer.
     */
    rerender(getSelect(['Phone']));
    rerender(getSelect(['Email', 'Phone', 'City']));
    expect(getHighlighted()).toBe('Email');
  });

  it('should highlight the value again when a server search is cleared', async () => {
    const onSearch = jest.fn();
    const user = userEvent.setup();
    const getSelect = (options: string[]) => (
      <GroupedSelect
        defaultValue={createItem('City')}
        options={renderGroups([{ id: 'contact', title: 'Contact', options }])}
        onSearch={onSearch}
      />
    );

    const { rerender } = render(getSelect(['Email', 'Phone', 'City']));

    await user.type(screen.getByRole('combobox'), 'p');
    await waitFor(() => expect(getHighlighted()).toBe('Email'));
    rerender(getSelect(['Phone']));
    await user.clear(screen.getByRole('combobox'));
    await waitFor(() => expect(getHighlighted()).toBeNull());
    rerender(getSelect(['Email', 'Phone', 'City']));
    expect(getHighlighted()).toBe('City');
  });

  it.each([
    ['at the place of the highlighted option', ['Phone', 'Date'], null],
    [
      'after loading',
      ['Phone', 'Stage', 'Date'],
      <Select.Loading key="loading" isLoading />,
    ],
  ])(
    'should move the highlight to a value that the consumer changes together with the options: %s',
    async (_name, options, state) => {
      const onChange = jest.fn();
      const user = userEvent.setup();
      const getSelect = (
        value: string,
        names: string[],
        states?: ReactNode
      ) => (
        <GroupedSelect
          value={createItem(value)}
          options={renderGroups([{ id: 'one', title: 'One', options: names }])}
          states={states}
          onChange={onChange}
          isOpen
        />
      );

      const { rerender } = render(
        getSelect('Date', state ? options : ['Date', 'Stage'])
      );

      await waitFor(() => expect(getHighlighted()).toBe('Date'));

      if (state) {
        rerender(getSelect('Date', options, state));
        rerender(getSelect('Phone', options, state));
      }

      rerender(getSelect('Phone', options));
      expect(getHighlighted()).toBe('Phone');
      await user.keyboard('{Enter}');
      expect(onChange.mock.calls).toEqual([[createItem('Phone')]]);
    }
  );

  it('should not scroll to an option that is clicked in a list that stays open', async () => {
    const ControlledSelect = () => {
      const [value, setValue] = React.useState(createItem('Date'));
      const handleChange = (item: SelectItem) => setValue(item);

      return <GroupedSelect value={value} onChange={handleChange} isOpen />;
    };

    const user = userEvent.setup();

    mockLayout();
    render(<ControlledSelect />);
    await waitFor(() => expect(getHighlighted()).toBe('Date'));

    const { scrollTop } = getViewport();

    await user.click(screen.getByRole('option', { name: 'Phone' }));
    expect(getHighlighted()).toBe('Phone');
    expect(screen.getByRole('option', { name: 'Phone' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(getViewport().scrollTop).toBe(scrollTop);
  });

  it('should keep the highlight of a query when the consumer changes the value', async () => {
    const user = userEvent.setup();
    const getSelect = (value: string) => (
      <GroupedSelect value={createItem(value)} isOpen />
    );

    const { rerender } = render(getSelect('Date'));

    await user.type(screen.getByRole('combobox'), 'o');
    await waitFor(() =>
      expect(getOptionNames()).toEqual(['Contact name', 'Phone'])
    );
    await user.keyboard('{ArrowDown}');
    expect(getHighlighted()).toBe('Phone');

    rerender(getSelect('Stage'));
    expect(getHighlighted()).toBe('Phone');
  });

  it.each(['onClick', 'onClickCapture'])(
    'should not scroll to the group when the consumer prevents the click in %s',
    async (handler) => {
      const user = userEvent.setup();
      const handleClick = jest.fn((event: React.MouseEvent) =>
        event.preventDefault()
      );

      mockLayout();
      render(
        <GroupedSelect
          options={renderGroups(GROUPS.slice(0, 2)).map((group) =>
            React.cloneElement(group, { [handler]: handleClick })
          )}
        />
      );
      await user.click(screen.getByText('Conversations'));

      expect(handleClick).toHaveBeenCalledTimes(1);
      expect(getViewport().scrollTop).toBe(0);
    }
  );

  it('should not scroll to the group on a click on its other child', async () => {
    const user = userEvent.setup();

    mockLayout();
    render(
      <GroupedSelect
        options={[
          ...renderGroups(GROUPS.slice(0, 1)),
          <Select.Group key="contact">
            <Select.GroupTitle theme={SelectGroupTitleTheme}>
              Contact
            </Select.GroupTitle>
            <Select.Item theme={SelectItemTheme} item={createItem('Phone')} />
            <span>Hint</span>
          </Select.Group>,
        ]}
      />
    );
    await user.click(screen.getByText('Hint'));
    expect(getViewport().scrollTop).toBe(0);

    await user.click(screen.getByText('Contact'));
    expect(getViewport().scrollTop).toBeGreaterThan(0);
  });

  it('should show groups with the same title and scroll to the clicked one', async () => {
    const user = userEvent.setup();

    mockLayout();
    render(
      <GroupedSelect
        options={renderGroups([
          { id: 'first', title: 'Contact', options: ['Phone', 'Email'] },
          { id: 'second', title: 'Contact', options: ['City', 'Street'] },
        ])}
      />
    );

    const [first, second] = screen.getAllByText('Contact');

    await user.click(second);
    expect(getViewport().scrollTop).toBe(3 * ROW_HEIGHT);
    /**
     * Another point: at the same one it is the second click of a double click.
     */
    fireEvent.click(first, { clientY: 100 });
    expect(getViewport().scrollTop).toBe(0);
  });

  it('should call the consumer handler of the group next to the scroll', async () => {
    const onClick = jest.fn();
    const user = userEvent.setup();

    mockLayout();
    render(
      <GroupedSelect
        options={[
          ...renderGroups(GROUPS.slice(0, 1)),
          <Select.Group key="contact" onClick={onClick}>
            <Select.GroupTitle theme={SelectGroupTitleTheme}>
              Contact
            </Select.GroupTitle>
            <Select.Item theme={SelectItemTheme} item={createItem('Phone')} />
          </Select.Group>,
        ]}
      />
    );
    await user.click(screen.getByText('Contact'));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(getViewport().scrollTop).toBe(4 * ROW_HEIGHT);
  });

  it.each([true, false])(
    'should move through the options of all groups in a circle (search: %s)',
    async (hasSearch) => {
      const onChange = jest.fn();
      const user = userEvent.setup();

      render(<GroupedSelect hasSearch={hasSearch} onChange={onChange} />);

      const target = hasSearch
        ? screen.getByRole('combobox')
        : screen.getAllByRole('list')[0];

      await waitFor(() => expect(target).toHaveFocus());

      const visited: (string | null | undefined)[] = [];

      for (let step = 0; step < 8; step += 1) {
        await user.keyboard('{ArrowDown}');
        visited.push(document.querySelector('.hovered')?.textContent);
      }

      expect(visited).toEqual([
        'Date',
        'Stage',
        'Budget',
        'Channel',
        'Reply time',
        'Contact name',
        'Phone',
        'Date',
      ]);

      await user.keyboard('{ArrowUp}{ArrowUp}{Enter}');
      expect(onChange.mock.calls).toEqual([[createItem('Contact name')]]);
    }
  );

  it('should select the highlighted option with Space when the list has no search field', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();

    render(<GroupedSelect hasSearch={false} onChange={onChange} />);
    await waitFor(() => expect(screen.getAllByRole('list')[0]).toHaveFocus());
    await user.keyboard('{ArrowUp}[Space]');

    expect(onChange.mock.calls).toEqual([[createItem('Phone')]]);
  });

  it.each(['ArrowDown', 'ArrowUp'])(
    'should leave the caret and the scroll of the browser alone on %s',
    async (key) => {
      render(<GroupedSelect />);

      const input = screen.getByRole('combobox');

      await waitFor(() => expect(input).toHaveFocus());
      expect(fireEvent.keyDown(input, { key, code: key })).toBe(false);
    }
  );

  it.each<[SelectStickyTitles | undefined, number, number]>([
    [undefined, 1, 0],
    ['stack', 2, 1],
  ])(
    'should scroll the highlighted option to the middle of the free area (stickyTitles: %s)',
    async (stickyTitles, above, below) => {
      const user = userEvent.setup();

      mockLayout();
      render(
        <GroupedSelect
          defaultValue={createItem('Budget')}
          stickyTitles={stickyTitles}
        />
      );
      await waitFor(() => expect(getHighlighted()).toBe('Budget'));
      await user.keyboard('{ArrowDown}');

      /**
       * Channel is at row 5, in the second of three shown groups.
       */
      const area = VIEWPORT_HEIGHT - (above + below) * ROW_HEIGHT;

      expect(getHighlighted()).toBe('Channel');
      expect(getViewport().scrollTop).toBe(
        5 * ROW_HEIGHT - above * ROW_HEIGHT - (area - ROW_HEIGHT) / 2
      );
    }
  );

  it('should scroll to the place of a clicked title in the stack', async () => {
    const user = userEvent.setup();

    mockLayout();
    render(<GroupedSelect stickyTitles="stack" />);
    await user.click(screen.getByText('Conversations'));

    /**
     * The group starts at row 4. One title stays pinned above it.
     */
    expect(getViewport().scrollTop).toBe(4 * ROW_HEIGHT - ROW_HEIGHT);
  });

  it('should place in the stack the title of a group that a new portion adds', () => {
    const { rerender } = render(
      <GroupedSelect
        options={renderGroups(GROUPS.slice(0, 1))}
        stickyTitles="stack"
      />
    );

    expect(getStackPlaces()).toEqual([['0', '1']]);
    rerender(<GroupedSelect stickyTitles="stack" />);
    expect(getStackPlaces()).toEqual([
      ['0', '3'],
      ['1', '3'],
      ['2', '3'],
    ]);
  });

  it('should change the pinned titles of an open list with the same options', () => {
    const options = renderGroups();
    const { rerender } = render(<GroupedSelect options={options} />);
    const title = screen.getByTitle('Leads');

    expect(title).toHaveClass('title_single');
    rerender(<GroupedSelect options={options} stickyTitles="stack" />);
    expect(title).toHaveClass('title_stack');
    expect(title).not.toHaveClass('title_single');
  });

  it('should show the found options under their titles and hide the groups without them', async () => {
    const user = userEvent.setup();

    render(<GroupedSelect />);
    expect(screen.queryByText('Nothing here')).not.toBeInTheDocument();
    await user.type(screen.getByRole('combobox'), 'e');
    await waitFor(() =>
      expect(getOptionNames()).toEqual([
        'Date',
        'Stage',
        'Budget',
        'Channel',
        'Reply time',
        'Contact name',
        'Phone',
      ])
    );
    await user.type(screen.getByRole('combobox'), ' name');
    await waitFor(() => expect(screen.queryAllByRole('option')).toEqual([]));
    await user.clear(screen.getByRole('combobox'));
    await user.type(screen.getByRole('combobox'), 'time');
    await waitFor(() => expect(getOptionNames()).toEqual(['Reply time']));

    expect(
      screen
        .getAllByRole('group')
        .map((group) => group.parentElement?.textContent)
    ).toEqual(['ConversationsReply time']);
    expect(getHighlighted()).toBe('Reply time');
  });

  it('should not find a group by its title', async () => {
    const user = userEvent.setup();

    render(<GroupedSelect />);
    await user.type(screen.getByRole('combobox'), 'Conversations');

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('No options found')
    );
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it.each([
    ['loading', <Select.Loading key="loading" isLoading />],
    [
      'error',
      <Select.Error key="error" theme={SelectErrorTheme}>
        Error
      </Select.Error>,
    ],
  ])('should show no titles in the %s state', (_state, states) => {
    const { rerender } = render(<GroupedSelect states={states} />);

    expect(screen.queryByText('Leads')).not.toBeInTheDocument();
    rerender(<GroupedSelect />);
    expect(screen.getByText('Leads')).toBeInTheDocument();
  });

  it('should open at the start without a value and at the value with one', () => {
    mockLayout();

    const { unmount } = render(<GroupedSelect />);

    expect(getViewport().scrollTop).toBe(0);
    unmount();
    render(<GroupedSelect value={createItem('Phone')} />);
    expect(getViewport().scrollTop).toBeGreaterThan(0);
  });

  it('should highlight the value when the groups come after loading', async () => {
    const user = userEvent.setup();
    const value = createItem('Reply time');

    const { rerender } = render(
      <GroupedSelect value={value} states={<Select.Loading isLoading />} />
    );

    mockLayout();
    rerender(<GroupedSelect value={value} />);
    await waitFor(() => expect(getHighlighted()).toBe('Reply time'));
    expect(getViewport().scrollTop).toBeGreaterThan(0);
    await user.keyboard('{ArrowDown}');
    expect(getHighlighted()).toBe('Contact name');
  });

  it('should highlight the value and scroll to it when the first options come after opening', async () => {
    const value = createItem('Reply time');
    const { rerender } = render(<GroupedSelect value={value} options={null} />);

    mockLayout();
    rerender(<GroupedSelect value={value} />);
    await waitFor(() => expect(getHighlighted()).toBe('Reply time'));
    expect(getViewport().scrollTop).toBeGreaterThan(0);
  });

  it('should put an option before the groups first and hide the empty value for a query', async () => {
    const user = userEvent.setup();

    render(
      <GroupedSelect
        options={[
          <Select.EmptyValueItem
            key="none"
            theme={SelectEmptyValueItemTheme}
            item={{ value: '', option: 'No date selected' }}
          />,
          ...renderGroups(),
        ]}
      />
    );
    await user.keyboard('{ArrowDown}');
    expect(getHighlighted()).toBe('No date selected');
    await user.keyboard('{ArrowDown}');
    expect(getHighlighted()).toBe('Date');
    await user.type(screen.getByRole('combobox'), 'date');
    await waitFor(() => expect(getOptionNames()).toEqual(['Date']));
  });

  it.each([undefined, createItem('Phone')])(
    'should keep the highlight on its option when a portion adds options before it (value: %p)',
    async (value) => {
      const user = userEvent.setup();
      const { rerender } = render(<GroupedSelect value={value} />);

      await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());

      const steps = value ? '{ArrowUp}{ArrowUp}' : '{ArrowDown>5/}';

      await user.keyboard(steps);
      expect(getHighlighted()).toBe('Reply time');

      const [leads, ...others] = GROUPS;

      rerender(
        <GroupedSelect
          value={value}
          options={renderGroups([
            { ...leads, options: [...leads.options, 'Source', 'Tags'] },
            ...others,
          ])}
        />
      );
      expect(getHighlighted()).toBe('Reply time');
      await user.keyboard('{ArrowDown}');
      expect(getHighlighted()).toBe('Contact name');
    }
  );

  it('should filter on each key, hide the groups without found options and highlight the first one', async () => {
    const filter = jest.fn<ReturnType<SelectFilter>, [string]>(
      (query) =>
        ({ value }) =>
          String(value).toLowerCase().includes(query)
    );

    render(<GroupedSelect filter={filter} />);

    const input = screen.getByRole('combobox');

    const type = (value: string) => {
      fireEvent.change(input, { target: { value } });
    };

    await waitFor(() => expect(input).toHaveFocus());
    fireEvent.keyDown(input, { key: 'ArrowUp', code: 'ArrowUp' });
    expect(getHighlighted()).toBe('Phone');

    type('c');
    expect(getOptionNames()).toEqual(['Channel', 'Contact name']);
    expect(getGroupNames()).toEqual(['Conversations', 'Contact']);
    expect(getHighlighted()).toBe('Channel');

    type('co');
    expect(getOptionNames()).toEqual(['Contact name']);
    expect(getGroupNames()).toEqual(['Contact']);
    expect(getHighlighted()).toBe('Contact name');

    type('');
    expect(getOptionNames()).toHaveLength(7);
    expect(getGroupNames()).toEqual(['Leads', 'Conversations', 'Contact']);
    expect(filter.mock.calls).toEqual([['c'], ['co']]);
  });

  describe('a server search with a pause', () => {
    const DELAY = 300;

    const handleSearch = jest.fn();

    const type = (value: string) => {
      fireEvent.change(screen.getByRole('combobox'), { target: { value } });
    };

    const wait = (time: number) => {
      act(() => {
        jest.advanceTimersByTime(time);
      });
    };

    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should keep the groups and the highlight until the query is sent', () => {
      const onSearch = jest.fn();
      const onLoadMore = jest.fn();

      render(
        <GroupedSelect
          defaultValue={createItem('Channel')}
          onSearch={onSearch}
          searchDelay={DELAY}
          onLoadMore={onLoadMore}
        />
      );
      expect(getHighlighted()).toBe('Channel');
      expect(onLoadMore).toHaveBeenCalledTimes(1);

      type('p');
      wait(DELAY - 1);
      expect(getOptionNames()).toHaveLength(7);
      expect(getHighlighted()).toBe('Channel');
      expect(onSearch).not.toHaveBeenCalled();
      expect(onLoadMore).toHaveBeenCalledTimes(1);

      wait(1);
      expect(onSearch.mock.calls).toEqual([['p']]);
      expect(getHighlighted()).toBe('Date');
      expect(onLoadMore).toHaveBeenCalledTimes(2);
    });

    it('should call onLoadMore for a portion that comes during the pause', () => {
      const onLoadMore = jest.fn();
      const getSelect = (groups: TestGroup[]) => (
        <GroupedSelect
          options={renderGroups(groups)}
          onSearch={handleSearch}
          searchDelay={DELAY}
          onLoadMore={onLoadMore}
        />
      );

      const { rerender } = render(getSelect(GROUPS.slice(0, 2)));

      type('p');
      expect(onLoadMore).toHaveBeenCalledTimes(1);
      rerender(getSelect(GROUPS));
      expect(onLoadMore).toHaveBeenCalledTimes(2);
    });

    it('should call onLoadMore for a scroll to the end during the pause', () => {
      const onLoadMore = jest.fn();

      jest
        .spyOn(HTMLElement.prototype, 'scrollHeight', 'get')
        .mockReturnValue(3 * VIEWPORT_HEIGHT);
      jest
        .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
        .mockReturnValue(VIEWPORT_HEIGHT);
      render(
        <GroupedSelect
          onSearch={handleSearch}
          searchDelay={DELAY}
          onLoadMore={onLoadMore}
        />
      );

      type('p');
      expect(onLoadMore).not.toHaveBeenCalled();
      fireEvent.scroll(getViewport(), {
        target: { scrollTop: 2 * VIEWPORT_HEIGHT },
      });
      expect(onLoadMore).toHaveBeenCalledTimes(1);
    });

    it('should keep the highlight on the value when a portion comes during the pause', () => {
      const getSelect = (added: string[]) => (
        <GroupedSelect
          value={createItem('Channel')}
          options={renderGroups([
            { ...GROUPS[0], options: [...added, ...GROUPS[0].options] },
            ...GROUPS.slice(1),
          ])}
          onSearch={handleSearch}
          searchDelay={DELAY}
        />
      );

      const { rerender } = render(getSelect([]));

      type('p');
      rerender(getSelect(['Source']));
      expect(getHighlighted()).toBe('Channel');

      wait(DELAY);
      expect(getHighlighted()).toBe('Source');
    });

    it('should move the highlight to a value that the consumer changes during the pause', () => {
      const getSelect = (value: string) => (
        <GroupedSelect
          value={createItem(value)}
          onSearch={handleSearch}
          searchDelay={DELAY}
        />
      );

      const { rerender } = render(getSelect('Channel'));

      type('p');
      rerender(getSelect('Phone'));
      expect(getHighlighted()).toBe('Phone');
    });

    it('should keep the highlight on its option when the first key hides the empty value', () => {
      const onLoadMore = jest.fn();

      render(
        <GroupedSelect
          options={[
            <Select.EmptyValueItem
              key="none"
              theme={SelectEmptyValueItemTheme}
              item={{ value: '', option: 'No field selected' }}
            />,
            ...renderGroups(),
          ]}
          onSearch={handleSearch}
          searchDelay={DELAY}
          onLoadMore={onLoadMore}
        />
      );

      const input = screen.getByRole('combobox');

      fireEvent.keyDown(input, { key: 'ArrowDown', code: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'ArrowDown', code: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'ArrowDown', code: 'ArrowDown' });
      expect(getHighlighted()).toBe('Stage');

      type('p');
      expect(getOptionNames()).not.toContain('No field selected');
      expect(getHighlighted()).toBe('Stage');
      expect(onLoadMore).toHaveBeenCalledTimes(1);
    });

    it.each<[string, SelectStickyTitles, ReactNode]>([
      ['groups with a single title', 'single', renderGroups()],
      ['groups with a stack of titles', 'stack', renderGroups()],
      [
        'plain options',
        'single',
        GROUPS.flatMap(({ options }) => options).map((option) => (
          <Select.Item
            key={option}
            theme={SelectItemTheme}
            item={createItem(option)}
          />
        )),
      ],
    ])(
      'should show the highlighted option again when the query is erased during the pause: %s',
      (_name, stickyTitles, options) => {
        const onSearch = jest.fn();

        mockLayout();
        render(
          <GroupedSelect
            options={options}
            stickyTitles={stickyTitles}
            states={<Select.Loading isLoading={false} />}
            onSearch={onSearch}
            searchDelay={DELAY}
          />
        );

        /**
         * Goes from the first option to the last one.
         */
        fireEvent.keyDown(screen.getByRole('combobox'), {
          key: 'ArrowUp',
          code: 'ArrowUp',
        });

        const viewport = getViewport();
        const { scrollTop } = viewport;

        expect(getHighlighted()).toBe('Phone');
        expect(scrollTop).toBeGreaterThan(0);

        type('p');
        wait(DELAY - 1);
        expect(screen.queryAllByRole('option')).toHaveLength(0);

        /**
         * A browser scrolls an area without content to the start.
         */
        viewport.scrollTop = 0;
        type('');
        expect(getHighlighted()).toBe('Phone');
        expect(getViewport().scrollTop).toBe(scrollTop);

        wait(DELAY);
        expect(onSearch.mock.calls).toEqual([['']]);
        expect(getViewport().scrollTop).toBe(scrollTop);
      }
    );

    it('should show the option of the user again, not the value, when the query is erased during the pause', () => {
      mockLayout();
      render(
        <GroupedSelect
          value={createItem('Date')}
          states={<Select.Loading isLoading={false} />}
          onSearch={handleSearch}
          searchDelay={DELAY}
        />
      );
      fireEvent.keyDown(screen.getByRole('combobox'), {
        key: 'ArrowUp',
        code: 'ArrowUp',
      });

      const viewport = getViewport();
      const { scrollTop } = viewport;

      expect(getHighlighted()).toBe('Phone');
      expect(scrollTop).toBeGreaterThan(0);

      type('p');
      viewport.scrollTop = 0;
      type('');
      expect(getHighlighted()).toBe('Phone');
      expect(getViewport().scrollTop).toBe(scrollTop);
    });
  });

  describe('the highlight of the list and of the user', () => {
    interface TestSelectProps {
      /**
       * Labels of the options of the only group.
       */
      options: string[];
      /**
       * Label of the selected option.
       */
      value?: string;
      /**
       * Handler of the selection.
       */
      onChange?: (item: SelectItem) => void;
      /**
       * Handler of the search; with it the consumer finds the options.
       */
      onSearch?: (query: string) => void;
    }

    const TestSelect = ({ options, value, ...props }: TestSelectProps) => (
      <GroupedSelect
        {...props}
        {...(value === undefined ? {} : { value: createItem(value) })}
        options={renderGroups([{ id: 'one', title: 'One', options }])}
        isOpen
      />
    );

    const search = async (text: string, highlighted: string | null) => {
      const user = userEvent.setup();
      const input = screen.getByRole('combobox');

      await (text ? user.type(input, text) : user.clear(input));
      await waitFor(() => expect(getHighlighted()).toBe(highlighted));
    };

    it('should highlight nothing after a query when the value is not in the list', async () => {
      const onChange = jest.fn();
      const user = userEvent.setup();

      render(
        <TestSelect options={['a1', 'b1']} value="none" onChange={onChange} />
      );
      await search('b', 'b1');
      await search('', null);
      await user.keyboard('{Enter}');
      expect(onChange).not.toHaveBeenCalled();

      await user.keyboard('{ArrowDown}{Enter}');
      expect(onChange.mock.calls).toEqual([[createItem('a1')]]);
    });

    it('should drop the highlight with the option of the value and take it back with the option', async () => {
      const { rerender } = render(
        <TestSelect options={['a', 'b', 'c']} value="b" />
      );

      await waitFor(() => expect(getHighlighted()).toBe('b'));
      rerender(<TestSelect options={['a', 'c']} value="b" />);
      expect(getHighlighted()).toBeNull();
      rerender(<TestSelect options={['a', 'c', 'b']} value="b" />);
      expect(getHighlighted()).toBe('b');
    });

    it.each(['ArrowDown', 'a click'])(
      'should leave the user on an option at the former index of the list (%s)',
      async (way) => {
        const user = userEvent.setup();
        const options = ['a1', 'b1', 'c1'];
        const { rerender } = render(
          <TestSelect options={options} value="c1" />
        );

        await search('a', 'a1');
        await search('', 'c1');
        rerender(<TestSelect options={options} value="b1" />);
        expect(getHighlighted()).toBe('b1');
        await (way === 'ArrowDown'
          ? user.keyboard('{ArrowDown}')
          : user.click(screen.getByRole('option', { name: 'c1' })));
        rerender(<TestSelect options={[...options]} value="b1" />);
        expect(getHighlighted()).toBe('c1');
      }
    );

    it('should highlight the first option after a query in a list without groups', async () => {
      const user = userEvent.setup();

      render(
        <GroupedSelect
          value={createItem('none')}
          options={['a1', 'b1', 'b2'].map((option) => (
            <Select.Item
              key={option}
              theme={SelectItemTheme}
              item={createItem(option)}
            />
          ))}
        />
      );
      await search('b', 'b1');
      await user.keyboard('{ArrowDown}');
      expect(getHighlighted()).toBe('b2');
      await user.clear(screen.getByRole('combobox'));
      await waitFor(() => expect(getOptionNames()).toHaveLength(3));

      expect(screen.getByRole('option', { name: 'a1' })).toHaveClass('hovered');
    });

    it('should keep the option of the user in the groups that show again after loading', async () => {
      const user = userEvent.setup();
      const getSelect = (isLoading: boolean) => (
        <GroupedSelect
          value={createItem('Channel')}
          states={<Select.Loading isLoading={isLoading} />}
        />
      );

      const { rerender } = render(getSelect(false));

      await waitFor(() => expect(getHighlighted()).toBe('Channel'));
      await user.keyboard('{ArrowUp}');

      const highlighted = getHighlighted();

      expect(highlighted).not.toBe('Channel');
      rerender(getSelect(true));
      rerender(getSelect(true));
      rerender(getSelect(false));
      expect(getHighlighted()).toBe(highlighted);
    });

    it('should keep the first found option when the user comes back to it', async () => {
      const user = userEvent.setup();
      const onSearch = jest.fn();
      const { rerender } = render(
        <TestSelect options={['a1', 'a2']} onSearch={onSearch} />
      );

      await search('a', 'a1');
      await user.keyboard('{ArrowDown}{ArrowUp}');
      rerender(<TestSelect options={['z', 'a1', 'a2']} onSearch={onSearch} />);
      expect(getHighlighted()).toBe('a1');
    });

    it('should keep the first found option when the user clicks back to it', async () => {
      const user = userEvent.setup();
      const onSearch = jest.fn();
      const { rerender } = render(
        <TestSelect options={['a1', 'a2']} onSearch={onSearch} />
      );

      await search('a', 'a1');
      await user.click(screen.getByRole('option', { name: 'a2' }));
      await user.click(screen.getByRole('option', { name: 'a1' }));
      rerender(<TestSelect options={['z', 'a1', 'a2']} onSearch={onSearch} />);
      expect(getHighlighted()).toBe('a1');
    });

    it('should highlight the first option of every answer after an empty list', async () => {
      const onSearch = jest.fn();
      const { rerender } = render(
        <TestSelect options={[]} onSearch={onSearch} />
      );

      await userEvent.setup().type(screen.getByRole('combobox'), 'a');
      await waitFor(() => expect(onSearch).toHaveBeenLastCalledWith('a'));
      rerender(<TestSelect options={['a', 'b']} onSearch={onSearch} />);
      expect(getHighlighted()).toBe('a');
      rerender(<TestSelect options={['c', 'b', 'a']} onSearch={onSearch} />);
      expect(getHighlighted()).toBe('c');
    });

    it('should highlight the first option of every answer when the list was emptied after an arrow', async () => {
      const user = userEvent.setup();
      const onSearch = jest.fn();
      const { rerender } = render(
        <TestSelect options={['x', 'y', 'z']} onSearch={onSearch} />
      );

      await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
      await user.keyboard('{ArrowUp}');
      expect(getHighlighted()).toBe('z');
      rerender(<TestSelect options={[]} onSearch={onSearch} />);
      await user.keyboard('a');
      rerender(<TestSelect options={['a', 'b']} onSearch={onSearch} />);
      expect(getHighlighted()).toBe('a');
      rerender(<TestSelect options={['c', 'b', 'a']} onSearch={onSearch} />);
      expect(getHighlighted()).toBe('c');
    });

    it.each([
      ['the first option', undefined, 'b0'],
      ['the value', 'b6', 'b6'],
    ])(
      'should highlight %s and scroll to it when the option of the user is gone without a query',
      async (_, value, highlighted) => {
        const user = userEvent.setup();
        const getOptions = (last: string) => [
          ...Array.from({ length: 12 }, (_item, index) => `b${index}`),
          last,
        ];

        const isVisible = () => {
          const option = screen.getByRole('option', { name: highlighted });
          const { top } = option.getBoundingClientRect();

          return top >= ROW_HEIGHT && top <= VIEWPORT_HEIGHT - ROW_HEIGHT;
        };

        mockLayout();

        const { rerender } = render(
          <TestSelect options={getOptions('last')} value={value} />
        );

        await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
        await user.keyboard('{ArrowDown}'.repeat(value ? 6 : 13));
        expect(getHighlighted()).toBe('last');
        expect(isVisible()).toBe(false);

        rerender(<TestSelect options={getOptions('other')} value={value} />);
        expect(getHighlighted()).toBe(highlighted);
        expect(isVisible()).toBe(true);
      }
    );

    it('should highlight the first option of an answer without the option of the user', async () => {
      const user = userEvent.setup();
      const onSearch = jest.fn();
      const getOptions = (name: string) =>
        Array.from({ length: 12 }, (_, index) => `${name}${index}`);

      mockLayout();

      const { rerender } = render(
        <TestSelect options={getOptions('a')} onSearch={onSearch} />
      );

      await search('a', 'a0');
      await user.keyboard('{ArrowUp}');
      expect(getHighlighted()).toBe('a11');
      expect(getViewport().scrollTop).toBeGreaterThan(0);

      rerender(<TestSelect options={getOptions('b')} onSearch={onSearch} />);
      expect(getHighlighted()).toBe('b0');
      expect(getViewport().scrollTop).toBeLessThanOrEqual(0);

      /**
       * The highlight is of the list again and does not follow its option.
       */
      rerender(
        <TestSelect options={['c0', ...getOptions('b')]} onSearch={onSearch} />
      );
      expect(getHighlighted()).toBe('c0');
    });

    it('should leave the highlight on a clicked option when the consumer keeps the value', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <TestSelect options={['a', 'b', 'c']} value="a" />
      );

      await waitFor(() => expect(getHighlighted()).toBe('a'));
      await user.click(screen.getByRole('option', { name: 'c' }));
      rerender(<TestSelect options={['a', 'b', 'd', 'c']} value="a" />);
      expect(getHighlighted()).toBe('c');
    });
  });

  it('should keep the highlight of the last opening on its option when a portion adds options before it', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<GroupedSelect />);

    await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
    await user.keyboard('{ArrowUp}');
    expect(getHighlighted()).toBe('Phone');
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button'));
    expect(getHighlighted()).toBe('Phone');

    rerender(
      <GroupedSelect
        options={renderGroups([
          { ...GROUPS[0], options: ['New', ...GROUPS[0].options] },
          ...GROUPS.slice(1),
        ])}
      />
    );
    expect(getHighlighted()).toBe('Phone');
  });

  it.each([
    ['ArrowUp', 'last', 'Budget'],
    ['ArrowDown', 'first', GROUPS[0].options[0]],
  ])(
    'should go with %s to the %s option when the list is shorter than the index of the highlight',
    async (key, _, expected) => {
      const user = userEvent.setup();
      const { rerender } = render(<GroupedSelect />);

      await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
      await user.keyboard('{ArrowUp}');
      expect(getHighlighted()).toBe('Phone');

      rerender(<GroupedSelect options={[]} />);
      rerender(<GroupedSelect options={renderGroups(GROUPS.slice(0, 1))} />);
      await user.keyboard(`{${key}}`);
      expect(getHighlighted()).toBe(expected);
    }
  );

  it('should accept a wrapper with the prop item inside a group', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();

    const Wrapper = ({ item }: { item: SelectItem }) => (
      <Select.Item theme={SelectItemTheme} item={item} />
    );

    render(
      <GroupedSelect
        onChange={onChange}
        options={
          <Select.Group>
            <Select.GroupTitle theme={SelectGroupTitleTheme}>
              Leads
            </Select.GroupTitle>
            <Wrapper item={createItem('Date')} />
            <Wrapper item={createItem('Stage')} />
          </Select.Group>
        }
      />
    );
    await user.keyboard('{ArrowUp}{Enter}');
    expect(onChange.mock.calls).toEqual([[createItem('Stage')]]);
  });

  it('should render the other children of a group after its options', () => {
    render(
      <GroupedSelect
        options={
          <Select.Group>
            <Select.GroupTitle theme={SelectGroupTitleTheme}>
              Leads
            </Select.GroupTitle>
            <span>Footer of the group</span>
            <Select.Item theme={SelectItemTheme} item={createItem('Date')} />
          </Select.Group>
        }
      />
    );

    expect(screen.getByRole('group').parentElement).toHaveTextContent(
      'LeadsDateFooter of the group'
    );
    expect(getOptionNames()).toEqual(['Date']);
  });

  it('should name the group by its title in a listbox', () => {
    render(<GroupedSelect />);

    const group = within(screen.getByRole('listbox')).getByRole('group', {
      name: 'Conversations',
    });

    expect(within(group).getAllByRole('option')).toHaveLength(2);

    /**
     * HTML does not allow the role `group` on `li`.
     */
    expect(group.tagName).toBe('UL');
    expect(group.parentElement).toHaveAttribute('role', 'presentation');
    expect(screen.getByText('Conversations').parentElement).toHaveAttribute(
      'title',
      'Conversations'
    );
  });

  it('should be a list in a list item without a search field', () => {
    render(<GroupedSelect hasSearch={false} />);

    const list = screen.getByRole('list', { name: 'Conversations' });

    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(list.parentElement).toBe(
      screen.getByText('Conversations').closest('li')
    );
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  describe('outside its place', () => {
    const group = renderGroups(GROUPS.slice(0, 1));

    beforeEach(() => {
      jest.spyOn(console, 'error').mockImplementation();
    });

    it.each([
      ['a fragment', <React.Fragment key="fragment">{group}</React.Fragment>],
      [
        'another group',
        <Select.Group key="outer">
          <Select.GroupTitle theme={SelectGroupTitleTheme}>
            Outer
          </Select.GroupTitle>
          <Select.Item theme={SelectItemTheme} item={createItem('Date')} />
          {group}
        </Select.Group>,
      ],
    ])('should throw in %s', (_place, options) => {
      expect(() => render(<GroupedSelect options={options} />)).toThrow(
        '`Select.Group` must be a direct child of `Select.Options`'
      );
    });

    it('should throw next to the options part', () => {
      expect(() =>
        render(
          <Select theme={SelectRootTheme} isDefaultOpen>
            <Select.List theme={SelectListTheme}>{group}</Select.List>
          </Select>
        )
      ).toThrow('`Select.Group` must be a direct child of `Select.Options`');
    });
  });

  describe('a list that changes between groups and plain options', () => {
    const renderPlain = (options: string[]) =>
      options.map((option) => (
        <Select.Item
          key={option}
          theme={SelectItemTheme}
          item={createItem(option)}
        />
      ));

    const PLAIN = renderPlain(
      Array.from({ length: 30 }, (_, index) => `Plain ${index + 1}`)
    );

    const isHighlightShown = () => {
      const name = getHighlighted() ?? '';
      const { top } = screen
        .getByRole('option', { name })
        .getBoundingClientRect();

      return top >= 0 && top <= VIEWPORT_HEIGHT - ROW_HEIGHT;
    };

    it('should scroll to the highlighted option when plain options replace the groups', async () => {
      const user = userEvent.setup();

      mockLayout();

      const { rerender } = render(<GroupedSelect />);

      await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
      rerender(<GroupedSelect options={PLAIN} />);
      await user.keyboard('{ArrowDown>20/}');
      expect(getHighlighted()).toBe('Plain 20');
      expect(isHighlightShown()).toBe(true);
    });

    it('should scroll to the highlighted option when groups replace the plain options', async () => {
      const user = userEvent.setup();

      mockLayout();

      const { rerender } = render(<GroupedSelect options={PLAIN} />);

      await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
      rerender(<GroupedSelect />);
      await user.keyboard('{ArrowUp}');
      expect(getHighlighted()).toBe('Phone');
      expect(isHighlightShown()).toBe(true);
    });

    it('should highlight the value when the groups come back after a plain answer to a query', async () => {
      const onSearch = jest.fn();
      const user = userEvent.setup();
      const getSelect = (options?: ReactNode) => (
        <GroupedSelect
          value={createItem('Channel')}
          options={options}
          onSearch={onSearch}
        />
      );

      const { rerender } = render(getSelect());

      await waitFor(() => expect(getHighlighted()).toBe('Channel'));
      await user.keyboard('p');
      rerender(getSelect(renderPlain(['Phone', 'Reply time'])));
      expect(getHighlighted()).toBe('Phone');
      await user.keyboard('{Backspace}');
      rerender(getSelect(renderPlain(['Phone', 'Reply time'])));
      rerender(getSelect());
      expect(getHighlighted()).toBe('Channel');
    });

    it('should highlight the first option of every answer that comes to an empty list', async () => {
      const onSearch = jest.fn();
      const user = userEvent.setup();
      const getSelect = (options: string[]) => (
        <GroupedSelect
          options={
            options.length > 0
              ? renderGroups([{ id: 'one', title: 'One', options }])
              : []
          }
          onSearch={onSearch}
        />
      );

      const { rerender } = render(getSelect([]));

      await user.type(screen.getByRole('combobox'), 'a');
      rerender(getSelect([]));
      rerender(getSelect(['a', 'b']));
      expect(getHighlighted()).toBe('a');
      rerender(getSelect(['c', 'b', 'a']));
      expect(getHighlighted()).toBe('c');
    });

    it('should keep the plain option of the user in the answer with groups', async () => {
      const onSearch = jest.fn();
      const user = userEvent.setup();
      const getSelect = (options: ReactNode) => (
        <GroupedSelect options={options} onSearch={onSearch} />
      );

      const { rerender } = render(getSelect(renderPlain(['b1', 'b2', 'b3'])));

      await user.type(screen.getByRole('combobox'), 'b');
      await user.keyboard('{ArrowUp}');
      expect(getHighlighted()).toBe('b3');
      rerender(
        getSelect(
          renderGroups([
            { id: 'one', title: 'One', options: ['b2', 'b1'] },
            { id: 'two', title: 'Two', options: ['b3'] },
          ])
        )
      );
      expect(getHighlighted()).toBe('b3');
    });
  });

  it('should keep working after the last group is gone', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<GroupedSelect />);

    await user.keyboard('{ArrowDown>2/}');
    act(() => {
      rerender(
        <GroupedSelect
          options={['Date', 'Stage', 'Budget'].map((option) => (
            <Select.Item
              key={option}
              theme={SelectItemTheme}
              item={createItem(option)}
            />
          ))}
        />
      );
    });
    await user.keyboard('{ArrowDown}');
    expect(getHighlighted()).toBe('Budget');
  });
});

describe('Select.GroupTitle', () => {
  const renderTitledGroup = (
    title: ReactNode,
    props: Partial<SelectGroupTitleProps> = {},
    groupProps: Partial<SelectGroupProps> = {}
  ) => (
    <Select.Group key="titled" {...groupProps}>
      <Select.GroupTitle theme={SelectGroupTitleTheme} {...props}>
        {title}
      </Select.GroupTitle>
      <Select.Item theme={SelectItemTheme} item={createItem('Phone')} />
      <Select.Item theme={SelectItemTheme} item={createItem('Email')} />
    </Select.Group>
  );

  const renderPlainGroup = (
    key: string,
    options: string[],
    props: Partial<SelectGroupProps> = {}
  ) => (
    <Select.Group key={key} aria-label={key} {...props}>
      {options.map((option) => (
        <Select.Item
          key={option}
          theme={SelectItemTheme}
          item={createItem(option)}
        />
      ))}
    </Select.Group>
  );

  itFollowsComponentContract({
    component: Select.GroupTitle,
    displayName: 'Select.GroupTitle',
    props: { theme: SelectGroupTitleTheme, children: 'Leads' },
    wrapper: ({ children }: { children: ReactNode }) => {
      const title = React.Children.only(children) as React.ReactElement;

      return (
        <GroupedSelect
          options={
            <Select.Group>
              <Select.Item theme={SelectItemTheme} item={createItem('Date')} />
              {title}
            </Select.Group>
          }
        />
      );
    },
  });

  it.each(['single', 'stack'] as const)(
    'should stand before the options wherever the group has it: %s',
    (stickyTitles) => {
      render(
        <GroupedSelect
          stickyTitles={stickyTitles}
          options={
            <Select.Group>
              <span>Footer</span>
              <Select.Item theme={SelectItemTheme} item={createItem('Date')} />
              <Select.GroupTitle theme={SelectGroupTitleTheme}>
                Leads
              </Select.GroupTitle>
            </Select.Group>
          }
        />
      );

      expect(
        screen.getByRole('group', { name: 'Leads' }).parentElement
      ).toHaveTextContent(/^LeadsDateFooter$/);
      expect(screen.getAllByText('Leads')).toHaveLength(1);
    }
  );

  it('should show a string in the native tooltip unless the consumer sets another one', () => {
    const { rerender } = render(
      <GroupedSelect options={renderTitledGroup('Contact')} />
    );
    const getTitle = () => screen.getByText('Contact').closest('div');

    expect(getTitle()).toHaveAttribute('title', 'Contact');

    rerender(
      <GroupedSelect
        options={renderTitledGroup('Contact', { title: 'Main contact' })}
      />
    );
    expect(getTitle()).toHaveAttribute('title', 'Main contact');
  });

  it('should leave the tooltip of a title with elements to the consumer', () => {
    const content = (
      <>
        <span>Contact</span>
        <span>2</span>
      </>
    );

    const { rerender } = render(
      <GroupedSelect options={renderTitledGroup(content)} />
    );
    const getTitle = () => screen.getByText('Contact').closest('div');

    expect(getTitle()).not.toHaveAttribute('title');
    expect(screen.getByRole('group', { name: 'Contact 2' })).toBeVisible();

    rerender(
      <GroupedSelect
        options={renderTitledGroup(content, { title: 'Contact, 2 fields' })}
      />
    );
    expect(getTitle()).toHaveAttribute('title', 'Contact, 2 fields');
  });

  it('should name the group by the id that the consumer sets', () => {
    render(
      <GroupedSelect
        options={renderTitledGroup('Contact', { id: 'contact-title' })}
      />
    );

    expect(screen.getByText('Contact').closest('div')).toHaveAttribute(
      'id',
      'contact-title'
    );
    expect(screen.getByRole('group', { name: 'Contact' })).toHaveAttribute(
      'aria-labelledby',
      'contact-title'
    );
  });

  it('should scroll on a click on an element of the title and call the handlers of the consumer', async () => {
    const onClick = jest.fn();
    const onMouseDown = jest.fn();
    const user = userEvent.setup();

    mockLayout();
    render(
      <GroupedSelect
        options={[
          ...renderGroups(GROUPS.slice(0, 1)),
          renderTitledGroup(<b>Contact</b>, {
            title: 'Contact',
            onClick,
            onMouseDown,
          }),
        ]}
      />
    );
    await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
    await user.click(screen.getByText('Contact'));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onMouseDown).toHaveBeenCalledTimes(1);
    expect(getViewport().scrollTop).toBe(4 * ROW_HEIGHT);
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('should not scroll when the consumer prevents the click on the title', () => {
    mockLayout();
    render(
      <GroupedSelect
        options={[
          ...renderGroups(GROUPS.slice(0, 1)),
          renderTitledGroup('Contact', {
            onClick: (event) => event.preventDefault(),
          }),
        ]}
      />
    );
    fireEvent.click(screen.getByText('Contact'));
    expect(getViewport().scrollTop).toBe(0);

    fireEvent.click(screen.getByText('Leads'));
    expect(getViewport().scrollTop).toBe(0);
  });

  it('should keep the style of the consumer next to the place in the stack', () => {
    render(
      <GroupedSelect
        stickyTitles="stack"
        options={renderTitledGroup('Contact', { style: { color: 'red' } })}
      />
    );

    expect(screen.getByText('Contact').closest('div')).toHaveStyle({
      color: 'red',
    });
    expect(getStackPlaces()).toEqual([['0', '1']]);
  });

  describe('a group without it', () => {
    it.each([
      ['group', true],
      ['list', false],
    ])(
      'should be a %s with the name from aria-label (search: %s)',
      (role, hasSearch) => {
        render(
          <GroupedSelect
            hasSearch={hasSearch}
            options={renderPlainGroup('Recent', ['Date'])}
          />
        );

        const group = screen.getByRole(role, { name: 'Recent' });

        expect(group.tagName).toBe('UL');
        expect(group).not.toHaveAttribute('aria-labelledby');
        expect(group.parentElement).not.toHaveAttribute('aria-label');
        expect(group).toHaveTextContent(/^Date$/);
      }
    );

    it('should take the name from aria-label with a title too', () => {
      render(
        <GroupedSelect
          options={renderTitledGroup(
            <svg />,
            {},
            { 'aria-label': 'Main contact' }
          )}
        />
      );

      expect(
        screen.getByRole('group', { name: 'Main contact' })
      ).toBeInTheDocument();
    });

    it('should let the arrows and Enter through its options', async () => {
      const onChange = jest.fn();
      const user = userEvent.setup();

      mockLayout();
      render(
        <GroupedSelect
          onChange={onChange}
          options={[
            renderPlainGroup('Recent', ['Date', 'Stage']),
            renderTitledGroup('Contact'),
          ]}
        />
      );
      await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());

      for (const name of ['Date', 'Stage', 'Phone', 'Email', 'Date']) {
        await user.keyboard('{ArrowDown}');
        expect(getHighlighted()).toBe(name);
      }

      await user.keyboard('{Enter}');
      expect(onChange.mock.calls).toEqual([[createItem('Date')]]);
    });

    it('should scroll to the highlighted option', async () => {
      const options = Array.from({ length: 30 }, (_, index) => `${index + 1}`);
      const user = userEvent.setup();

      mockLayout();
      render(<GroupedSelect options={renderPlainGroup('Recent', options)} />);
      await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
      await user.keyboard('{ArrowUp}');

      expect(getHighlighted()).toBe('30');
      expect(getViewport().scrollTop).toBeGreaterThan(20 * ROW_HEIGHT);
    });

    it('should take no place in the stack', () => {
      render(
        <GroupedSelect
          stickyTitles="stack"
          options={[
            renderPlainGroup('Recent', ['City']),
            ...renderGroups(GROUPS.slice(0, 1)),
            renderPlainGroup('Other', ['Street']),
            renderTitledGroup('Contact'),
          ]}
        />
      );

      expect(getStackPlaces()).toEqual([
        ['0', '2'],
        ['1', '2'],
      ]);
    });

    it.each([
      ['single', 0],
      ['stack', 1],
    ] as const)(
      'should not change the place of a clicked title after it: %s',
      (stickyTitles, pinnedAbove) => {
        const options = ['City', 'Street', 'Index'];

        mockLayout();
        render(
          <GroupedSelect
            stickyTitles={stickyTitles}
            options={[
              renderPlainGroup('Recent', options),
              ...renderGroups(GROUPS.slice(0, 1)),
              renderTitledGroup('Contact'),
            ]}
          />
        );
        fireEvent.click(screen.getByText('Contact'));

        /**
         * The title of the group stands in row 7: after three options,
         * the title of `Leads` and its three options.
         */
        expect(getViewport().scrollTop).toBe((7 - pinnedAbove) * ROW_HEIGHT);
      }
    );
  });

  describe('outside its place', () => {
    const renderTitle = (name: string) => (
      <Select.GroupTitle key={name} theme={SelectGroupTitleTheme}>
        {name}
      </Select.GroupTitle>
    );

    const renderGroup = (titles: ReactNode) => (
      <Select.Group>
        {titles}
        <Select.Item theme={SelectItemTheme} item={createItem('Date')} />
      </Select.Group>
    );

    it.each([
      ['next to the groups', renderTitle('Leads')],
      ['in a fragment', renderGroup(<>{renderTitle('Leads')}</>)],
      [
        'after another title of the group',
        renderGroup([renderTitle('Leads'), renderTitle('Contact')]),
      ],
    ])('should throw %s', (_place, options) => {
      jest.spyOn(console, 'error').mockImplementation();

      expect(() => render(<GroupedSelect options={options} />)).toThrow(
        '`Select.GroupTitle` must be the only title among the direct children of `Select.Group`'
      );
    });
  });
});
