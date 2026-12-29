import '@ui-kit/tests/unit/resizeObserver';

import React from 'react';
import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  createRect,
  getField,
  getHighlighted,
  getOptions,
  ITEMS,
  querySpinner,
  renderItems,
  renderSuggest,
  type TreeProps,
} from '@ui-kit/tests/unit/suggestTree';

import {
  Suggest,
  SuggestEmptyTheme,
  SuggestErrorTheme,
  type SuggestItem,
  SuggestLoadingMoreTheme,
} from '..';

import '@testing-library/jest-dom';

const createItems = (count: number, name = 'Item'): SuggestItem[] =>
  Array.from({ length: count }, (_, index) => ({
    value: `${name}-${index}`,
    option: `${name} ${index}`,
  }));

const getViewport = () => {
  const viewport = screen.getByRole('listbox').closest('.viewport');

  if (!viewport) {
    throw new Error('The list has no scrolled part');
  }

  return viewport;
};

afterEach(() => {
  jest.restoreAllMocks();
});

/**
 * jsdom has no layout: the list is 100 px high and has 300 px of options.
 */
const mockLongList = () => {
  jest.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(300);
  jest.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(100);
};

const scrollTo = (top: number) => {
  getViewport().scrollTop = top;
  fireEvent.scroll(getViewport());
};

const renderMore = (props: TreeProps = {}) => {
  const onLoadMore = jest.fn();
  const withList = (next: TreeProps) => ({
    ...next,
    list: { onLoadMore, ...next.list },
  });
  const { update } = renderSuggest(withList(props));

  return {
    onLoadMore,
    update: (next: TreeProps) => update(withList(next)),
  };
};

