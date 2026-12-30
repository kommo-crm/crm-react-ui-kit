import React, {
  createElement,
  type ElementType,
  type ReactNode,
  StrictMode,
  useState,
} from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import { Label, LabelTheme } from '@ui-kit/components/Label';
import {
  Select,
  SelectGroupTitleTheme,
  type SelectItem,
} from '@ui-kit/components/Select';
import { type SelectFilter } from '@ui-kit/components/Select/Select.types';

import { type SearchFilterProps } from '@ui-kit/components/Search';

import {
  CheckboxesDropdown,
  type CheckboxesDropdownProps,
  CheckboxesDropdownArrowTheme,
  CheckboxesDropdownButtonTheme,
  CheckboxesDropdownEmptyTheme,
  CheckboxesDropdownIconTheme,
  CheckboxesDropdownItemTheme,
  CheckboxesDropdownListTheme,
  CheckboxesDropdownLoadingMoreTheme,
  CheckboxesDropdownSearchClearTheme,
  CheckboxesDropdownSearchIconTheme,
  CheckboxesDropdownSearchInputTheme,
  CheckboxesDropdownSearchTheme,
  CheckboxesDropdownSelectAllItemTheme,
  CheckboxesDropdownValueTheme,
} from '..';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  act(() => {
    jest.runOnlyPendingTimers();
  });
  jest.useRealTimers();
});

const CITIES: SelectItem[] = [
  { value: 'ny', option: 'New York' },
  { value: 'la', option: 'Los Angeles' },
  { value: 'ch', option: 'Chicago' },
];

/**
 * Matches the options whose text contains the query, case-insensitive.
 */
const containsFilter: SelectFilter = (query) => (item) =>
  String(item.option).toLowerCase().includes(query.toLowerCase());

const wait = (ms: number) => {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
};

/**
 * Returns options named `City 0`, `City 1` and so on.
 */
const createCities = (count: number): SelectItem[] => {
  return Array.from({ length: count }, (_, index) => ({
    value: index,
    option: `City ${index}`,
  }));
};

const setupUser = () => {
  return userEvent.setup({
    advanceTimers: jest.advanceTimersByTime,
    delay: null,
  });
};

/**
 * Search props of the dropdown that the tests vary.
 */
type SearchPartProps = SearchFilterProps<SelectFilter>;

const VALUE_LABELS = {
  none: 'None selected',
  all: 'All',
  more: (count: number) => `+${count} more`,
};

/**
 * Stands for the loading of the next portion of options.
 */
const handleLoadMore = () => undefined;

const SELECT_ALL_LABELS = {
  selectAll: 'Select all',
  selectNone: 'Select none',
};

const renderItems = (items = CITIES) => {
  return items.map((item) => (
    <CheckboxesDropdown.Item
      key={item.value}
      theme={CheckboxesDropdownItemTheme}
      item={item}
    >
      <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
      <CheckboxesDropdown.Option>{item.option}</CheckboxesDropdown.Option>
    </CheckboxesDropdown.Item>
  ));
};

const renderSearch = (
  filter?: SelectFilter | null,
  search?: SearchPartProps
) => (
  <CheckboxesDropdown.Search
    theme={CheckboxesDropdownSearchTheme}
    {...(search ?? { filter })}
  >
    <CheckboxesDropdown.SearchIcon theme={CheckboxesDropdownSearchIconTheme} />
    <CheckboxesDropdown.SearchInput
      theme={CheckboxesDropdownSearchInputTheme}
      aria-label="Search"
    />
    <CheckboxesDropdown.SearchClear
      theme={CheckboxesDropdownSearchClearTheme}
    />
  </CheckboxesDropdown.Search>
);

interface DropdownProps extends Omit<CheckboxesDropdownProps, 'children'> {
  options?: ReactNode;
  hasSearch?: boolean;
  filter?: SelectFilter | null;
  search?: SearchPartProps;
  maxVisibleValues?: number;
  hasLoadMore?: boolean;
  isLoading?: boolean;
  /**
   * Rows before the options, such as `CheckboxesDropdown.Loading`.
   */
  states?: ReactNode;
}

const Dropdown = (props: DropdownProps) => {
  const {
    options = renderItems(),
    hasSearch = true,
    filter,
    search,
    maxVisibleValues,
    hasLoadMore = false,
    isLoading,
    states,
    ...rest
  } = props;

  const onLoadMore = hasLoadMore ? handleLoadMore : undefined;

  return (
    <CheckboxesDropdown {...rest}>
      <CheckboxesDropdown.Button
        theme={CheckboxesDropdownButtonTheme}
        isLoading={isLoading}
      >
        <CheckboxesDropdown.CheckboxSelectAll
          theme={CheckboxLightTheme}
          aria-label="Select all cities"
        />
        <CheckboxesDropdown.Value
          theme={CheckboxesDropdownValueTheme}
          aria-label="Cities"
          labels={VALUE_LABELS}
          maxVisibleValues={maxVisibleValues}
        />
        <CheckboxesDropdown.Arrow theme={CheckboxesDropdownArrowTheme} />
      </CheckboxesDropdown.Button>
      <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
        {hasSearch && renderSearch(filter, search)}
        {states}
        <CheckboxesDropdown.Options onLoadMore={onLoadMore}>
          <CheckboxesDropdown.SelectAllItem
            theme={CheckboxesDropdownSelectAllItemTheme}
          >
            <CheckboxesDropdown.CheckboxSelectAll theme={CheckboxLightTheme} />
            <CheckboxesDropdown.SelectAllOption labels={SELECT_ALL_LABELS} />
          </CheckboxesDropdown.SelectAllItem>
          {options}
        </CheckboxesDropdown.Options>
        <CheckboxesDropdown.Empty theme={CheckboxesDropdownEmptyTheme}>
          No options found
        </CheckboxesDropdown.Empty>
      </CheckboxesDropdown.List>
    </CheckboxesDropdown>
  );
};

/**
 * Keeps the selection in its state, as a consumer of the controlled mode.
 */
