import React from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import {
  InlineTabs,
  InlineTabsListPrimaryTheme,
  InlineTabsOverflowButtonPrimaryTheme,
  InlineTabsOverflowButtonSecondaryTheme,
  InlineTabsTabLabelTheme,
  InlineTabsTabMenuIconTheme,
  InlineTabsTabPrimaryTheme,
  InlineTabsTabSecondaryTheme,
} from '..';
import { ListPlacementProvider } from '../components/List/List.context';
import { useTabsLayout } from '../components/List/hooks/useTabsLayout';

import '@testing-library/jest-dom';

jest.mock('../components/List/hooks/useTabsLayout', () => ({
  useTabsLayout: jest.fn(),
}));

const mockVisibleCount = (visibleCount: number) => {
  (useTabsLayout as jest.Mock).mockReturnValue({
    visibleCount,
    tabWidths: [],
    isSettled: true,
  });
};

global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

interface ChildrenProps {
  children?: React.ReactNode;
}

const overflowButton = (
  <InlineTabs.OverflowButton
    key="overflow"
    theme={InlineTabsOverflowButtonPrimaryTheme}
    aria-label="More tabs"
  />
);

const mainTab = (
  <InlineTabs.Tab key="main" theme={InlineTabsTabPrimaryTheme} value="main">
    Main
  </InlineTabs.Tab>
);

const Root = ({ children }: ChildrenProps) => (
  <InlineTabs defaultValue="main">{children}</InlineTabs>
);

const List = ({ children }: ChildrenProps) => (
  <Root>
    <InlineTabs.List theme={InlineTabsListPrimaryTheme}>
      {children}
    </InlineTabs.List>
  </Root>
);

/**
 * The tab goes to the menu, so the overflow button is shown.
 */
const ListWithHiddenTab = ({ children }: ChildrenProps) => (
  <List>
    {mainTab}
    {children}
  </List>
);

const InMenu = ({ children }: ChildrenProps) => (
  <ListPlacementProvider placement="menu">{children}</ListPlacementProvider>
);

const THEME_CLASS = /^crm-ui-kit-theme-/;

const getThemeClasses = (element: Element | null) =>
  Array.from(element?.classList ?? []).filter((name) => THEME_CLASS.test(name));

const openMenu = async () => {
  await userEvent.click(screen.getByRole('button'));

  return screen.getAllByRole('menuitem');
};

const silenceRenderError = () => {
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
};

