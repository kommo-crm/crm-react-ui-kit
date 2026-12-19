import React, { type ReactNode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { noop } from '@ui-kit/utils';

import {
  Select,
  SelectItemTheme,
  SelectListTheme,
  SelectStatusTheme,
  SelectSearchTheme,
} from '..';

import { type SelectItem } from '../Select.types';
import { SelectRootTheme } from '../Select.theme';

/**
 * jsdom has no ResizeObserver, Radix ScrollArea inside the list needs one.
 */
class ResizeObserverMock {
  observe = noop;

  unobserve = noop;

  disconnect = noop;
}

beforeAll(() => {
  Object.defineProperty(window, 'ResizeObserver', {
    configurable: true,
    value: ResizeObserverMock,
  });
});

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  act(() => {
    jest.runOnlyPendingTimers();
  });
  jest.useRealTimers();
});

const CURRENCIES: SelectItem[] = [
  { value: 'usd', option: 'US Dollar' },
  { value: 'eur', option: 'Euro' },
  { value: 'aed', option: 'United Arab Emirates Dirham' },
];

const setupUser = () => {
  return userEvent.setup({
    advanceTimers: jest.advanceTimersByTime,
    delay: null,
  });
};

const renderItems = (items = CURRENCIES) => {
  return items.map((item) => (
    <Select.Item theme={SelectItemTheme} key={item.value} item={item} />
  ));
};

const renderField = () => (
  <Select.Search theme={SelectSearchTheme}>
    <Select.SearchInput aria-label="Search currency" />
  </Select.Search>
);

interface StatusSelectProps {
  search?: ReactNode;
  loading?: ReactNode;
  error?: ReactNode;
  options?: ReactNode;
  empty?: ReactNode;
  value?: SelectItem;
  onChange?: (item: SelectItem) => void;
  onLoadMore?: () => void;
}

const StatusSelect = (props: StatusSelectProps) => {
  const {
    search,
    loading,
    error,
    options = renderItems(),
    empty,
    value,
    onChange,
    onLoadMore,
  } = props;

  return (
    <Select
      theme={SelectRootTheme}
      isDefaultOpen
      onChange={onChange}
      {...(value ? { value } : {})}
    >
      <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
        <Select.Value placeholder="Currency" />
      </Select.Button>
      <Select.Content theme={SelectListTheme} data-testid="box">
        {search}
        {loading}
        {error}
        <Select.Viewport onLoadMore={onLoadMore}>{options}</Select.Viewport>
        {empty}
      </Select.Content>
    </Select>
  );
};

const InContent = (props: { children: ReactNode }) => {
  return (
    <Select theme={SelectRootTheme} isDefaultOpen>
      <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
        <Select.Value placeholder="Currency" />
      </Select.Button>
      <Select.Content theme={SelectListTheme}>
        <Select.Viewport>{renderItems()}</Select.Viewport>
        {props.children}
      </Select.Content>
    </Select>
  );
};

const InViewport = (props: { children: ReactNode }) => {
  return (
    <Select theme={SelectRootTheme} isDefaultOpen>
      <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
        <Select.Value placeholder="Currency" />
      </Select.Button>
      <Select.Content theme={SelectListTheme}>
        <Select.Viewport>
          {renderItems()}
          {props.children}
        </Select.Viewport>
      </Select.Content>
    </Select>
  );
};

const ERROR = (
  <Select.Error theme={SelectStatusTheme}>
    <span>Couldn&apos;t load data.</span>
    <a href="#retry">Try again</a>
  </Select.Error>
);

const EMPTY = (
  <Select.Empty theme={SelectStatusTheme}>No options found</Select.Empty>
);

const queryOptions = () => screen.queryByRole('list');

const getSpinner = (element: HTMLElement) => {
  return element.querySelector('.spinner');
};

