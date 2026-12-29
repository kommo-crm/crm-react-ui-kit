import React, { type ReactNode, useRef, useState } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';

import { noop } from '@ui-kit/utils';

import {
  Select,
  type SelectFilter,
  SelectItemTheme,
  SelectListTheme,
  SelectSearchTheme,
  SelectSearchInputTheme,
  SelectSearchClearTheme,
  SelectEmptyTheme,
  SelectErrorTheme,
} from '..';

import { type SelectItem } from '../Select.types';
import { SelectRootTheme } from '../Select.theme';

const DELAY = 300;

const CURRENCIES: SelectItem[] = [
  { value: 'usd', option: 'US Dollar' },
  { value: 'eur', option: 'Euro' },
  { value: 'aed', option: 'United Arab Emirates Dirham' },
];

const byTitle: SelectFilter = (query) => (item) =>
  String(item.option).toLowerCase().includes(query);

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  act(() => {
    jest.runOnlyPendingTimers();
  });
  jest.useRealTimers();
});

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

interface RemoteSelectProps {
  onSearch?: (query: string) => void;
  onChange?: (item: SelectItem) => void;
  onLoadMore?: () => void;
  filter?: SelectFilter | null;
  searchDelay?: number;
  children?: ReactNode;
  hasLoading?: boolean;
  /**
   * Flag, whether the answer comes with the call of `onSearch`, as from
   * a cache.
   */
  isCached?: boolean;
  isError?: boolean;
}

/**
 * `finish` ends the request that `onSearch` of the rendered Select has
 * started.
 */
const request = { finish: noop };

/**
 * A Select with the options of a server.
 */
const RemoteSelect = (props: RemoteSelectProps) => {
  const {
    onSearch,
    onChange,
    onLoadMore,
    filter = null,
    searchDelay = DELAY,
    children,
    hasLoading = true,
    isCached = false,
    isError = false,
  } = props;

  const [isLoading, setIsLoading] = useState(false);
  const [items, setItems] = useState(CURRENCIES);
  const queryRef = useRef('');

  const showAnswer = () => {
    setIsLoading(false);
    setItems(
      CURRENCIES.filter((item) =>
        String(item.option).toLowerCase().includes(queryRef.current)
      )
    );
  };

  request.finish = showAnswer;

  const handleSearch = (query: string) => {
    queryRef.current = query;
    onSearch?.(query);

    if (isCached) {
      showAnswer();
    } else {
      setIsLoading(true);
    }
  };

  return (
    <Select theme={SelectRootTheme} isDefaultOpen onChange={onChange}>
      <Select.Button theme={SelectButtonLightTheme} aria-label="Currency">
        <Select.Value placeholder="Currency" />
      </Select.Button>
      <Select.List theme={SelectListTheme}>
        <Select.Search
          theme={SelectSearchTheme}
          filter={filter}
          onSearch={handleSearch}
          searchDelay={searchDelay}
        >
          <Select.SearchInput
            theme={SelectSearchInputTheme}
            aria-label="Search currency"
          />
          <Select.SearchClear theme={SelectSearchClearTheme} />
        </Select.Search>
        {hasLoading && (
          <Select.Loading isLoading={isLoading} data-testid="loading">
            {children}
          </Select.Loading>
        )}
        {isError && !isLoading && (
          <Select.Error theme={SelectErrorTheme}>Error</Select.Error>
        )}
        <Select.Options onLoadMore={onLoadMore}>
          {items.map((item) => (
            <Select.Item theme={SelectItemTheme} key={item.value} item={item} />
          ))}
        </Select.Options>
        <Select.Empty theme={SelectEmptyTheme}>No options found</Select.Empty>
      </Select.List>
    </Select>
  );
};

const getInput = () =>
  screen.getByRole('combobox', { name: 'Search currency' });

const getBox = () => screen.getByRole('presentation', { hidden: true });

const queryLoading = () => screen.queryByTestId('loading');

const getOptionTexts = () =>
  screen.queryAllByRole('option').map((option) => option.textContent);

const ALL = CURRENCIES.map((item) => item.option);

const answer = () => {
  act(() => {
    request.finish();
  });
};

/**
 * Collects whether the loading part was in the list box at any moment
 * of an action, a render that no frame shows included.
 */