const ControlledDropdown = (
  props: DropdownProps & { initialValue?: SelectItem[] }
) => {
  const { initialValue = [], onChange, ...rest } = props;
  const [value, setValue] = useState(initialValue);

  return (
    <Dropdown
      {...rest}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
};

const getControlCheckbox = () => {
  return screen.getByRole('checkbox', { name: 'Select all cities' });
};

const getButton = () => screen.getByRole('button', { name: 'Cities' });

const handlePreventRepeat = (event: React.KeyboardEvent) => {
  if (event.repeat) {
    event.preventDefault();
  }
};

const focusOnMount = (node: HTMLInputElement | null) => node?.focus();

const getOption = (name: string) => screen.getByRole('option', { name });

/**
 * Opens the dropdown `next` when an option of the open one is chosen.
 */
const TwoDropdowns = (props: { initial: string; next: string }) => {
  const { initial, next } = props;
  const [openName, setOpenName] = useState(initial);

  return (
    <>
      {['First', 'Second'].map((name) => (
        <Dropdown
          key={name}
          isOpen={openName === name}
          options={renderItems([{ value: name, option: `${name} city` }])}
          onChange={() => setOpenName(next)}
        />
      ))}
    </>
  );
};

describe('CheckboxesDropdown', () => {
  /**
   * The contract below covers the other parts: `List` renders nothing while
   * closed and takes no ref.
   */
  it('should name the List part', () => {
    expect(CheckboxesDropdown.List.displayName).toBe('CheckboxesDropdown.List');
  });

  it('should throw when a part is used outside the root', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() =>
      render(
        <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
          <span />
        </CheckboxesDropdown.Button>
      )
    ).toThrow(
      '`CheckboxesDropdown.Button` must be used within `CheckboxesDropdown`'
    );

    jest.mocked(console.error).mockRestore();
  });

  describe('selection', () => {
    it('should add a clicked option to the end of the value and keep the list open', async () => {
      const user = setupUser();
      const onChange = jest.fn();
      const onOpenChange = jest.fn();

      render(
        <Dropdown
          isDefaultOpen
          defaultValue={[CITIES[2]]}
          onChange={onChange}
          onOpenChange={onOpenChange}
        />
      );

      await user.click(screen.getByText('New York'));

      expect(onChange).toHaveBeenLastCalledWith([CITIES[2], CITIES[0]]);
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(getOption('New York')).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    it('should remove a selected option on a second click', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown isDefaultOpen onChange={onChange} />);

      await user.click(getOption('Chicago'));
      await user.click(getOption('Chicago'));

      expect(onChange).toHaveBeenLastCalledWith([]);
      expect(getOption('Chicago')).toHaveAttribute('aria-selected', 'false');
    });

    it('should pass the objects of the options to onChange on a click and on Enter', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown isDefaultOpen onChange={onChange} />);

      await user.click(getOption('Los Angeles'));
      await user.keyboard('{ArrowDown}{Enter}');

      expect(onChange.mock.calls[0][0][0]).toBe(CITIES[1]);
      expect(onChange.mock.calls[1][0][1]).toBe(CITIES[2]);
    });

    it('should select every option on the select all row when none is selected', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown isDefaultOpen onChange={onChange} />);

      expect(getOption('Select all')).toHaveAttribute('aria-checked', 'false');

      await user.click(screen.getByText('Select all'));

      expect(onChange).toHaveBeenLastCalledWith(CITIES);
      expect(getOption('Select none')).toHaveAttribute('aria-checked', 'true');
    });

    it.each([
      ['some', [CITIES[0]], 'mixed'],
      ['all', CITIES, 'true'],
    ])(
      'should clear the value on the select all row when %s is selected',
      async (_, defaultValue, ariaChecked) => {
        const user = setupUser();
        const onChange = jest.fn();

        render(
          <Dropdown
            isDefaultOpen
            defaultValue={defaultValue}
            onChange={onChange}
          />
        );

        expect(getOption('Select none')).toHaveAttribute(
          'aria-checked',
          ariaChecked
        );

        await user.click(screen.getByText('Select none'));

        expect(onChange).toHaveBeenLastCalledWith([]);
      }
    );

    it('should clear a selected value that is not among the options', async () => {
      const user = setupUser();
      const onChange = jest.fn();
      const unloaded = { value: 'sf', option: 'San Francisco' };

      render(<Dropdown defaultValue={[unloaded]} onChange={onChange} />);

      expect(getButton()).toHaveTextContent('San Francisco');

      await user.click(getControlCheckbox());

      expect(onChange).toHaveBeenLastCalledWith([]);
      expect(getButton()).toHaveTextContent('None selected');
    });

    it('should not change the value of a controlled dropdown without onChange', async () => {
      const user = setupUser();

      render(<Dropdown isDefaultOpen value={[]} />);

      await user.click(screen.getByText('Chicago'));

      expect(getOption('Chicago')).toHaveAttribute('aria-selected', 'false');
      expect(getButton()).toHaveTextContent('None selected');
    });

    it('should show the selection of a controlled dropdown', async () => {
      const user = setupUser();

      render(<ControlledDropdown isDefaultOpen />);

      await user.click(screen.getByText('Chicago'));

      expect(getOption('Chicago')).toHaveAttribute('aria-selected', 'true');
      expect(getButton()).toHaveTextContent('Chicago');
    });

    it('should turn all into some after a new portion of options', () => {
      const { rerender } = render(
        <Dropdown defaultValue={CITIES} options={renderItems(CITIES)} />
      );

      expect(getControlCheckbox()).toBeChecked();
      expect(getControlCheckbox()).toHaveProperty('indeterminate', false);
      expect(getButton()).toHaveTextContent('All');

      rerender(
        <Dropdown
          defaultValue={CITIES}
          options={renderItems([
            ...CITIES,
            { value: 'sf', option: 'San Francisco' },
          ])}
        />
      );

      expect(getControlCheckbox()).toHaveProperty('indeterminate', true);
      expect(getButton()).not.toHaveTextContent('All');
    });
  });

  describe('checkbox of the control', () => {
    it('should select every option and keep the list closed', async () => {
      const user = setupUser();
      const onChange = jest.fn();
      const onOpenChange = jest.fn();

      render(<Dropdown onChange={onChange} onOpenChange={onOpenChange} />);

      await user.click(getControlCheckbox());

      expect(onChange).toHaveBeenLastCalledWith(CITIES);
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(getControlCheckbox()).toBeChecked();
    });

    it('should clear the value when some are selected', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown defaultValue={[CITIES[1]]} onChange={onChange} />);

      expect(getControlCheckbox()).toHaveProperty('indeterminate', true);

      await user.click(getControlCheckbox());

      expect(onChange).toHaveBeenLastCalledWith([]);
      expect(getControlCheckbox()).not.toBeChecked();
    });

    it('should select all on a click of the visible box', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown onChange={onChange} />);

      const box = getControlCheckbox().nextElementSibling as HTMLElement;

      await user.click(box);

      expect(onChange).toHaveBeenLastCalledWith(CITIES);
    });

    it('should select all once on a click of the box inside an outer label', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      const { container } = render(
        <Label theme={LabelTheme} text="Cities">
          <Dropdown onChange={onChange} />
        </Label>
      );

      const box = getControlCheckbox().nextElementSibling as HTMLElement;

      await user.click(box);

      expect(container.querySelector('label label')).toBeNull();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith(CITIES);
    });

    it('should put className on the wrapper of the kit checkbox', () => {
      render(
        <CheckboxesDropdown>
          <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
            <CheckboxesDropdown.CheckboxSelectAll
              theme={CheckboxLightTheme}
              className="custom"
              aria-label="Select all cities"
            />
          </CheckboxesDropdown.Button>
        </CheckboxesDropdown>
      );

      expect(getControlCheckbox().parentElement).toHaveClass('custom');
    });

    it('should be disabled with isDisabled', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      const { rerender } = render(<Dropdown isDisabled onChange={onChange} />);

      expect(getControlCheckbox()).toBeDisabled();

      await user.click(getControlCheckbox());

      expect(onChange).not.toHaveBeenCalled();

      rerender(<Dropdown onChange={onChange} />);
      await user.click(getControlCheckbox());

      expect(onChange).toHaveBeenLastCalledWith(CITIES);
    });

    it('should keep its look but ignore clicks while loading', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      const { rerender } = render(<Dropdown isLoading onChange={onChange} />);

      expect(getControlCheckbox()).toBeEnabled();
      expect(getControlCheckbox()).toHaveAttribute('aria-disabled', 'true');

      await user.click(getControlCheckbox());

      expect(onChange).not.toHaveBeenCalled();
      expect(getControlCheckbox()).not.toBeChecked();

      rerender(<Dropdown onChange={onChange} />);
      await user.click(getControlCheckbox());

      expect(onChange).toHaveBeenLastCalledWith(CITIES);
    });

    it.each([
      ['an empty value', []],
      ['values of options not loaded yet', [CITIES[0]]],
    ])('should do nothing without options and %s', async (_, value) => {
      const user = setupUser();
      const onChange = jest.fn();

      const { rerender } = render(
        <Dropdown options={null} value={value} onChange={onChange} />
      );

      await user.click(getControlCheckbox());

      expect(onChange).not.toHaveBeenCalled();

      rerender(<Dropdown value={value} onChange={onChange} />);
      await user.click(getControlCheckbox());

      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('should come before the button in the Tab order', async () => {
      const user = setupUser();

      render(<Dropdown />);

      await user.tab();

      expect(getControlCheckbox()).toHaveFocus();

      await user.tab();

      expect(getButton()).toHaveFocus();
    });
  });

  describe('button and value', () => {
    it('should show the text for none and for all', async () => {
      const user = setupUser();

      render(<Dropdown />);

      expect(getButton()).toHaveTextContent('None selected');

      await user.click(getControlCheckbox());

      expect(getButton()).toHaveTextContent(/^All$/);
    });

    it('should list the options of an incomplete list selected in full', () => {
      render(
        <Dropdown
          defaultValue={[CITIES[0]]}
          filter={null}
          options={renderItems([CITIES[0]])}
        />
      );

      expect(getButton()).toHaveTextContent(/^New York$/);
      expect(getControlCheckbox()).toHaveProperty('indeterminate', true);
    });

    it('should list the options of a list with onLoadMore selected in full', () => {
      render(<Dropdown defaultValue={CITIES} hasLoadMore />);

      expect(getButton()).toHaveTextContent('New York');
      expect(getButton()).not.toHaveTextContent(/^All$/);
      expect(getControlCheckbox()).toHaveProperty('indeterminate', true);
    });

    it('should show select none in the row of an incomplete list selected in full', () => {
      render(<Dropdown isDefaultOpen defaultValue={CITIES} hasLoadMore />);

      expect(getOption('Select none')).toHaveAttribute('aria-checked', 'mixed');
    });

    it('should show the options of a column up to maxVisibleValues and the rest count', () => {
      render(
        <Dropdown defaultValue={CITIES.slice(0, 2)} maxVisibleValues={1} />
      );

      expect(getButton()).toHaveTextContent('New York');
      expect(getButton()).not.toHaveTextContent('Los Angeles');
      expect(getButton()).toHaveTextContent('+1 more');
    });

    it('should show five options by default', () => {
      const values = createCities(6);

      render(<Dropdown defaultValue={values} />);

      expect(getButton()).toHaveTextContent('City 4');
      expect(getButton()).not.toHaveTextContent('City 5');
      expect(getButton()).toHaveTextContent('+1 more');
    });

    it('should describe the button by the text the consumer links', () => {
      render(
        <>
          <CheckboxesDropdown>
            <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
              <CheckboxesDropdown.Value
                theme={CheckboxesDropdownValueTheme}
                aria-label="Cities"
                aria-describedby="error"
                labels={VALUE_LABELS}
              />
            </CheckboxesDropdown.Button>
          </CheckboxesDropdown>
          <span id="error">Select a city</span>
        </>
      );

      expect(getButton()).toHaveAccessibleDescription('Select a city');
      expect(getButton()).toHaveAttribute('aria-haspopup', 'listbox');
    });

    it('should not open a disabled dropdown', async () => {
      const user = setupUser();
      const onOpenChange = jest.fn();

      render(<Dropdown isDisabled onOpenChange={onOpenChange} />);

      await user.click(getButton());

      expect(getButton()).toBeDisabled();
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('should raise a panel in a container to the layer of the window with the button', () => {
      render(
        <div style={{ position: 'fixed', zIndex: 5000 }}>
          <CheckboxesDropdown isOpen>
            <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
              <CheckboxesDropdown.Value
                theme={CheckboxesDropdownValueTheme}
                aria-label="Cities"
                labels={VALUE_LABELS}
              />
            </CheckboxesDropdown.Button>
            <CheckboxesDropdown.List
              theme={CheckboxesDropdownListTheme}
              container={document.body}
            >
              Panel
            </CheckboxesDropdown.List>
          </CheckboxesDropdown>
        </div>
      );

      expect(screen.getByText('Panel')).toHaveStyle({ zIndex: 5000 });
    });

    it('should show a spinner in place of the arrow while loading', () => {
      const { container, rerender } = render(<Dropdown />);

      expect(container.querySelector('svg')).toBeInTheDocument();

      expect(container.querySelector('.spinner')).not.toBeInTheDocument();

      rerender(<Dropdown isLoading />);

      expect(container.querySelector('svg')).not.toBeInTheDocument();
      expect(container.querySelector('.spinner')).toBeInTheDocument();
    });

    it('should call onOpenChange of a controlled list without opening it', async () => {
      const user = setupUser();
      const onOpenChange = jest.fn();

      render(<Dropdown isOpen={false} onOpenChange={onOpenChange} />);

      await user.click(getButton());

      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('keyboard', () => {
    it('should open the list with the focus in the search field', async () => {
      const user = setupUser();

      render(<Dropdown />);

      getButton().focus();
      await user.keyboard('{ArrowDown}');

      expect(screen.getByRole('combobox')).toHaveFocus();
      expect(screen.getByRole('listbox')).toHaveAttribute(
        'aria-multiselectable',
        'true'
      );
    });

    it.each([
      ['before', 'First', 'Second'],
      ['after', 'Second', 'First'],
    ])(
      'should focus the search field of a list that opens when a dropdown %s it closes',
      (_, initial, next) => {
        render(<TwoDropdowns initial={initial} next={next} />);

        expect(screen.getByRole('combobox')).toHaveFocus();

        fireEvent.click(getOption(`${initial} city`));
        wait(0);

        expect(
          screen.queryByRole('option', { name: `${initial} city` })
        ).toBeNull();
        expect(getOption(`${next} city`)).toBeInTheDocument();
        expect(screen.getByRole('combobox')).toHaveFocus();
      }
    );

    it('should leave the focus on another element when the list closes', () => {
      const renderWithField = (isOpen: boolean) => (
        <>
          <input aria-label="Field" />
          <Dropdown isOpen={isOpen} />
        </>
      );

      const { rerender } = render(renderWithField(true));
      const field = screen.getByRole('textbox', { name: 'Field' });

      act(() => field.focus());
      rerender(renderWithField(false));

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(field).toHaveFocus();
    });

    it('should return the focus to the button inside an iframe', () => {
      render(<iframe title="Frame" />);

      const frame = screen.getByTitle<HTMLIFrameElement>('Frame');
      const doc = frame.contentDocument as Document;
      const container = doc.body.appendChild(doc.createElement('div'));
      const { rerender } = render(<Dropdown isOpen />, { container });

      act(() => frame.focus());
      rerender(<Dropdown isOpen={false} />);

      expect(doc.activeElement).toBe(container.querySelector('button'));
    });

    it('should return the focus to the button without a scroll of the page', async () => {
      const user = setupUser();

      render(<Dropdown />);

      const button = getButton();
      const focus = jest.spyOn(button, 'focus');

      await user.click(button);
      focus.mockClear();
      await user.keyboard('{Escape}');

      expect(button).toHaveFocus();
      expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    });

    it('should toggle the highlighted option on Enter and close on Escape', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown onChange={onChange} />);

      getButton().focus();
      await user.keyboard('{Enter}');
      await user.keyboard('{ArrowDown}{ArrowDown}');

      const input = screen.getByRole('combobox');

      expect(input).toHaveAttribute(
        'aria-activedescendant',
        getOption('New York').id
      );

      await user.keyboard('{Enter}');

      expect(onChange).toHaveBeenLastCalledWith([CITIES[0]]);
      expect(input).toBeInTheDocument();

      await user.keyboard('{Escape}');

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(getButton()).toHaveFocus();
    });

    it('should toggle the option once while Enter is held', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown onChange={onChange} />);

      getButton().focus();
      await user.keyboard('{Enter}');
      await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

      const input = screen.getByRole('combobox');

      fireEvent.keyDown(input, { key: 'Enter', repeat: true });
      fireEvent.keyDown(input, { key: 'Enter', repeat: true });

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith([CITIES[0]]);
    });

    it('should toggle the option once while Space is held in a list without a search field', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown hasSearch={false} onChange={onChange} />);

      getButton().focus();
      await user.keyboard('{Enter}');
      await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

      const listbox = screen.getByRole('listbox');

      fireEvent.keyDown(listbox, { key: ' ', repeat: true });
      fireEvent.keyDown(listbox, { key: 'Enter', repeat: true });

      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('should keep a held Space in the search field', async () => {
      const user = setupUser();

      render(<Dropdown />);

      getButton().focus();
      await user.keyboard('{Enter}');

      const isNotPrevented = fireEvent.keyDown(screen.getByRole('combobox'), {
        key: ' ',
        repeat: true,
      });

      expect(isNotPrevented).toBe(true);
    });

    it('should call onKeyDownCapture of the consumer', async () => {
      const user = setupUser();
      const onKeyDownCapture = jest.fn();

      render(<Dropdown onKeyDownCapture={onKeyDownCapture} />);

      getButton().focus();
      await user.keyboard('{Enter}');
      fireEvent.keyDown(screen.getByRole('combobox'), {
        key: 'Enter',
        repeat: true,
      });

      expect(onKeyDownCapture).toHaveBeenCalledTimes(2);
    });

    it('should pass on a held key that the consumer prevented', async () => {
      const user = setupUser();
      const onKeyDown = jest.fn();

      render(
        <Dropdown hasSearch={false} onKeyDownCapture={handlePreventRepeat} />
      );

      getButton().focus();
      await user.keyboard('{Enter}');
      document.addEventListener('keydown', onKeyDown);
      fireEvent.keyDown(screen.getByRole('listbox'), {
        key: ' ',
        repeat: true,
      });
      document.removeEventListener('keydown', onKeyDown);

      expect(onKeyDown).toHaveBeenCalledTimes(1);
    });

    it('should close a list that was opened before the dropdown got disabled', async () => {
      const user = setupUser();

      const { rerender } = render(<Dropdown isDefaultOpen />);

      expect(screen.getByRole('listbox')).toBeInTheDocument();

      rerender(<Dropdown isDefaultOpen isDisabled />);
      await user.keyboard('{Escape}');

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('should select all on Enter on the first row, which the first arrow highlights', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown onChange={onChange} />);

      getButton().focus();
      await user.keyboard('{Enter}');
      await user.keyboard('{ArrowDown}{Enter}');

      expect(onChange).toHaveBeenLastCalledWith(CITIES);
    });

    it('should open again without a highlighted row', async () => {
      const user = setupUser();

      render(<Dropdown />);

      getButton().focus();
      await user.keyboard('{Enter}');
      await user.keyboard('{ArrowDown}{ArrowDown}{Escape}');
      await user.keyboard('{Enter}');

      expect(screen.getByRole('combobox')).not.toHaveAttribute(
        'aria-activedescendant'
      );
    });

    it('should navigate a list without a search field from the listbox', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown hasSearch={false} onChange={onChange} />);

      getButton().focus();
      await user.keyboard('{Enter}');

      const listbox = screen.getByRole('listbox');

      expect(listbox).toHaveFocus();

      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');

      expect(listbox).toHaveAttribute(
        'aria-activedescendant',
        getOption('Los Angeles').id
      );

      await user.keyboard('{Enter}');

      expect(onChange).toHaveBeenLastCalledWith([CITIES[1]]);
    });

    it('should not pass stickyTitles on to the options of Select', () => {
      const untypedProps: object = { stickyTitles: 'stack' };

      render(
        <CheckboxesDropdown isDefaultOpen>
          <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
            <CheckboxesDropdown.Options {...untypedProps}>
              <Select.Group data-testid="group">
                <Select.GroupTitle theme={SelectGroupTitleTheme}>
                  USA
                </Select.GroupTitle>
                {renderItems()}
              </Select.Group>
            </CheckboxesDropdown.Options>
          </CheckboxesDropdown.List>
        </CheckboxesDropdown>
      );

      expect(screen.getByTestId('group')).not.toHaveClass('group_stack');
    });

    it('should hide the select all row while a query is applied and keep the selection', async () => {
      const user = setupUser();

      render(<Dropdown isDefaultOpen defaultValue={[CITIES[0]]} />);

      await user.type(screen.getByRole('combobox'), 'chi');
      wait(200);

      const listbox = screen.getByRole('listbox');

      expect(within(listbox).getAllByRole('option')).toHaveLength(1);
      expect(
        within(listbox).queryByText('Select none')
      ).not.toBeInTheDocument();

      await user.click(screen.getByText('Chicago'));

      expect(getButton()).toHaveTextContent('New York');
      expect(getButton()).toHaveTextContent('Chicago');
    });

    it('should hide the select all row while a query is applied to options found elsewhere', async () => {
      const user = setupUser();

      render(<Dropdown isDefaultOpen filter={null} />);

      expect(screen.getByText('Select all')).toBeInTheDocument();

      await user.type(screen.getByRole('combobox'), 'chi');
      wait(200);

      expect(screen.queryByText('Select all')).not.toBeInTheDocument();
      expect(screen.getAllByRole('option')).toHaveLength(CITIES.length);
    });
  });

  describe('search', () => {
    it('should filter the options on each key without a pause', async () => {
      const user = setupUser();

      render(<Dropdown isDefaultOpen />);

      await user.type(screen.getByRole('combobox'), 'chi');

      expect(screen.getAllByRole('option')).toHaveLength(1);
      expect(getOption('Chicago')).toBeInTheDocument();
    });

    it('should call onSearch after searchDelay and keep the filter instant', async () => {
      const user = setupUser();
      const onSearch = jest.fn();

      render(
        <Dropdown
          isDefaultOpen
          search={{ onSearch, filter: containsFilter, searchDelay: 300 }}
        />
      );

      await user.type(screen.getByRole('combobox'), 'chi');

      expect(screen.getAllByRole('option')).toHaveLength(1);
      expect(onSearch).not.toHaveBeenCalledWith('chi');

      wait(300);

      expect(onSearch).toHaveBeenLastCalledWith('chi');
    });

    it('should keep the select all row until onSearch gets the query with filter={null}', async () => {
      const user = setupUser();
      const onSearch = jest.fn();

      render(
        <Dropdown
          isDefaultOpen
          search={{ onSearch, filter: null, searchDelay: 300 }}
        />
      );

      await user.type(screen.getByRole('combobox'), 'chi');

      expect(screen.getByText('Select all')).toBeInTheDocument();

      wait(300);

      expect(screen.queryByText('Select all')).not.toBeInTheDocument();
    });

    it('should call onSearch on each key without searchDelay', async () => {
      const user = setupUser();
      const onSearch = jest.fn();

      render(<Dropdown isDefaultOpen search={{ onSearch, filter: null }} />);

      await user.type(screen.getByRole('combobox'), 'ch');

      expect(onSearch).toHaveBeenNthCalledWith(1, 'c');
      expect(onSearch).toHaveBeenNthCalledWith(2, 'ch');
    });
  });

  describe('Loading while the query waits for searchDelay', () => {
    const LOADING = (
      <CheckboxesDropdown.Loading isLoading={false} data-testid="loading" />
    );

    const queryLoading = () => screen.queryByTestId('loading');

    const getArrowSpinner = () =>
      getButton().parentElement?.querySelector('.spinner') ?? null;

    it('should show from the first letter and call onSearch once after the pause', async () => {
      const user = setupUser();
      const onSearch = jest.fn();

      render(
        <Dropdown
          isDefaultOpen
          states={LOADING}
          search={{ onSearch, filter: null, searchDelay: 300 }}
        />
      );

      expect(queryLoading()).not.toBeInTheDocument();

      await user.type(screen.getByRole('combobox'), 'c');

      expect(queryLoading()).toBeInTheDocument();
      expect(onSearch).not.toHaveBeenCalled();

      await user.type(screen.getByRole('combobox'), 'hi');
      wait(300);

      expect(onSearch).toHaveBeenCalledTimes(1);
      expect(onSearch).toHaveBeenCalledWith('chi');
      expect(queryLoading()).not.toBeInTheDocument();
    });

    it('should hide when the waiting query is cleared', async () => {
      const user = setupUser();

      render(
        <Dropdown
          isDefaultOpen
          states={LOADING}
          search={{ onSearch: jest.fn(), filter: null, searchDelay: 300 }}
        />
      );

      await user.type(screen.getByRole('combobox'), 'ch');

      expect(queryLoading()).toBeInTheDocument();

      await user.clear(screen.getByRole('combobox'));

      expect(queryLoading()).not.toBeInTheDocument();
      expect(getOption('Chicago')).toBeInTheDocument();
    });

    it('should not show while the filter function of the kit finds the options', async () => {
      const user = setupUser();

      render(
        <Dropdown
          isDefaultOpen
          states={LOADING}
          search={{
            onSearch: jest.fn(),
            filter: containsFilter,
            searchDelay: 300,
          }}
        />
      );

      await user.type(screen.getByRole('combobox'), 'chi');

      expect(queryLoading()).not.toBeInTheDocument();
      expect(getOption('Chicago')).toBeInTheDocument();
    });

    it('should leave the arrow, the checkbox of the border and the selection during the pause', async () => {
      const user = setupUser();
      const selected = CITIES.slice(0, 1);

      render(
        <ControlledDropdown
          isDefaultOpen
          initialValue={selected}
          states={LOADING}
          search={{ onSearch: jest.fn(), filter: null, searchDelay: 300 }}
        />
      );

      await user.type(screen.getByRole('combobox'), 'ch');

      expect(queryLoading()).toBeInTheDocument();
      expect(getArrowSpinner()).not.toBeInTheDocument();
      expect(getControlCheckbox()).not.toHaveAttribute('aria-disabled');
      expect(getControlCheckbox()).toBePartiallyChecked();
      expect(getButton()).toHaveTextContent('New York');
    });

    it('should show with isLoading of the part without a query', () => {
      render(
        <Dropdown
          isDefaultOpen
          states={
            <CheckboxesDropdown.Loading isLoading data-testid="loading" />
          }
        />
      );

      expect(queryLoading()).toBeInTheDocument();
      expect(getArrowSpinner()).not.toBeInTheDocument();
    });
  });

  describe('own content of an option', () => {
    const renderCustom = (onFieldChange = jest.fn()) => [
      ...renderItems(CITIES.slice(0, 1)),
      <CheckboxesDropdown.Item
        key="time"
        theme={CheckboxesDropdownItemTheme}
        item={{ value: 'time', option: 'Time' }}
      >
        <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
        <span>Custom time</span>
        <input aria-label="Hours" onChange={onFieldChange} />
      </CheckboxesDropdown.Item>,
    ];

    it('should toggle once on a click on the checkbox of the row', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(<Dropdown isDefaultOpen onChange={onChange} />);

      const checkbox = within(getOption('Chicago')).getByRole('checkbox', {
        hidden: true,
      });

      await user.click(checkbox);

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith([CITIES[2]]);
    });

    it('should toggle on a click on its text and not on its field', async () => {
      const user = setupUser();
      const onChange = jest.fn();

      render(
        <Dropdown isDefaultOpen options={renderCustom()} onChange={onChange} />
      );

      await user.click(screen.getByRole('textbox', { name: 'Hours' }));

      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getByRole('textbox', { name: 'Hours' })).toHaveFocus();

      await user.click(screen.getByText('Custom time'));

      expect(onChange).toHaveBeenLastCalledWith([
        { value: 'time', option: 'Time' },
      ]);
    });

    it('should move the focus to the search field when the option with the focused field goes away', async () => {
      const user = setupUser();

      const { rerender } = render(
        <Dropdown isDefaultOpen options={renderCustom()} />
      );

      await user.click(screen.getByRole('textbox', { name: 'Hours' }));
      rerender(<Dropdown isDefaultOpen options={renderItems()} />);
      await act(() => Promise.resolve());

      expect(screen.getByRole('combobox')).toHaveFocus();

      await user.keyboard('{Escape}');

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('should close the list on Escape in its field', async () => {
      const user = setupUser();

      render(<Dropdown isDefaultOpen options={renderCustom()} />);

      await user.click(screen.getByRole('textbox', { name: 'Hours' }));
      await user.keyboard('{Escape}');

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('should move the focus to the listbox without a search field when the option with the focused field goes away', async () => {
      const user = setupUser();

      const { rerender } = render(
        <Dropdown isDefaultOpen hasSearch={false} options={renderCustom()} />
      );

      await user.click(screen.getByRole('textbox', { name: 'Hours' }));
      rerender(
        <Dropdown isDefaultOpen hasSearch={false} options={renderItems()} />
      );
      await act(() => Promise.resolve());

      expect(screen.getByRole('listbox')).toHaveFocus();
    });

    it('should keep the focus in a field that an option focuses on mount in StrictMode', () => {
      render(
        <StrictMode>
          <Dropdown
            isDefaultOpen
            options={[
              <CheckboxesDropdown.Item
                key="time"
                theme={CheckboxesDropdownItemTheme}
                item={{ value: 'time', option: 'Time' }}
              >
                <input aria-label="Minutes" ref={focusOnMount} />
              </CheckboxesDropdown.Item>,
            ]}
          />
        </StrictMode>
      );

      expect(screen.getByRole('textbox', { name: 'Minutes' })).toHaveFocus();
    });

    it('should keep the focus in the field of a new option that takes it on mount', async () => {
      const user = setupUser();

      const { rerender } = render(
        <Dropdown isDefaultOpen options={renderCustom()} />
      );

      await user.click(screen.getByRole('textbox', { name: 'Hours' }));
      rerender(
        <Dropdown
          isDefaultOpen
          options={[
            <CheckboxesDropdown.Item
              key="minutes"
              theme={CheckboxesDropdownItemTheme}
              item={{ value: 'minutes', option: 'Minutes' }}
            >
              <input aria-label="Minutes" ref={focusOnMount} />
            </CheckboxesDropdown.Item>,
          ]}
        />
      );
      await act(() => Promise.resolve());

      expect(screen.getByRole('textbox', { name: 'Minutes' })).toHaveFocus();
    });

    it('should keep the keys of its field', async () => {
      const user = setupUser();
      const onChange = jest.fn();
      const onFieldChange = jest.fn();

      render(
        <Dropdown
          isDefaultOpen
          options={renderCustom(onFieldChange)}
          onChange={onChange}
        />
      );

      const input = screen.getByRole('combobox');
      const activeBefore = input.getAttribute('aria-activedescendant');

      await user.click(screen.getByRole('textbox', { name: 'Hours' }));
      await user.keyboard('12{ArrowDown}{Enter}');

      expect(onFieldChange).toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
      expect(input.getAttribute('aria-activedescendant')).toBe(activeBefore);
      expect(screen.getByRole('textbox', { name: 'Hours' })).toHaveValue('12');
    });

    it('should move Tab from the search field into the field of the option', async () => {
      const user = setupUser();

      render(<Dropdown isDefaultOpen options={renderCustom()} />);

      expect(screen.getByRole('combobox')).toHaveFocus();

      await user.tab();

      expect(screen.getByRole('textbox', { name: 'Hours' })).toHaveFocus();
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });
  });

  itFollowsComponentContract({
    component: CheckboxesDropdown,
    displayName: 'CheckboxesDropdown',
    props: { children: null },
  });

  describe('handlers of the consumer', () => {
    const preventDefault = (event: React.SyntheticEvent) => {
      event.preventDefault();
    };

    const renderValue = (props: {
      onClick?: React.MouseEventHandler<HTMLButtonElement>;
      onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
      onOpenChange?: (isOpen: boolean) => void;
    }) => {
      const { onOpenChange, ...valueProps } = props;

      render(
        <CheckboxesDropdown onOpenChange={onOpenChange}>
          <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
            <CheckboxesDropdown.Value
              theme={CheckboxesDropdownValueTheme}
              {...valueProps}
              aria-label="Cities"
              labels={VALUE_LABELS}
            />
          </CheckboxesDropdown.Button>
          <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
            <CheckboxesDropdown.Options>
              {renderItems()}
            </CheckboxesDropdown.Options>
          </CheckboxesDropdown.List>
        </CheckboxesDropdown>
      );
    };

    it('should not open the list on a click that the consumer prevents', async () => {
      const user = setupUser();
      const onClick = jest.fn(preventDefault);
      const onOpenChange = jest.fn();

      renderValue({ onClick, onOpenChange });

      await user.click(getButton());

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('should not open the list on an arrow down that the consumer prevents', async () => {
      const user = setupUser();
      const onKeyDown = jest.fn(preventDefault);
      const onOpenChange = jest.fn();

      renderValue({ onKeyDown, onOpenChange });

      getButton().focus();
      await user.keyboard('{ArrowDown}');

      expect(onKeyDown).toHaveBeenCalledTimes(1);
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('should not toggle an option on a click that the consumer prevents', async () => {
      const user = setupUser();
      const onChange = jest.fn();
      const onClick = jest.fn(preventDefault);

      render(
        <Dropdown
          isDefaultOpen
          onChange={onChange}
          options={
            <CheckboxesDropdown.Item
              theme={CheckboxesDropdownItemTheme}
              item={CITIES[0]}
              onClick={onClick}
            >
              <CheckboxesDropdown.Option>
                {CITIES[0].option}
              </CheckboxesDropdown.Option>
            </CheckboxesDropdown.Item>
          }
        />
      );

      await user.click(getOption('New York'));

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should not toggle all options on a click on the select all row that the consumer prevents', async () => {
      const user = setupUser();
      const onChange = jest.fn();
      const onClick = jest.fn(preventDefault);

      render(
        <CheckboxesDropdown isDefaultOpen onChange={onChange}>
          <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
            <CheckboxesDropdown.Value
              theme={CheckboxesDropdownValueTheme}
              aria-label="Cities"
              labels={VALUE_LABELS}
            />
          </CheckboxesDropdown.Button>
          <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
            <CheckboxesDropdown.Options>
              <CheckboxesDropdown.SelectAllItem
                theme={CheckboxesDropdownSelectAllItemTheme}
                onClick={onClick}
              >
                <CheckboxesDropdown.SelectAllOption
                  labels={SELECT_ALL_LABELS}
                />
              </CheckboxesDropdown.SelectAllItem>
              {renderItems()}
            </CheckboxesDropdown.Options>
          </CheckboxesDropdown.List>
        </CheckboxesDropdown>
      );

      await user.click(getOption('Select all'));

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('parts', () => {
    const Root = ({ children }: { children: ReactNode }) => (
      <CheckboxesDropdown>{children}</CheckboxesDropdown>
    );

    const OpenRoot = ({ children }: { children: ReactNode }) => (
      <CheckboxesDropdown isDefaultOpen>{children}</CheckboxesDropdown>
    );

    const InList = ({ children }: { children: ReactNode }) => (
      <OpenRoot>
        <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
          {children}
        </CheckboxesDropdown.List>
      </OpenRoot>
    );

    const InOptions = ({ children }: { children: ReactNode }) => (
      <OpenRoot>
        <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
          <CheckboxesDropdown.Options>
            {children}
            {renderItems(CITIES.slice(0, 1))}
          </CheckboxesDropdown.Options>
        </CheckboxesDropdown.List>
      </OpenRoot>
    );

    const InItem = ({ children }: { children: ReactNode }) => (
      <InOptions>
        <CheckboxesDropdown.Item
          theme={CheckboxesDropdownItemTheme}
          item={CITIES[1]}
        >
          {children}
        </CheckboxesDropdown.Item>
      </InOptions>
    );

    const InSearch = ({ children }: { children: ReactNode }) => (
      <InList>
        <CheckboxesDropdown.Search
          theme={CheckboxesDropdownSearchTheme}
          value="New"
        >
          {children}
        </CheckboxesDropdown.Search>
      </InList>
    );

    itFollowsComponentContract({
      component: CheckboxesDropdown.CheckboxSelectAll,
      displayName: 'CheckboxesDropdown.CheckboxSelectAll',
      props: { theme: CheckboxLightTheme },
      wrapper: Root,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Button,
      displayName: 'CheckboxesDropdown.Button',
      props: { theme: CheckboxesDropdownButtonTheme, children: 'Cities' },
      wrapper: Root,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Value,
      displayName: 'CheckboxesDropdown.Value',
      props: { theme: CheckboxesDropdownValueTheme, labels: VALUE_LABELS },
      wrapper: Root,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Arrow,
      displayName: 'CheckboxesDropdown.Arrow',
      props: { theme: CheckboxesDropdownArrowTheme },
      wrapper: Root,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Search,
      displayName: 'CheckboxesDropdown.Search',
      props: {
        theme: CheckboxesDropdownSearchTheme,
        children: (
          <CheckboxesDropdown.SearchInput
            theme={CheckboxesDropdownSearchInputTheme}
            aria-label="Search"
          />
        ),
      },
      wrapper: InList,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.SearchIcon,
      displayName: 'CheckboxesDropdown.SearchIcon',
      props: { theme: CheckboxesDropdownSearchIconTheme },
      wrapper: InSearch,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.SearchInput,
      displayName: 'CheckboxesDropdown.SearchInput',
      props: {
        'theme': CheckboxesDropdownSearchInputTheme,
        'aria-label': 'Search',
      },
      wrapper: InSearch,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.SearchClear,
      displayName: 'CheckboxesDropdown.SearchClear',
      props: { theme: CheckboxesDropdownSearchClearTheme },
      wrapper: InSearch,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Options,
      displayName: 'CheckboxesDropdown.Options',
      props: { children: renderItems() },
      wrapper: InList,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.SelectAllItem,
      displayName: 'CheckboxesDropdown.SelectAllItem',
      props: {
        theme: CheckboxesDropdownSelectAllItemTheme,
        children: 'Select all',
      },
      wrapper: InOptions,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.SelectAllOption,
      displayName: 'CheckboxesDropdown.SelectAllOption',
      props: { labels: SELECT_ALL_LABELS },
      wrapper: Root,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Item,
      displayName: 'CheckboxesDropdown.Item',
      props: {
        theme: CheckboxesDropdownItemTheme,
        item: CITIES[2],
        children: 'Chicago',
      },
      wrapper: InOptions,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Checkbox,
      displayName: 'CheckboxesDropdown.Checkbox',
      props: { theme: CheckboxLightTheme },
      wrapper: InItem,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Icon,
      displayName: 'CheckboxesDropdown.Icon',
      props: { theme: CheckboxesDropdownIconTheme, children: '*' },
      wrapper: InItem,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Option,
      displayName: 'CheckboxesDropdown.Option',
      props: { children: 'Chicago' },
      wrapper: InItem,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Loading,
      displayName: 'CheckboxesDropdown.Loading',
      props: { isLoading: true },
      wrapper: InList,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.Empty,
      displayName: 'CheckboxesDropdown.Empty',
      props: {
        theme: CheckboxesDropdownEmptyTheme,
        children: 'No options found',
      },
      wrapper: InList,
    });

    itFollowsComponentContract({
      component: CheckboxesDropdown.LoadingMore,
      displayName: 'CheckboxesDropdown.LoadingMore',
      props: { theme: CheckboxesDropdownLoadingMoreTheme },
      wrapper: ({ children }: { children: ReactNode }) => (
        <OpenRoot>
          <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
            <CheckboxesDropdown.Options>
              {renderItems()}
              {children}
            </CheckboxesDropdown.Options>
          </CheckboxesDropdown.List>
        </OpenRoot>
      ),
    });

    const PART_CLASS_NAME = 'part';

    /**
     * Styles of the theme classes that an element has itself.
     */
    const getThemeStyles = (element: Element | null) =>
      [...document.head.querySelectorAll('style')]
        .map(({ textContent }) => textContent ?? '')
        .filter((styles) =>
          [...(element?.classList ?? [])].some((name) =>
            styles.startsWith(`.${name} `)
          )
        );

    it.each([
      {
        part: CheckboxesDropdown.Button,
        theme: CheckboxesDropdownButtonTheme,
        props: { children: 'Cities' },
        wrapper: Root,
      },
      {
        part: CheckboxesDropdown.Value,
        theme: CheckboxesDropdownValueTheme,
        props: { labels: VALUE_LABELS },
        wrapper: Root,
      },
      {
        part: CheckboxesDropdown.Arrow,
        theme: CheckboxesDropdownArrowTheme,
        props: {},
        wrapper: Root,
      },
      {
        part: CheckboxesDropdown.List,
        theme: CheckboxesDropdownListTheme,
        props: { children: null },
        wrapper: OpenRoot,
      },
      {
        part: CheckboxesDropdown.Search,
        theme: CheckboxesDropdownSearchTheme,
        props: { children: null },
        wrapper: InList,
      },
      {
        part: CheckboxesDropdown.SearchIcon,
        theme: CheckboxesDropdownSearchIconTheme,
        props: {},
        wrapper: InSearch,
      },
      {
        part: CheckboxesDropdown.SearchInput,
        theme: CheckboxesDropdownSearchInputTheme,
        props: { 'aria-label': 'Search' },
        wrapper: InSearch,
      },
      {
        part: CheckboxesDropdown.SearchClear,
        theme: CheckboxesDropdownSearchClearTheme,
        props: {},
        wrapper: InSearch,
      },
      {
        part: CheckboxesDropdown.SelectAllItem,
        theme: CheckboxesDropdownSelectAllItemTheme,
        props: { children: 'Select all' },
        wrapper: InOptions,
      },
      {
        part: CheckboxesDropdown.Item,
        theme: CheckboxesDropdownItemTheme,
        props: { item: CITIES[2], children: 'Chicago' },
        wrapper: InOptions,
      },
      {
        part: CheckboxesDropdown.Icon,
        theme: CheckboxesDropdownIconTheme,
        props: { children: '*' },
        wrapper: InItem,
      },
      {
        part: CheckboxesDropdown.LoadingMore,
        theme: CheckboxesDropdownLoadingMoreTheme,
        props: {},
        wrapper: InOptions,
      },
      {
        part: CheckboxesDropdown.Empty,
        theme: CheckboxesDropdownEmptyTheme,
        props: { children: 'No options found' },
        wrapper: InList,
      },
    ])(
      'should set the theme of $part.displayName on its element',
      ({ part, theme, props, wrapper }) => {
        const partProps = { ...props, theme, className: PART_CLASS_NAME };

        render(createElement(part as ElementType, partProps), { wrapper });

        expect(
          getThemeStyles(document.querySelector(`.${PART_CLASS_NAME}`))
        ).toEqual([
          expect.stringContaining(
            Object.entries(theme)
              .map(([name, value]) => `${name}: ${value};`)
              .join('\n  ')
          ),
        ]);
      }
    );
  });
});