describe('Select state parts', () => {
  itFollowsComponentContract({
    component: Select.Loading,
    displayName: 'Select.Loading',
    props: {},
    wrapper: InContent,
  });

  itFollowsComponentContract({
    component: Select.Error,
    displayName: 'Select.Error',
    props: { theme: SelectStatusTheme, children: 'Error' },
    wrapper: InContent,
  });

  itFollowsComponentContract({
    component: Select.Empty,
    displayName: 'Select.Empty',
    props: { theme: SelectStatusTheme, children: 'No options found' },
    wrapper: InContent,
  });

  itFollowsComponentContract({
    component: Select.LoadingMore,
    displayName: 'Select.LoadingMore',
    props: { theme: SelectStatusTheme },
    wrapper: InViewport,
  });

  it.each([
    ['Select.Loading', <Select.Loading key="part" />, 'Select.Content'],
    ['Select.Error', ERROR, 'Select.Content'],
    ['Select.Empty', EMPTY, 'Select.Content'],
    [
      'Select.LoadingMore',
      <Select.LoadingMore key="part" theme={SelectStatusTheme} />,
      'Select.Viewport',
    ],
  ])(
    'should throw a context error for %s outside its part',
    (name, part, parent) => {
      const consoleError = jest
        .spyOn(console, 'error')
        .mockImplementation(noop);

      expect(() =>
        render(
          <Select theme={SelectRootTheme} isDefaultOpen>
            {parent === 'Select.Content' ? (
              part
            ) : (
              <Select.Content theme={SelectListTheme}>{part}</Select.Content>
            )}
          </Select>
        )
      ).toThrow(`\`${name}\` must be used within \`${parent}\``);

      consoleError.mockRestore();
    }
  );
  it.each([
    ['Select.Loading', <Select.Loading key="part" />],
    ['Select.Error', ERROR],
    ['Select.Empty', EMPTY],
    [
      'Select.LoadingMore',
      <Select.LoadingMore key="part" theme={SelectStatusTheme} />,
    ],
    [
      'Select.Search',
      <Select.Search key="part" theme={SelectSearchTheme}>
        <Select.SearchInput aria-label="Inner search" />
      </Select.Search>,
    ],
  ])(
    'should throw for %s of a Select in the footer without its own Select.Content',
    (name, part) => {
      const consoleError = jest
        .spyOn(console, 'error')
        .mockImplementation(noop);

      expect(() =>
        render(
          <Select theme={SelectRootTheme} isDefaultOpen>
            <Select.Content theme={SelectListTheme}>
              <Select.Footer>
                <Select theme={SelectRootTheme} isDefaultOpen>
                  {part}
                </Select>
              </Select.Footer>
            </Select.Content>
          </Select>
        )
      ).toThrow(`\`${name}\` must be used within \`Select.Content\``);

      consoleError.mockRestore();
    }
  );
});