describe('Suggest.List onLoadMore', () => {
  it('should be called at the end of the scroll, once for a number of options', async () => {
    mockLongList();

    const { onLoadMore, update } = renderMore({
      children: renderItems(createItems(10)),
    });

    await userEvent.click(getField());
    scrollTo(100);
    expect(onLoadMore).not.toHaveBeenCalled();

    scrollTo(199.5);
    scrollTo(200);
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    update({ children: renderItems(createItems(20)) });
    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  it('should be called at once for a list that fits, again after each portion', async () => {
    const { onLoadMore, update } = renderMore();

    expect(onLoadMore).not.toHaveBeenCalled();

    await userEvent.click(getField());
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    update({});
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    update({ children: renderItems([...ITEMS, ...createItems(1)]) });
    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  it.each<[string, TreeProps]>([
    [
      'Suggest.LoadingMore',
      {
        children: [
          ...renderItems(ITEMS),
          <Suggest.LoadingMore key="more" theme={SuggestLoadingMoreTheme} />,
        ],
      },
    ],
    [
      'Suggest.Error',
      {
        children: [
          ...renderItems(ITEMS),
          <Suggest.Error key="error" theme={SuggestErrorTheme}>
            Failed
          </Suggest.Error>,
        ],
      },
    ],
    [
      'no options',
      {
        children: (
          <Suggest.Empty theme={SuggestEmptyTheme}>Nothing found</Suggest.Empty>
        ),
      },
    ],
  ])('should wait for a list without %s', async (_, props) => {
    const { onLoadMore, update } = renderMore(props);

    await userEvent.click(getField());
    expect(onLoadMore).not.toHaveBeenCalled();

    update({});
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('should wait for the answer to a query', async () => {
    const { onLoadMore, update } = renderMore();

    await userEvent.click(getField());
    onLoadMore.mockClear();

    update({
      root: { isLoading: true },
      children: renderItems(createItems(2)),
    });
    expect(getOptions()).toHaveLength(2);
    expect(onLoadMore).not.toHaveBeenCalled();

    update({ children: renderItems(createItems(2)) });
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('should wait for the pause of the search', async () => {
    const onSearch = jest.fn();
    const { onLoadMore } = renderMore({
      search: { filter: null, onSearch, searchDelay: 10000 },
    });

    await userEvent.click(getField());
    onLoadMore.mockClear();

    await userEvent.keyboard('n');
    expect(onLoadMore).not.toHaveBeenCalled();

    await userEvent.keyboard('{Enter}');
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('should start again with a new query and a new opening', async () => {
    const { onLoadMore } = renderMore();

    await userEvent.click(getField());
    await userEvent.keyboard('n');
    expect(onLoadMore).toHaveBeenCalledTimes(2);

    await userEvent.keyboard('{Escape}{ArrowDown}');
    expect(onLoadMore).toHaveBeenCalledTimes(3);
  });

  it('should be called once when the consumer filters the options itself', async () => {
    const { onLoadMore, update } = renderMore({
      search: { value: '', filter: null },
    });

    await userEvent.click(getField());
    onLoadMore.mockClear();
    fireEvent.change(getField(), { target: { value: 'n' } });
    onLoadMore.mockClear();

    update({
      search: { value: 'n', filter: null },
      children: renderItems(ITEMS.slice(0, 1)),
    });

    expect(getOptions()).toHaveLength(1);
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });
});

describe('Suggest.List and a new portion', () => {
  const search = { filter: null, onSearch: jest.fn() };

  it('should highlight the first option of an answer that comes without isLoading', async () => {
    const { update } = renderSuggest({ search });

    await userEvent.click(getField());
    await userEvent.keyboard('{ArrowDown}h');
    expect(getHighlighted()).toBe('Northwind Traders');

    update({ search, children: renderItems([...ITEMS].reverse()) });
    expect(getHighlighted()).toBe('Harbor & Sons');
  });

  it('should keep the highlight for a portion after an answer with the same options', async () => {
    const { update } = renderMore({ search });

    await userEvent.click(getField());
    await userEvent.keyboard('n{ArrowDown}');
    expect(getHighlighted()).toBe('Blue Harbor');

    update({ search, children: renderItems([...ITEMS, ...createItems(3)]) });
    expect(getHighlighted()).toBe('Blue Harbor');
  });

  const ROW = 20;

  /**
   * Gives each option a height of 20 px.
   */
  const mockRows = () => {
    const spy = jest.spyOn(Element.prototype, 'getBoundingClientRect');

    spy.mockImplementation(() => {
      const element = spy.mock.contexts.at(-1) as Element;
      const viewport = element.closest('.viewport');

      if (!viewport || viewport === element) {
        return createRect(0, 100);
      }

      const rows = [...viewport.querySelectorAll('[role="option"]')];

      return createRect(
        Math.max(rows.indexOf(element), 0) * ROW - viewport.scrollTop,
        ROW
      );
    });
  };

  it.each([
    ['after', (next: SuggestItem[]) => [...ITEMS, ...next], 20],
    ['before', (next: SuggestItem[]) => [...next, ...ITEMS], 80],
  ])(
    'should keep the highlight and the scroll with options %s the previous ones',
    async (_, merge, expected) => {
      const { update } = renderSuggest();

      await userEvent.click(getField());
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      expect(getHighlighted()).toBe('Nova Logistics');

      mockRows();
      scrollTo(20);
      update({ children: renderItems(merge(createItems(3))) });

      expect(getHighlighted()).toBe('Nova Logistics');
      expect(getViewport().scrollTop).toBe(expected);
    }
  );
});

describe('Suggest.LoadingMore', () => {
  it('should stand after the options and show a spinner', async () => {
    renderSuggest({
      children: [
        <Suggest.LoadingMore key="more" theme={SuggestLoadingMoreTheme} />,
        ...renderItems(ITEMS),
      ],
    });
    await userEvent.click(getField());

    const spinner = querySpinner();

    expect(spinner).toBeInTheDocument();
    expect(getViewport()).toContainElement(spinner as HTMLElement);
    expect(
      screen.getByRole('listbox').compareDocumentPosition(spinner as Element)
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('should show its own content', async () => {
    renderSuggest({
      children: [
        ...renderItems(ITEMS),
        <Suggest.LoadingMore key="more" theme={SuggestLoadingMoreTheme}>
          Loading
        </Suggest.LoadingMore>,
      ],
    });
    await userEvent.click(getField());

    expect(screen.getByText('Loading')).toBeInTheDocument();
    expect(querySpinner()).not.toBeInTheDocument();
  });

  it('should not show without options', async () => {
    renderSuggest({
      children: (
        <Suggest.LoadingMore theme={SuggestLoadingMoreTheme}>
          Loading
        </Suggest.LoadingMore>
      ),
    });
    await act(async () => getField().focus());

    expect(screen.queryByText('Loading')).not.toBeInTheDocument();
  });
});
