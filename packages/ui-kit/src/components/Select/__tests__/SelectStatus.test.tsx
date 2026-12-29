import React, { type ReactNode, useLayoutEffect, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { noop } from '@ui-kit/utils';

import {
  Select,
  SelectItemTheme,
  SelectEmptyValueItemTheme,
  SelectGroupTitleTheme,
  SelectListTheme,
  SelectSearchTheme,
  SelectSearchInputTheme,
  SelectEmptyTheme,
  SelectErrorTheme,
  SelectLoadingMoreTheme,
} from '..';

import { type SelectItem } from '../Select.types';
import { SelectRootTheme } from '../Select.theme';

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
    <Select.SearchInput
      theme={SelectSearchInputTheme}
      aria-label="Search currency"
    />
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
      <Select.List theme={SelectListTheme}>
        {search}
        {loading}
        {error}
        <Select.Options onLoadMore={onLoadMore}>{options}</Select.Options>
        {empty}
      </Select.List>
    </Select>
  );
};

const InList = (props: { children: ReactNode }) => {
  return (
    <Select theme={SelectRootTheme} isDefaultOpen>
      <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
        <Select.Value placeholder="Currency" />
      </Select.Button>
      <Select.List theme={SelectListTheme}>
        <Select.Options>{renderItems()}</Select.Options>
        {props.children}
      </Select.List>
    </Select>
  );
};

const InViewport = (props: { children: ReactNode }) => {
  return (
    <Select theme={SelectRootTheme} isDefaultOpen>
      <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
        <Select.Value placeholder="Currency" />
      </Select.Button>
      <Select.List theme={SelectListTheme}>
        <Select.Options>
          {renderItems()}
          {props.children}
        </Select.Options>
      </Select.List>
    </Select>
  );
};

const ERROR = (
  <Select.Error theme={SelectErrorTheme}>
    <span>Couldn&apos;t load data.</span>
    <a href="#retry">Try again</a>
  </Select.Error>
);

const EMPTY = (
  <Select.Empty theme={SelectEmptyTheme}>No options found</Select.Empty>
);

const queryOptions = () => screen.queryByRole('list');

