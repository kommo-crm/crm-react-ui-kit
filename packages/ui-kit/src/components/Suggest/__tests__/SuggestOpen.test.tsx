import '@ui-kit/tests/unit/resizeObserver';

import React, { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  BLUE_HARBOR,
  getField,
  getOptions,
  ITEMS,
  NORTHWIND,
  NOVA,
  queryPanel,
  renderItems,
  renderSuggest,
  Tree,
  type TreeProps,
} from '@ui-kit/tests/unit/suggestTree';

import { Suggest, SuggestEmptyTheme } from '..';

import '@testing-library/jest-dom';

const renderOpen = (props: TreeProps = {}) => {
  const onOpenChange = jest.fn();
  const view = renderSuggest({
    ...props,
    root: { onOpenChange, ...props.root },
  });

  return { ...view, onOpenChange };
};

describe('Suggest onOpenChange', () => {
  it('should report the opening once', async () => {
    const { onOpenChange } = renderOpen();

    await userEvent.click(getField());
    await userEvent.click(getField());
    await userEvent.keyboard('no{ArrowDown}');

    expect(getOptions()).toHaveLength(2);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it.each<[string, () => unknown]>([
    ['a selection', () => userEvent.keyboard('{Enter}')],
    [
      'a click on an option',
      () => userEvent.click(screen.getByText('Blue Harbor')),
    ],
    ['Escape', () => userEvent.keyboard('{Escape}')],
    ['Tab', () => userEvent.tab()],
    ['a click outside', () => userEvent.click(document.body)],
    ['leaving the field', () => act(() => screen.getByText('Next').focus())],
  ])('should report the closing once on %s', async (_, action) => {
    const { onOpenChange } = renderOpen();

    await userEvent.click(getField());
    onOpenChange.mockClear();
    await action();

    expect(queryPanel()).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it.each<[string, () => unknown]>([
    ['typing', () => userEvent.keyboard('n')],
    ['a click', () => userEvent.click(getField())],
    ['an arrow', () => userEvent.keyboard('{ArrowDown}')],
  ])(
    'should report the opening of the field in focus on %s',
    async (_, action) => {
      const { onOpenChange } = renderOpen();

      await userEvent.click(getField());
      await userEvent.keyboard('{Escape}');
      onOpenChange.mockClear();
      await action();

      expect(onOpenChange.mock.calls).toEqual([[true]]);
    }
  );

  it.each<[string, boolean, () => unknown]>([
    ['a click on the field', false, () => userEvent.click(getField())],
    ['a click outside', true, () => userEvent.click(document.body)],
    ['Tab', true, () => userEvent.tab()],
  ])(
    'should ask the parent once on %s when `isOpen` stays the same',
    async (_, isOpen, action) => {
      const { onOpenChange } = renderOpen({ root: { isOpen } });

      if (isOpen) {
        act(() => getField().focus());
      }

      await action();
      expect(onOpenChange.mock.calls).toEqual([[!isOpen]]);

      act(() => getField().focus());
      onOpenChange.mockClear();
      await action();
      expect(onOpenChange.mock.calls).toEqual([[!isOpen]]);
    }
  );

  it('should be silent while an open list has nothing to show', async () => {
    const { onOpenChange } = renderOpen({ search: { minQueryLength: 2 } });

    await userEvent.click(getField());
    expect(queryPanel()).not.toBeInTheDocument();

    await userEvent.keyboard('no');
    expect(getOptions()).toHaveLength(2);

    await userEvent.keyboard('zzz');
    expect(queryPanel()).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('should be silent when the page removes the open field', async () => {
    const onOpenChange = jest.fn();
    const { unmount } = render(<Tree root={{ onOpenChange }} />);

    await userEvent.click(getField());
    onOpenChange.mockClear();
    unmount();

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe('Suggest isOpen', () => {
  it.each<[string, () => unknown]>([
    ['Escape', () => userEvent.keyboard('{Escape}')],
    ['a selection', () => userEvent.keyboard('{Enter}')],
    ['a click outside', () => userEvent.click(document.body)],
  ])('should ask to close on %s and stay open', async (_, action) => {
    const { onOpenChange } = renderOpen({ root: { isOpen: true } });

    await userEvent.click(getField());
    expect(onOpenChange).not.toHaveBeenCalled();
    await action();

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onOpenChange).not.toHaveBeenCalledWith(true);
    expect(queryPanel()).toBeInTheDocument();
  });

  it('should ask to open and stay closed, with a text and a value that change', async () => {
    const { onOpenChange, onChange, onTextChange } = renderOpen({
      root: { isOpen: false },
    });

    act(() => getField().focus());
    expect(onOpenChange.mock.calls).toEqual([[true]]);

    await userEvent.keyboard('n');
    expect(onTextChange.mock.calls).toEqual([['n']]);
    expect(queryPanel()).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should select in a list that stays open', async () => {
    const { onChange } = renderOpen({ root: { isOpen: true } });

    await userEvent.click(screen.getByText('Blue Harbor'));

    expect(onChange.mock.calls).toEqual([[BLUE_HARBOR]]);
    expect(getField()).toHaveValue('Blue Harbor');
    expect(getOptions()).toHaveLength(4);
  });

  it('should open and close with the prop, without a call', () => {
    const { update, onOpenChange } = renderOpen({ root: { isOpen: false } });

    update({ root: { isOpen: true, onOpenChange } });
    expect(getOptions()).toHaveLength(4);

    update({ root: { isOpen: false, onOpenChange } });
    expect(queryPanel()).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('should follow a consumer that stores it', async () => {
    const Stored = () => {
      const [isOpen, setIsOpen] = useState(false);

      return (
        <>
          <Tree root={{ isOpen, onOpenChange: setIsOpen }} />
          <output>{String(isOpen)}</output>
        </>
      );
    };

    render(<Stored />);

    await userEvent.click(getField());
    expect(getOptions()).toHaveLength(4);
    expect(screen.getByText('true')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    expect(queryPanel()).not.toBeInTheDocument();
    expect(screen.getByText('false')).toBeInTheDocument();
  });

  it.each([{ isOpen: true }, { isDefaultOpen: true }])(
    'should show the list without the focus and ask to close it, %p',
    async (root) => {
      const { onOpenChange } = renderOpen({ root });

      expect(getOptions()).toHaveLength(4);
      expect(getField()).not.toHaveFocus();
      expect(onOpenChange).not.toHaveBeenCalled();

      await userEvent.click(document.body);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    }
  );

  it('should leave the keys to the page while the focus is not in the field', async () => {
    const { onOpenChange } = renderOpen({ root: { isDefaultOpen: true } });

    act(() => screen.getByText('Next').focus());
    await userEvent.keyboard('{Escape}{ArrowDown}');

    expect(getOptions()).toHaveLength(4);
    expect(screen.getByText('Next')).toHaveFocus();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it.each([{ isOpen: true }, { isDefaultOpen: true }])(
    'should start with the text as a query, %p',
    (root) => {
      const onSearch = jest.fn();

      renderOpen({
        root,
        search: { defaultValue: 'nova', filter: null, onSearch },
        children: renderItems([NOVA]),
      });

      expect(onSearch.mock.calls).toEqual([['nova']]);
    }
  );

  it('should show all options with the text of the selected one', () => {
    renderOpen({ root: { isDefaultOpen: true, defaultValue: NOVA } });

    expect(getOptions()).toHaveLength(4);
  });

  it('should ask to close a list with nothing to show on a click outside', async () => {
    const { onOpenChange } = renderOpen({
      root: { isOpen: true },
      search: { minQueryLength: 3 },
    });

    expect(queryPanel()).not.toBeInTheDocument();
    await userEvent.click(document.body);

    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it('should stay on the page when a new query, new options and the loading come together', async () => {
    const { update } = renderOpen({ search: { value: 'nova' } });

    await userEvent.click(getField());
    expect(getOptions()).toEqual(['Nova Logistics']);

    update({
      root: { isLoading: true },
      search: { value: 'blue' },
      children: renderItems([BLUE_HARBOR]),
    });
    expect(getOptions()).toEqual(['Blue Harbor']);
  });

  it('should show nothing for a short query and for no match', async () => {
    const { update, onOpenChange } = renderOpen({
      root: { isOpen: true },
      search: { minQueryLength: 3 },
    });

    expect(queryPanel()).not.toBeInTheDocument();

    await userEvent.type(getField(), 'nor');
    expect(getOptions()).toEqual([NORTHWIND.option]);

    update({ root: { isOpen: true, onOpenChange }, children: renderItems([]) });
    expect(queryPanel()).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe('Suggest closing of a list in the controlled mode', () => {
  it('should resume the search of the text on the next opening', async () => {
    const Toggled = () => {
      const [isOpen, setIsOpen] = useState(false);

      return (
        <>
          <Tree root={{ isOpen }} search={{ defaultValue: 'nova' }}>
            {renderItems(ITEMS)}
            <Suggest.Empty theme={SuggestEmptyTheme}>
              Nothing found
            </Suggest.Empty>
          </Tree>
          <button type="button" onClick={() => setIsOpen((is) => !is)}>
            Toggle
          </button>
        </>
      );
    };

    render(<Toggled />);

    fireEvent.click(screen.getByText('Toggle'), { detail: 0 });
    expect(getOptions()).toEqual(['Nova Logistics']);

    fireEvent.click(screen.getByText('Toggle'), { detail: 0 });
    expect(queryPanel()).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Toggle'), { detail: 0 });
    expect(getOptions()).toEqual(['Nova Logistics']);
  });
});
