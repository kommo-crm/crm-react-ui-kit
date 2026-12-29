import '@ui-kit/tests/unit/resizeObserver';

import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  BLUE_HARBOR,
  createRect,
  getField,
  getHighlighted,
  HARBOR,
  NORTHWIND,
  NOVA,
  renderItems,
  renderSuggest,
} from '@ui-kit/tests/unit/suggestTree';

import {
  Suggest,
  SuggestFieldTheme,
  SuggestGroupTitleTheme,
  type SuggestListProps,
  SuggestListTheme,
} from '..';

import '@testing-library/jest-dom';

const renderGroup = async (
  title: ReactNode,
  props: React.ComponentProps<typeof Suggest.Group> | object = {}
) => {
  renderSuggest({
    children: (
      <Suggest.Group {...props}>
        {title}
        {renderItems([NOVA])}
      </Suggest.Group>
    ),
  });
  await userEvent.tab();
};

describe('Suggest.GroupTitle', () => {
  it('should set its color and show a string whole in the tooltip', async () => {
    await renderGroup(
      <Suggest.GroupTitle
        theme={SuggestGroupTitleTheme}
        backgroundColor="rgb(255, 204, 102)"
      >
        Clients
      </Suggest.GroupTitle>
    );

    expect(screen.getByTitle('Clients')).toHaveStyle({
      backgroundColor: 'rgb(255, 204, 102)',
    });
  });

  it('should name the group with elements and leave their tooltip to the consumer', async () => {
    await renderGroup(
      <Suggest.GroupTitle theme={SuggestGroupTitleTheme} data-testid="title">
        <b>Clients</b> 12
      </Suggest.GroupTitle>
    );

    expect(screen.getByRole('group')).toHaveAccessibleName('Clients 12');
    expect(screen.getByTestId('title')).not.toHaveAttribute('title');
  });

  it('should name the group by an id of the consumer', async () => {
    await renderGroup(
      <Suggest.GroupTitle theme={SuggestGroupTitleTheme} id="clients">
        Clients
      </Suggest.GroupTitle>
    );

    expect(screen.getByRole('group')).toHaveAttribute(
      'aria-labelledby',
      'clients'
    );
  });

  it.each([
    ['without a title', null],
    [
      'with a title',
      <Suggest.GroupTitle key="0" theme={SuggestGroupTitleTheme}>
        Clients
      </Suggest.GroupTitle>,
    ],
  ])('should name the options after aria-label, %s', async (_, title) => {
    await renderGroup(title, { 'aria-label': 'Partners' });

    expect(screen.getByRole('group', { name: 'Partners' })).toBeInTheDocument();
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-labelledby');
  });

  it('should name the options after aria-labelledby of the consumer', async () => {
    await renderGroup(
      <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
        Clients
      </Suggest.GroupTitle>,
      {
        'aria-labelledby': 'heading',
      }
    );

    expect(screen.getByRole('group')).toHaveAttribute(
      'aria-labelledby',
      'heading'
    );
  });

  it('should name the title outside a group', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() =>
      render(
        <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
          Clients
        </Suggest.GroupTitle>
      )
    ).toThrow('`Suggest.GroupTitle` must be a direct child of `Suggest.Group`');
    jest.restoreAllMocks();
  });
});

describe('Suggest.Group with and without a title', () => {
  const ROW = 36;

  const VIEWPORT = 180;

  afterEach(() => {
    jest.restoreAllMocks();
  });

  /**
   * Gives each title and option a height of 36 px: jsdom has no layout.
   */
  const mockLayout = () => {
    const isRow = (element: Element) =>
      element.matches('[role="option"], .title');
    const spy = jest.spyOn(Element.prototype, 'getBoundingClientRect');

    jest
      .spyOn(Element.prototype, 'clientHeight', 'get')
      .mockReturnValue(VIEWPORT);
    spy.mockImplementation(() => {
      const element = spy.mock.contexts.at(-1) as Element;
      const viewport = element.closest('.viewport');

      if (!viewport || viewport === element) {
        return createRect(0, VIEWPORT);
      }

      const rows = [...viewport.querySelectorAll('*')].filter(isRow);
      const row = [element, ...element.querySelectorAll('*')].find(isRow);

      return createRect(
        rows.indexOf(row ?? element) * ROW - viewport.scrollTop,
        ROW
      );
    });
  };

  const renderMixed = async (
    stickyTitles: SuggestListProps['stickyTitles']
  ) => {
    render(
      <Suggest>
        <Suggest.Field theme={SuggestFieldTheme}>
          <input aria-label="Company" />
        </Suggest.Field>
        <Suggest.List theme={SuggestListTheme} stickyTitles={stickyTitles}>
          <Suggest.Group aria-label="Recent">
            {renderItems([NORTHWIND, BLUE_HARBOR])}
          </Suggest.Group>
          <Suggest.Group>
            <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
              Clients
            </Suggest.GroupTitle>
            {renderItems([NOVA])}
          </Suggest.Group>
          <Suggest.Group>
            <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
              Partners
            </Suggest.GroupTitle>
            {renderItems([HARBOR])}
          </Suggest.Group>
        </Suggest.List>
      </Suggest>
    );
    await userEvent.click(getField());
    mockLayout();
  };

  const getScrollTop = () =>
    screen.getByRole('listbox').closest('.viewport')?.scrollTop;

  it('should count only the titles that are there', async () => {
    await renderMixed('stack');

    const places = ['Clients', 'Partners'].map((name) => {
      const { style } = screen.getByTitle(name);

      return [
        style.getPropertyValue('--crm-ui-kit-option-group-index'),
        style.getPropertyValue('--crm-ui-kit-option-groups-count'),
      ];
    });

    expect(places).toEqual([
      ['0', '2'],
      ['1', '2'],
    ]);
  });

  /**
   * Rows: two options, Clients, an option, Partners, an option.
   */
  it.each([
    ['single', 'Clients', 2 * ROW],
    ['single', 'Partners', 4 * ROW],
    ['stack', 'Clients', 2 * ROW],
    ['stack', 'Partners', 3 * ROW],
  ] as const)(
    'should put the title at its place on a click, %s, %s',
    async (stickyTitles, name, expected) => {
      await renderMixed(stickyTitles);
      await userEvent.click(screen.getByText(name));

      expect(getScrollTop()).toBe(expected);
    }
  );

  /**
   * The option is the sixth row and stands in the middle between the pinned
   * titles: one of them with `single`, two with `stack`.
   */
  it.each([
    ['single', 5 * ROW - VIEWPORT / 2],
    ['stack', 5 * ROW - (VIEWPORT + ROW) / 2],
  ] as const)(
    'should put the option of the arrows between the titles, %s',
    async (stickyTitles, expected) => {
      await renderMixed(stickyTitles);
      await userEvent.keyboard('{ArrowUp}');

      expect(getHighlighted()).toBe('Harbor & Sons');
      expect(getScrollTop()).toBe(expected);
    }
  );
});