const getSpinner = (element: HTMLElement) => {
  return element.querySelector('.spinner');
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

describe('Select state parts', () => {
  itFollowsComponentContract({
    component: Select.Loading,
    displayName: 'Select.Loading',
    props: { isLoading: true },
    wrapper: InList,
  });

  itFollowsComponentContract({
    component: Select.Error,
    displayName: 'Select.Error',
    props: { theme: SelectErrorTheme, children: 'Error' },
    wrapper: InList,
  });

  itFollowsComponentContract({
    component: Select.Empty,
    displayName: 'Select.Empty',
    props: { theme: SelectEmptyTheme, children: 'No options found' },
    wrapper: InList,
  });

  itFollowsComponentContract({
    component: Select.Item,
    displayName: 'Select.Item',
    props: { theme: SelectItemTheme, item: CURRENCIES[0] },
    wrapper: InViewport,
  });

  itFollowsComponentContract({
    component: Select.LoadingMore,
    displayName: 'Select.LoadingMore',
    props: { theme: SelectLoadingMoreTheme },
    wrapper: InViewport,
  });

  it.each([
    [
      'Select.Empty',
      InList,
      <Select.Empty
        key="part"
        data-testid="part"
        theme={{
          ...SelectEmptyTheme,
          '--crm-ui-kit-select-empty-height': '1px',
        }}
      >
        No options found
      </Select.Empty>,
      '--crm-ui-kit-select-empty-height: 1px;',
    ],
    [
      'Select.Error',
      InList,
      <Select.Error
        key="part"
        data-testid="part"
        theme={{
          ...SelectErrorTheme,
          '--crm-ui-kit-select-error-height': '1px',
        }}
      >
        Error
      </Select.Error>,
      '--crm-ui-kit-select-error-height: 1px;',
    ],
    [
      'Select.LoadingMore',
      InViewport,
      <Select.LoadingMore
        key="part"
        data-testid="part"
        theme={{
          ...SelectLoadingMoreTheme,
          '--crm-ui-kit-select-loading-more-height': '1px',
        }}
      />,
      '--crm-ui-kit-select-loading-more-height: 1px;',
    ],
    [
      'Select.Item',
      InViewport,
      <Select.Item
        key="part"
        data-testid="part"
        item={CURRENCIES[0]}
        theme={{ ...SelectItemTheme, '--crm-ui-kit-select-item-margin': '1px' }}
      />,
      '--crm-ui-kit-select-item-margin: 1px;',
    ],
    [
      'Select.GroupTitle',
      InViewport,
      <Select.Group key="part">
        <Select.GroupTitle
          data-testid="part"
          theme={{
            ...SelectGroupTitleTheme,
            '--crm-ui-kit-select-group-title-height': '1px',
          }}
        >
          Currencies
        </Select.GroupTitle>
        {renderItems()}
      </Select.Group>,
      '--crm-ui-kit-select-group-title-height: 1px;',
    ],
  ])('should set the theme of %s on its element', (_, wrapper, part, style) => {
    render(part, { wrapper });

    expect(getThemeStyles(screen.getByTestId('part'))).toContain(style);
  });

  it.each([
    ['Select.Loading', <Select.Loading key="part" isLoading />, 'Select.List'],
    ['Select.Error', ERROR, 'Select.List'],
    ['Select.Empty', EMPTY, 'Select.List'],
    [
      'Select.LoadingMore',
      <Select.LoadingMore key="part" theme={SelectLoadingMoreTheme} />,
      'Select.Options',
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
            {parent === 'Select.List' ? (
              part
            ) : (
              <Select.List theme={SelectListTheme}>{part}</Select.List>
            )}
          </Select>
        )
      ).toThrow(`\`${name}\` must be used within \`${parent}\``);

      consoleError.mockRestore();
    }
  );
  it.each([
    ['Select.Loading', <Select.Loading key="part" isLoading />],
    ['Select.Error', ERROR],
    ['Select.Empty', EMPTY],
    [
      'Select.LoadingMore',
      <Select.LoadingMore key="part" theme={SelectLoadingMoreTheme} />,
    ],
    [
      'Select.Search',
      <Select.Search key="part" theme={SelectSearchTheme}>
        <Select.SearchInput
          theme={SelectSearchInputTheme}
          aria-label="Inner search"
        />
      </Select.Search>,
    ],
  ])(
    'should throw for %s of a Select nested without its own Select.List',
    (name, part) => {
      const consoleError = jest
        .spyOn(console, 'error')
        .mockImplementation(noop);

      expect(() =>
        render(
          <Select theme={SelectRootTheme} isDefaultOpen>
            <Select.List theme={SelectListTheme}>
              <>
                <Select theme={SelectRootTheme} isDefaultOpen>
                  {part}
                </Select>
              </>
            </Select.List>
          </Select>
        )
      ).toThrow(`\`${name}\` must be used within \`Select.List\``);

      consoleError.mockRestore();
    }
  );
});