describe('InlineTabs parts', () => {
  beforeEach(() => {
    mockVisibleCount(0);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  itFollowsComponentContract({
    component: InlineTabs,
    displayName: 'InlineTabs',
    props: { defaultValue: 'main' },
  });

  itFollowsComponentContract({
    component: InlineTabs.List,
    displayName: 'InlineTabs.List',
    props: { theme: InlineTabsListPrimaryTheme, children: overflowButton },
    wrapper: Root,
  });

  /**
   * Outside the list: inside it, the measure layer has one more copy with the
   * same `className`.
   */
  itFollowsComponentContract({
    component: InlineTabs.Tab,
    displayName: 'InlineTabs.Tab',
    props: { theme: InlineTabsTabPrimaryTheme, value: 'main' },
  });

  itFollowsComponentContract({
    component: InlineTabs.TabLabel,
    displayName: 'InlineTabs.TabLabel',
    props: { theme: InlineTabsTabLabelTheme },
  });

  itFollowsComponentContract({
    component: InlineTabs.TabMenuIcon,
    displayName: 'InlineTabs.TabMenuIcon',
    props: { theme: InlineTabsTabMenuIconTheme },
    wrapper: InMenu,
  });

  itFollowsComponentContract({
    component: InlineTabs.OverflowButton,
    displayName: 'InlineTabs.OverflowButton',
    props: {
      'theme': InlineTabsOverflowButtonPrimaryTheme,
      'aria-label': 'More tabs',
    },
    wrapper: ListWithHiddenTab,
  });

  /**
   * `itFollowsComponentContract` expects a part to have a class of its own,
   * and the panel has none.
   */
  it('should pass ref, className and rest props to InlineTabs.Content', () => {
    const ref = React.createRef<HTMLDivElement>();

    render(
      <Root>
        <InlineTabs.Content
          ref={ref}
          value="main"
          className="custom"
          data-custom=""
        >
          Main panel
        </InlineTabs.Content>
      </Root>
    );

    const panel = screen.getByRole('tabpanel');

    expect(InlineTabs.Content.displayName).toBe('InlineTabs.Content');
    expect(ref.current).toBe(panel);
    expect(panel).toHaveClass('custom', { exact: true });
    expect(panel).toHaveAttribute('data-custom');
  });

  describe('OverflowButton', () => {
    const Wrapped = () => overflowButton;

    it.each([
      ['is missing', [mainTab], 0],
      ['is given twice', [mainTab, overflowButton, <>{overflowButton}</>], 2],
      ['is in a wrapper', [mainTab, <Wrapped key="wrapped" />], 0],
    ])(
      'should make the list throw when it %s, even while all tabs fit',
      (_, children, count) => {
        silenceRenderError();
        mockVisibleCount(Infinity);

        expect(() =>
          render(<List>{React.Children.toArray(children)}</List>)
        ).toThrow(
          `\`InlineTabs.List\` needs exactly one \`InlineTabs.OverflowButton\` as a direct child, but got ${count}`
        );
      }
    );

    it('should throw outside the list and in a wrapper next to the direct one', () => {
      silenceRenderError();

      const message =
        '`InlineTabs.OverflowButton` must be used within `InlineTabs.List`';

      expect(() => render(overflowButton)).toThrow(message);
      expect(() =>
        render(
          <ListWithHiddenTab>
            {overflowButton}
            <Wrapped />
          </ListWithHiddenTab>
        )
      ).toThrow(message);
    });

    it('should work inside a fragment and a condition', () => {
      const isShown = true;

      render(
        <ListWithHiddenTab>
          <>{isShown && overflowButton}</>
        </ListWithHiddenTab>
      );

      expect(
        screen.getByRole('button', { name: 'More tabs' })
      ).toBeInTheDocument();
    });

    it('should stay the last and mounted wherever it is among the children', () => {
      mockVisibleCount(1);

      /**
       * Without a key, React would remount a child that changes its place.
       */
      const button = (
        <InlineTabs.OverflowButton
          theme={InlineTabsOverflowButtonPrimaryTheme}
          aria-label="More tabs"
        />
      );
      const other = <span>Other</span>;
      const setupTab = (
        <InlineTabs.Tab theme={InlineTabsTabPrimaryTheme} value="setup">
          Setup
        </InlineTabs.Tab>
      );

      const { rerender } = render(
        <List>
          {button}
          {mainTab}
          {setupTab}
          {other}
        </List>
      );

      const element = screen.getByRole('button');
      const getOrder = () =>
        [screen.getByRole('tab'), screen.getByText('Other'), element].sort(
          (first, second) =>
            first.compareDocumentPosition(second) ===
            Node.DOCUMENT_POSITION_FOLLOWING
              ? -1
              : 1
        );

      expect(getOrder()[2]).toBe(element);

      element.focus();
      rerender(
        <List>
          {mainTab}
          {setupTab}
          {other}
          {button}
        </List>
      );

      expect(screen.getByRole('button')).toBe(element);
      expect(element).toHaveFocus();
      expect(getOrder()[2]).toBe(element);
    });

    it.each([
      [[undefined, 0], 'More tabs'],
      [[2, 3], 'More tabs 5'],
      [[-4, 3], 'More tabs 3'],
      [[60, 39], 'More tabs 99'],
      [[60, 60], 'More tabs 99+'],
    ])(
      'should name the button for the counters %j as "%s"',
      (counters, name) => {
        render(
          <List>
            {counters.map((counter, index) => (
              <InlineTabs.Tab
                key={index}
                theme={InlineTabsTabPrimaryTheme}
                value={String(index)}
                counter={counter}
              >
                Tab
              </InlineTabs.Tab>
            ))}
            {overflowButton}
          </List>
        );

        expect(screen.getByRole('button')).toHaveAccessibleName(name);
      }
    );

    it('should run the own handlers and still open the menu', async () => {
      const onClick = jest.fn();
      const onMouseEnter = jest.fn();
      const onKeyDown = jest.fn();

      render(
        <ListWithHiddenTab>
          <InlineTabs.OverflowButton
            theme={InlineTabsOverflowButtonPrimaryTheme}
            aria-label="More tabs"
            onClick={onClick}
            onMouseEnter={onMouseEnter}
            onKeyDown={onKeyDown}
          />
        </ListWithHiddenTab>
      );

      await userEvent.hover(screen.getByRole('button'));

      /**
       * `userEvent.click` sends no click after the prevented `pointerdown` of
       * the menu trigger, unlike browsers.
       */
      fireEvent.click(screen.getByRole('button'));

      expect(onMouseEnter).toHaveBeenCalledTimes(1);
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('menu')).toBeInTheDocument();

      await userEvent.unhover(screen.getByRole('button'));
      await waitFor(() => {
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      });

      screen.getByRole('button').focus();
      await userEvent.keyboard('{Enter}');

      expect(onKeyDown).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('should be marked as selected while the slider is under it', async () => {
      const { rerender } = render(
        <InlineTabs value="main">
          <InlineTabs.List theme={InlineTabsListPrimaryTheme}>
            {mainTab}
            {overflowButton}
          </InlineTabs.List>
        </InlineTabs>
      );

      const button = screen.getByRole('button');

      expect(button).toHaveAttribute('data-selected');

      await userEvent.hover(button);

      expect(screen.getByRole('menu')).toBeInTheDocument();
      expect(button).not.toHaveAttribute('data-selected');

      await userEvent.unhover(button);
      await waitFor(() => expect(button).toHaveAttribute('data-selected'));

      rerender(
        <InlineTabs value="other">
          <InlineTabs.List theme={InlineTabsListPrimaryTheme}>
            {mainTab}
            {overflowButton}
          </InlineTabs.List>
        </InlineTabs>
      );

      expect(button).not.toHaveAttribute('data-selected');
    });
  });

  describe('themes', () => {
    it('should give the menu the theme of the overflow button only', async () => {
      const { container } = render(
        <ListWithHiddenTab>{overflowButton}</ListWithHiddenTab>
      );

      const [item] = await openMenu();
      const menu = screen.getByRole('menu');
      const [buttonTheme] = getThemeClasses(screen.getByRole('button'));
      const [listTheme] = getThemeClasses(screen.getByRole('tablist'));

      expect(buttonTheme).toBeDefined();
      expect(listTheme).toBeDefined();
      expect(container).not.toContainElement(menu);
      expect(menu).toContainElement(item);
      expect(menu).toHaveClass(buttonTheme);
      expect(menu).not.toHaveClass(listTheme);
    });

    it('should apply the themes of the parts in the panel, the menu and the measure layer', async () => {
      const { container } = render(
        <List>
          <InlineTabs.Tab theme={InlineTabsTabPrimaryTheme} value="main">
            <InlineTabs.TabMenuIcon theme={InlineTabsTabMenuIconTheme}>
              <svg data-testid="icon" />
            </InlineTabs.TabMenuIcon>
            <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
              Main
            </InlineTabs.TabLabel>
          </InlineTabs.Tab>
          {overflowButton}
        </List>
      );

      const [item] = await openMenu();

      const labels = screen.getAllByText('Main');
      const labelThemes = labels.map(getThemeClasses);
      const tabThemes = labels.map((label) =>
        getThemeClasses(label.parentElement)
      );

      expect(labels).toHaveLength(3);
      expect(container.contains(labels[2])).toBe(false);
      expect(new Set(labelThemes.flat()).size).toBe(1);
      expect(labelThemes.every((classes) => classes.length === 1)).toBe(true);
      expect(new Set(tabThemes.flat()).size).toBe(1);
      expect(tabThemes.every((classes) => classes.length === 1)).toBe(true);
      expect(
        getThemeClasses(within(item).getByTestId('icon').parentElement)
      ).toHaveLength(1);
    });

    it('should give every tab in the menu its own colors', async () => {
      render(
        <List>
          {mainTab}
          <InlineTabs.Tab theme={InlineTabsTabSecondaryTheme} value="setup">
            Setup
          </InlineTabs.Tab>
          {overflowButton}
        </List>
      );

      const items = await openMenu();
      const getVariable = (element: Element, name: string) =>
        getComputedStyle(element).getPropertyValue(name);

      expect(
        items.map((item) => [
          getVariable(item, '--crm-ui-kit-inline-tabs-tab-hover-color'),
          getVariable(item, '--crm-ui-kit-inline-tabs-tab-menu-selected-color'),
        ])
      ).toEqual(
        [InlineTabsTabPrimaryTheme, InlineTabsTabSecondaryTheme].map(
          (theme) => [
            theme['--crm-ui-kit-inline-tabs-tab-hover-color'],
            theme['--crm-ui-kit-inline-tabs-tab-menu-selected-color'],
          ]
        )
      );
    });

    it('should update the menu when the theme of the button changes', async () => {
      const { rerender } = render(
        <ListWithHiddenTab>{overflowButton}</ListWithHiddenTab>
      );

      await openMenu();
      rerender(
        <ListWithHiddenTab>
          <InlineTabs.OverflowButton
            theme={InlineTabsOverflowButtonSecondaryTheme}
            aria-label="More tabs"
          />
        </ListWithHiddenTab>
      );

      expect(
        getComputedStyle(screen.getByRole('menu')).getPropertyValue(
          '--crm-ui-kit-inline-tabs-overflow-button-menu-background-color'
        )
      ).toBe(
        InlineTabsOverflowButtonSecondaryTheme[
          '--crm-ui-kit-inline-tabs-overflow-button-menu-background-color'
        ]
      );
    });

    it('should put the class of the consumer inside the element with the colors', async () => {
      mockVisibleCount(1);

      render(
        <List>
          <InlineTabs.Tab
            theme={InlineTabsTabPrimaryTheme}
            value="main"
            className="custom"
          >
            Main
          </InlineTabs.Tab>
          <InlineTabs.Tab
            theme={InlineTabsTabPrimaryTheme}
            value="setup"
            className="custom"
          >
            Setup
          </InlineTabs.Tab>
          {overflowButton}
        </List>
      );

      const [item] = await openMenu();
      const tab = screen.getByRole('tab');

      [tab, item].forEach((element) => {
        expect(element).not.toHaveClass('custom');
        expect(getThemeClasses(element)).toHaveLength(1);
        expect(element.firstElementChild).toHaveClass('custom');
      });
    });
  });
});