const recordLoading = async (action: () => Promise<void>) => {
  let wasShown = false;
  const observer = new MutationObserver((records) => {
    wasShown =
      wasShown ||
      records.some((record) =>
        Array.from(record.addedNodes).some(
          (node) =>
            node instanceof HTMLElement && node.dataset.testid === 'loading'
        )
      );
  });

  observer.observe(document.body, { childList: true, subtree: true });
  await action();
  await Promise.resolve();
  observer.disconnect();

  return wasShown;
};

describe('Select.Loading with searchDelay', () => {
  it('should show from the first letter until the answer and send one request', async () => {
    const user = setupUser();
    const onSearch = jest.fn();

    render(<RemoteSelect onSearch={onSearch} />);

    expect(queryLoading()).not.toBeInTheDocument();
    expect(getOptionTexts()).toEqual(ALL);
    expect(getBox()).not.toHaveAttribute('aria-busy');

    await user.type(getInput(), 'e');

    expect(queryLoading()).toBeInTheDocument();
    expect(getOptionTexts()).toEqual([]);
    expect(getBox()).toHaveAttribute('aria-busy', 'true');

    await user.type(getInput(), 'ur');
    wait(DELAY - 1);

    expect(queryLoading()).toBeInTheDocument();
    expect(onSearch).not.toHaveBeenCalled();

    wait(1);

    expect(onSearch.mock.calls).toEqual([['eur']]);
    expect(queryLoading()).toBeInTheDocument();

    answer();

    expect(queryLoading()).not.toBeInTheDocument();
    expect(getOptionTexts()).toEqual(['Euro']);
    expect(getBox()).not.toHaveAttribute('aria-busy');
  });

  it('should keep the same element from the pause to the answer', async () => {
    const user = setupUser();

    render(<RemoteSelect />);
    await user.type(getInput(), 'e');

    const loading = queryLoading();

    wait(DELAY);

    expect(queryLoading()).toBe(loading);
  });

  it('should show the options of an answer that comes with onSearch', async () => {
    const user = setupUser();
    const onChange = jest.fn();

    render(<RemoteSelect isCached onChange={onChange} />);
    await user.type(getInput(), 'e');

    expect(queryLoading()).toBeInTheDocument();

    await user.type(getInput(), 'ur');
    wait(DELAY);

    expect(queryLoading()).not.toBeInTheDocument();
    expect(getOptionTexts()).toEqual(['Euro']);

    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith(CURRENCIES[1]);
  });

  it('should not show when the query is cleared', async () => {
    const user = setupUser();
    const onSearch = jest.fn();

    render(<RemoteSelect isCached onSearch={onSearch} />);
    await user.type(getInput(), 'eur');
    wait(DELAY);

    const wasShown = await recordLoading(() => user.clear(getInput()));

    expect(wasShown).toBe(false);
    expect(onSearch.mock.calls).toEqual([['eur'], ['']]);
    expect(getOptionTexts()).toEqual(ALL);
  });

  it('should hide when a waiting query is cleared', async () => {
    const user = setupUser();

    render(<RemoteSelect isCached />);
    await user.type(getInput(), 'eur');

    expect(queryLoading()).toBeInTheDocument();

    await user.clear(getInput());

    expect(queryLoading()).not.toBeInTheDocument();
    expect(getOptionTexts()).toEqual(ALL);
  });

  it('should hide without a request when the query returns to the sent one during the pause', async () => {
    const user = setupUser();
    const onSearch = jest.fn();

    render(<RemoteSelect isCached onSearch={onSearch} />);
    await user.type(getInput(), 'eur');
    wait(DELAY);
    await user.type(getInput(), 'o');

    expect(queryLoading()).toBeInTheDocument();

    await user.keyboard('{Backspace}');

    expect(queryLoading()).not.toBeInTheDocument();
    expect(getOptionTexts()).toEqual(['Euro']);

    wait(DELAY);

    expect(onSearch.mock.calls).toEqual([['eur']]);
  });

  it('should not show for a space that the trimmed query does not have', async () => {
    const user = setupUser();

    render(<RemoteSelect isCached />);

    expect(await recordLoading(() => user.type(getInput(), ' '))).toBe(false);

    await user.type(getInput(), 'eur');
    wait(DELAY);

    expect(queryLoading()).not.toBeInTheDocument();
    expect(await recordLoading(() => user.type(getInput(), ' '))).toBe(false);
  });

  it('should send the waiting query on Enter without selecting an option of the previous answer', async () => {
    const user = setupUser();
    const onSearch = jest.fn();
    const onChange = jest.fn();

    render(<RemoteSelect onSearch={onSearch} onChange={onChange} />);
    await user.type(getInput(), 'eur{Enter}');

    expect(onSearch.mock.calls).toEqual([['eur']]);
    expect(onChange).not.toHaveBeenCalled();
    expect(queryLoading()).toBeInTheDocument();

    wait(DELAY);

    expect(onSearch).toHaveBeenCalledTimes(1);

    answer();
    await user.type(getInput(), '{Enter}');

    expect(onChange).toHaveBeenCalledWith(CURRENCIES[1]);
  });

  it('should take the place of the error of the previous request on a new letter', async () => {
    const user = setupUser();

    render(<RemoteSelect isError />);

    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.type(getInput(), 'e');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(queryLoading()).toBeInTheDocument();
  });

  it('should take the place of Select.Empty of the previous answer on a new letter', async () => {
    const user = setupUser();

    render(<RemoteSelect isCached />);
    await user.type(getInput(), 'x');
    wait(DELAY);

    expect(screen.getByRole('status')).toHaveTextContent('No options found');

    await user.type(getInput(), 'y');

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(queryLoading()).toBeInTheDocument();
  });

  it('should not show while the kit filters the options itself', async () => {
    const user = setupUser();
    const onSearch = jest.fn();

    render(<RemoteSelect isCached filter={byTitle} onSearch={onSearch} />);

    const wasShown = await recordLoading(() => user.type(getInput(), 'eur'));

    expect(wasShown).toBe(false);
    expect(getOptionTexts()).toEqual(['Euro']);
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('should not show without searchDelay when the answer comes with onSearch', async () => {
    const user = setupUser();

    render(<RemoteSelect isCached searchDelay={0} />);

    const wasShown = await recordLoading(() => user.type(getInput(), 'eur'));

    expect(wasShown).toBe(false);
    expect(getOptionTexts()).toEqual(['Euro']);
  });

  it('should not show without onSearch: the query waits for nothing', async () => {
    const user = setupUser();

    render(
      <Select theme={SelectRootTheme} isDefaultOpen>
        <Select.List theme={SelectListTheme}>
          <Select.Search
            theme={SelectSearchTheme}
            filter={null}
            searchDelay={DELAY}
          >
            <Select.SearchInput
              theme={SelectSearchInputTheme}
              aria-label="Search currency"
            />
          </Select.Search>
          <Select.Loading isLoading={false} data-testid="loading" />
        </Select.List>
      </Select>
    );

    const wasShown = await recordLoading(() => user.type(getInput(), 'eur'));

    expect(wasShown).toBe(false);
  });

  it('should show its children during the pause', async () => {
    const user = setupUser();

    render(<RemoteSelect>Searching</RemoteSelect>);
    await user.type(getInput(), 'e');

    expect(queryLoading()).toHaveTextContent('Searching');
    expect(queryLoading()?.querySelector('.spinner')).not.toBeInTheDocument();
  });

  it('should keep the focus in the field from the first letter to the answer', async () => {
    const user = setupUser();

    render(<RemoteSelect />);
    await user.type(getInput(), 'e');

    expect(getInput()).toHaveFocus();

    wait(DELAY);

    expect(getInput()).toHaveFocus();

    answer();

    expect(getInput()).toHaveFocus();
  });

  it('should not load the next page of the previous answer during the pause', async () => {
    const user = setupUser();
    const onLoadMore = jest.fn();

    render(<RemoteSelect onLoadMore={onLoadMore} />);

    expect(onLoadMore).toHaveBeenCalledTimes(1);

    await user.type(getInput(), 'eur');
    wait(DELAY);

    expect(onLoadMore).toHaveBeenCalledTimes(1);

    answer();

    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  it('should leave the previous options during the pause without the part', async () => {
    const user = setupUser();

    render(<RemoteSelect hasLoading={false} />);
    await user.type(getInput(), 'eur');

    expect(getOptionTexts()).toEqual(ALL);
    expect(getBox()).not.toHaveAttribute('aria-busy');
  });
});