describe('Select.Loading', () => {
  it('should take the place of the options with the kit spinner', () => {
    const { rerender } = render(
      <StatusSelect
        loading={<Select.Loading isLoading data-testid="loading" />}
      />
    );

    expect(queryOptions()).not.toBeInTheDocument();
    expect(getSpinner(screen.getByTestId('loading'))).toBeInTheDocument();

    rerender(
      <StatusSelect
        loading={<Select.Loading isLoading={false} data-testid="loading" />}
      />
    );

    expect(queryOptions()).toBeInTheDocument();
    expect(screen.queryByTestId('loading')).not.toBeInTheDocument();
  });

  it('should leave the options when it unmounts while shown', () => {
    const { rerender } = render(
      <StatusSelect loading={<Select.Loading isLoading />} />
    );

    rerender(<StatusSelect />);

    expect(queryOptions()).toBeInTheDocument();
  });

  it('should render its children in place of the spinner', () => {
    render(
      <StatusSelect
        loading={
          <Select.Loading isLoading data-testid="loading">
            Loading
          </Select.Loading>
        }
      />
    );

    const loading = screen.getByTestId('loading');

    expect(loading).toHaveTextContent('Loading');
    expect(getSpinner(loading)).not.toBeInTheDocument();
  });

  it('should mark the list box busy while it is shown', () => {
    const { rerender } = render(
      <StatusSelect loading={<Select.Loading isLoading />} />
    );

    const box = screen.getByRole('presentation', {
      hidden: true,
    });

    expect(box).toHaveAttribute('aria-busy', 'true');

    rerender(<StatusSelect loading={<Select.Loading isLoading={false} />} />);

    expect(box).not.toHaveAttribute('aria-busy');
  });

  it('should hide the error row: a new request is in progress', () => {
    render(
      <StatusSelect loading={<Select.Loading isLoading />} error={ERROR} />
    );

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
            <Select.SearchInput
              theme={SelectSearchInputTheme}
              aria-label="Search currency"
            />
          </Select.Search>
        }
        loading={<Select.Loading isLoading />}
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
            <Select.SearchInput
              theme={SelectSearchInputTheme}
              aria-label="Search currency"
            />
          </Select.Search>
        }
        loading={<Select.Loading isLoading={isLoading} />}
        options={renderItems(items)}
        value={CURRENCIES[2]}
        onChange={onChange}
      />
    );

    const { rerender } = render(renderServerSelect(false, CURRENCIES));

    rerender(renderServerSelect(true, CURRENCIES));
    await user.type(screen.getByRole('combobox'), 'e');
    rerender(renderServerSelect(false, found));
    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith(found[0]);
  });

  it('should give the focus to the options that show after loading', () => {
    const { rerender } = render(
      <StatusSelect loading={<Select.Loading isLoading />} />
    );

    rerender(<StatusSelect loading={<Select.Loading isLoading={false} />} />);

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
          <Select.Error key="second" theme={SelectErrorTheme}>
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
    expect(region).not.toHaveClass('empty');
  });

  it('should show its row in the same region when no option is found', async () => {
    const user = setupUser();

    render(<StatusSelect search={renderField()} empty={EMPTY} />);

    const region = screen.getByRole('status');

    await user.type(screen.getByRole('combobox'), 'zzz');

    expect(screen.getByRole('status')).toBe(region);
    expect(region).toHaveTextContent('No options found');
    expect(region).toHaveClass('empty');
  });

  it('should not show its row before the options report their number', () => {
    const rows: string[] = [];

    const Probe = () => {
      useLayoutEffect(() => {
        rows.push(...screen.getByRole('status').classList);
      }, []);

      return null;
    };

    render(
      <StatusSelect
        empty={
          <>
            {EMPTY}
            <Probe />
          </>
        }
      />
    );

    expect(rows).not.toContain('empty');
  });

  it('should show its row for a list without options', () => {
    render(<StatusSelect options={[]} empty={EMPTY} />);

    expect(screen.getByRole('status')).toHaveTextContent('No options found');
  });

  it.each([
    ['Select.Loading', { loading: <Select.Loading key="loading" isLoading /> }],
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
            theme={SelectLoadingMoreTheme}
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
            theme={SelectLoadingMoreTheme}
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

describe('Select.Options onLoadMore', () => {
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
      get: () => sizes.scrollHeight,
    });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get: () => sizes.clientHeight,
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

  it('should not be called while Select.Loading is shown', () => {
    const onLoadMore = jest.fn();

    const { rerender } = render(
      <StatusSelect
        loading={<Select.Loading isLoading />}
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
      <Select.LoadingMore key="more" theme={SelectLoadingMoreTheme} />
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
        loading={<Select.Loading isLoading />}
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
        <Select.SearchInput
          theme={SelectSearchInputTheme}
          aria-label="Search"
        />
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

    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['', []],
    [
      ' after a hidden Select.EmptyValueItem',
      [
        <Select.EmptyValueItem
          key="none"
          theme={SelectEmptyValueItemTheme}
          item={{ value: 'none', option: 'No item' }}
        />,
      ],
    ],
  ])(
    'should wait for onSearch to call it for the options of a server%s',
    async (_, emptyValue) => {
      const onLoadMore = jest.fn();
      const answer = { finish: noop };

      const RemoteSelect = () => {
        const [isLoading, setIsLoading] = useState(false);

        answer.finish = () => setIsLoading(false);

        return (
          <StatusSelect
            search={
              <Select.Search
                theme={SelectSearchTheme}
                filter={null}
                searchDelay={300}
                onSearch={() => setIsLoading(true)}
              >
                <Select.SearchInput
                  theme={SelectSearchInputTheme}
                  aria-label="Search"
                />
              </Select.Search>
            }
            loading={<Select.Loading isLoading={isLoading} />}
            options={[...emptyValue, ...renderItems(ITEMS)]}
            onLoadMore={onLoadMore}
          />
        );
      };

      const user = setupUser();

      render(<RemoteSelect />);

      expect(onLoadMore).toHaveBeenCalledTimes(1);

      await user.type(screen.getByRole('combobox', { name: 'Search' }), 'u');

      expect(onLoadMore).toHaveBeenCalledTimes(1);

      act(() => {
        jest.advanceTimersByTime(300);
      });

      expect(onLoadMore).toHaveBeenCalledTimes(1);

      act(() => {
        answer.finish();
      });

      expect(onLoadMore).toHaveBeenCalledTimes(2);
    }
  );
});