describe('Select.Loading', () => {
  it('should take the place of the options with the kit spinner', () => {
    const { rerender } = render(
      <StatusSelect loading={<Select.Loading data-testid="loading" />} />
    );

    expect(queryOptions()).not.toBeInTheDocument();
    expect(getSpinner(screen.getByTestId('loading'))).toBeInTheDocument();

    rerender(<StatusSelect />);

    expect(queryOptions()).toBeInTheDocument();
  });

  it('should render its children in place of the spinner', () => {
    render(
      <StatusSelect
        loading={<Select.Loading data-testid="loading">Loading</Select.Loading>}
      />
    );

    const loading = screen.getByTestId('loading');

    expect(loading).toHaveTextContent('Loading');
    expect(getSpinner(loading)).not.toBeInTheDocument();
  });

  it('should mark the list box busy while it is mounted', () => {
    const { rerender } = render(<StatusSelect loading={<Select.Loading />} />);

    expect(screen.getByTestId('box')).toHaveAttribute('aria-busy', 'true');

    rerender(<StatusSelect />);

    expect(screen.getByTestId('box')).not.toHaveAttribute('aria-busy');
  });

  it('should hide the error row: a new request is in progress', () => {
    render(<StatusSelect loading={<Select.Loading />} error={ERROR} />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('should only apply a pending query on the arrows and Enter', async () => {
    const user = setupUser();
    const onChange = jest.fn();
    const onSearch = jest.fn();

    render(
      <StatusSelect
        search={
          <Select.Search
            theme={SelectSearchTheme}
            filter={null}
            onSearch={onSearch}
          >
            <Select.SearchInput aria-label="Search currency" />
          </Select.Search>
        }
        loading={<Select.Loading />}
        value={CURRENCIES[1]}
        onChange={onChange}
      />
    );

    await user.type(
      screen.getByRole('combobox', { name: 'Search currency' }),
      'eu{ArrowDown}{Enter}{Enter}'
    );

    expect(onSearch).toHaveBeenCalledWith('eu');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-controls');
    expect(screen.getByRole('combobox')).not.toHaveAttribute(
      'aria-activedescendant'
    );
  });

  it('should highlight the first found option of a query applied under it', async () => {
    const user = setupUser();
    const onChange = jest.fn();
    const found = CURRENCIES.slice(1);
    const renderServerSelect = (isLoading: boolean, items: SelectItem[]) => (
      <StatusSelect
        search={
          <Select.Search theme={SelectSearchTheme} filter={null}>
            <Select.SearchInput aria-label="Search currency" />
          </Select.Search>
        }
        loading={isLoading && <Select.Loading />}
        options={renderItems(items)}
        value={CURRENCIES[2]}
        onChange={onChange}
      />
    );

    const { rerender } = render(renderServerSelect(false, CURRENCIES));

    rerender(renderServerSelect(true, CURRENCIES));
    await user.type(screen.getByRole('combobox'), 'e');
    act(() => {
      jest.advanceTimersByTime(150);
    });
    rerender(renderServerSelect(false, found));
    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith(found[0]);
  });

  it('should give the focus to the options that show after loading', () => {
    const { rerender } = render(<StatusSelect loading={<Select.Loading />} />);

    rerender(<StatusSelect />);

    expect(screen.getByRole('list')).toHaveFocus();
  });
});

describe('Select.Error', () => {
  it('should show its row as an alert in place of the options', () => {
    render(<StatusSelect error={ERROR} />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      "Couldn't load data.Try again"
    );
    expect(queryOptions()).not.toBeInTheDocument();
  });

  it('should keep the options hidden while another error row is mounted', () => {
    const { rerender } = render(
      <StatusSelect
        error={[
          ERROR,
          <Select.Error key="second" theme={SelectStatusTheme}>
            Second
          </Select.Error>,
        ]}
      />
    );

    rerender(<StatusSelect error={ERROR} />);

    expect(queryOptions()).not.toBeInTheDocument();

    rerender(<StatusSelect />);

    expect(queryOptions()).toBeInTheDocument();
  });

  it('should lead Tab from the field to its content', async () => {
    const user = setupUser();
    const onChange = jest.fn();

    render(
      <StatusSelect search={renderField()} error={ERROR} onChange={onChange} />
    );

    await user.keyboard('{ArrowDown}{Enter}');

    expect(onChange).not.toHaveBeenCalled();

    await user.tab();

    expect(screen.getByRole('link', { name: 'Try again' })).toHaveFocus();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});

describe('Select.Empty', () => {
  it('should stay an empty status region while options are shown', () => {
    render(<StatusSelect empty={EMPTY} />);

    const region = screen.getByRole('status');

    expect(region).toBeEmptyDOMElement();
    expect(region).not.toHaveClass('row');
  });

  it('should show its row in the same region when no option is found', async () => {
    const user = setupUser();

    render(<StatusSelect search={renderField()} empty={EMPTY} />);

    const region = screen.getByRole('status');

    await user.type(screen.getByRole('combobox'), 'zzz');
    act(() => {
      jest.advanceTimersByTime(150);
    });

    expect(screen.getByRole('status')).toBe(region);
    expect(region).toHaveTextContent('No options found');
    expect(region).toHaveClass('row');
  });

  it('should show its row for a list without options', () => {
    render(<StatusSelect options={[]} empty={EMPTY} />);

    expect(screen.getByRole('status')).toHaveTextContent('No options found');
  });

  it.each([
    ['Select.Loading', { loading: <Select.Loading key="loading" /> }],
    ['Select.Error', { error: ERROR }],
  ])('should stay empty while %s is mounted', (_, parts) => {
    render(<StatusSelect options={[]} empty={EMPTY} {...parts} />);

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});

describe('Select.LoadingMore', () => {
  it('should render a row with the kit spinner after the options', () => {
    render(
      <StatusSelect
        options={[
          ...renderItems(),
          <Select.LoadingMore
            key="more"
            theme={SelectStatusTheme}
            data-testid="more"
          />,
        ]}
      />
    );

    const row = screen.getByTestId('more');

    expect(screen.getByRole('list').nextSibling).toBe(row);
    expect(getSpinner(row)).toBeInTheDocument();
  });

  it('should render its children in place of the spinner', () => {
    render(
      <StatusSelect
        options={[
          ...renderItems(),
          <Select.LoadingMore
            key="more"
            theme={SelectStatusTheme}
            data-testid="more"
          >
            Loading more
          </Select.LoadingMore>,
        ]}
      />
    );

    expect(getSpinner(screen.getByTestId('more'))).not.toBeInTheDocument();
    expect(screen.getByTestId('more')).toHaveTextContent('Loading more');
  });
});

describe('Select.Viewport onLoadMore', () => {
  const ITEMS = Array.from({ length: 6 }, (_, index) => ({
    value: `item${index}`,
    option: `Item ${index}`,
  }));

  const sizes = { scrollHeight: 0, clientHeight: 0 };

  const getViewport = () => {
    return screen
      .getByRole('list')
      .closest('[data-radix-scroll-area-viewport]') as HTMLElement;
  };

  const scrollTo = (scrollTop: number) => {
    const viewport = getViewport();

    viewport.scrollTop = scrollTop;
    fireEvent.scroll(viewport);
  };

  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get() {
        return sizes.scrollHeight;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get() {
        return sizes.clientHeight;
      },
    });
  });

  afterAll(() => {
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollHeight');
    Reflect.deleteProperty(HTMLElement.prototype, 'clientHeight');
  });

  beforeEach(() => {
    sizes.scrollHeight = 0;
    sizes.clientHeight = 0;
  });

  it('should be called on scrolling to the end of the options', () => {
    const onLoadMore = jest.fn();

    sizes.scrollHeight = 500;
    sizes.clientHeight = 200;

    render(
      <StatusSelect options={renderItems(ITEMS)} onLoadMore={onLoadMore} />
    );

    scrollTo(200);

    expect(onLoadMore).not.toHaveBeenCalled();

    scrollTo(299.5);

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('should be called once for each number of options', () => {
    const onLoadMore = jest.fn();

    const { rerender } = render(
      <StatusSelect
        options={renderItems(ITEMS.slice(0, 3))}
        onLoadMore={onLoadMore}
      />
    );

    expect(onLoadMore).toHaveBeenCalledTimes(1);

    scrollTo(0);
    rerender(
      <StatusSelect
        options={renderItems(ITEMS.slice(0, 3))}
        onLoadMore={onLoadMore}
      />
    );

    expect(onLoadMore).toHaveBeenCalledTimes(1);

    rerender(
      <StatusSelect options={renderItems(ITEMS)} onLoadMore={onLoadMore} />
    );

    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  it('should not be called while Select.Loading is mounted', () => {
    const onLoadMore = jest.fn();

    const { rerender } = render(
      <StatusSelect
        loading={<Select.Loading />}
        options={renderItems(ITEMS)}
        onLoadMore={onLoadMore}
      />
    );

    expect(onLoadMore).not.toHaveBeenCalled();

    rerender(
      <StatusSelect options={renderItems(ITEMS)} onLoadMore={onLoadMore} />
    );

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('should not be called while Select.LoadingMore is mounted', () => {
    const onLoadMore = jest.fn();
    const loadingMore = (
      <Select.LoadingMore key="more" theme={SelectStatusTheme} />
    );

    const { rerender } = render(
      <StatusSelect
        options={[...renderItems(ITEMS.slice(0, 3)), loadingMore]}
        onLoadMore={onLoadMore}
      />
    );

    rerender(
      <StatusSelect
        options={[...renderItems(ITEMS), loadingMore]}
        onLoadMore={onLoadMore}
      />
    );

    expect(onLoadMore).not.toHaveBeenCalled();

    rerender(
      <StatusSelect options={renderItems(ITEMS)} onLoadMore={onLoadMore} />
    );

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('should be called for the options after Select.Loading even with the same number', () => {
    const onLoadMore = jest.fn();

    const { rerender } = render(
      <StatusSelect options={renderItems(ITEMS)} onLoadMore={onLoadMore} />
    );

    rerender(
      <StatusSelect
        loading={<Select.Loading />}
        options={renderItems(ITEMS)}
        onLoadMore={onLoadMore}
      />
    );

    expect(onLoadMore).toHaveBeenCalledTimes(1);

    rerender(
      <StatusSelect options={renderItems(ITEMS)} onLoadMore={onLoadMore} />
    );

    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });
  it('should be called for the options of a new query even with the same number', () => {
    const onLoadMore = jest.fn();
    const renderSearch = (query: string) => (
      <Select.Search theme={SelectSearchTheme} filter={null} value={query}>
        <Select.SearchInput aria-label="Search" />
      </Select.Search>
    );

    const { rerender } = render(
      <StatusSelect
        search={renderSearch('eu')}
        options={renderItems(ITEMS)}
        onLoadMore={onLoadMore}
      />
    );

    expect(onLoadMore).toHaveBeenCalledTimes(1);

    rerender(
      <StatusSelect
        search={renderSearch('us')}
        options={renderItems(ITEMS)}
        onLoadMore={onLoadMore}
      />
    );
    act(() => {
      jest.advanceTimersByTime(150);
    });

    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });
});
