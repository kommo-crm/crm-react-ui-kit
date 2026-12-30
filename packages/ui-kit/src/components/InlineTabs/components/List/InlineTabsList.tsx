import React, {
  cloneElement,
  createRef,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { List as RadixTabsList } from '@radix-ui/react-tabs';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import { mergeRefs } from '@ui-kit/lib/utils';

import { InlineTabsContext } from '../../InlineTabs.context';

import { useTabsLayout } from './hooks/useTabsLayout';
import { useSlider } from './hooks/useSlider';

import { parseListChildren } from './utils';

import { MeasureLayer } from './components/MeasureLayer';
import { PanelTab } from './components/PanelTab';

import { type ListProps } from './List.props';
import { ListOverflowProvider } from './List.context';

import s from './InlineTabsList.module.css';

type El = HTMLDivElement;

const DISPLAY_NAME = 'InlineTabs.List';

export const List = forwardRef<El, ListProps>((props, ref) => {
  const { theme, className, children, onKeyDown, ...rest } = props;

  const themeClassName = useThemeClassName(theme);

  const { value } = useContext(InlineTabsContext);

  const { tabs, overflowButtons, listChildren } = parseListChildren(children);

  /**
   * Checked even while all tabs fit: otherwise the mistake would show only on
   * a narrow screen.
   */
  if (overflowButtons.length !== 1) {
    throw new Error(
      `\`InlineTabs.List\` needs exactly one \`InlineTabs.OverflowButton\` as a direct child, but got ${overflowButtons.length}`
    );
  }

  const listRef = useRef<El>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const overflowRef = useRef<HTMLButtonElement>(null);
  const mergedRef = useMemo(() => mergeRefs(listRef, ref), [ref]);

  const tabCount = tabs.length;
  const measureTabRefs = useMemo(
    () => Array.from({ length: tabCount }, () => createRef<HTMLDivElement>()),
    [tabCount]
  );

  const { visibleCount, tabWidths, isSettled } = useTabsLayout({
    panelRef: listRef,
    measureLayerRef: measureRef,
    measureTabRefs,
    overflowButtonRef: overflowRef,
    tabValues: tabs.map((tab) => tab.props.value),
  });

  const selectedTabRef = useRef<HTMLElement | null>(null);

  /**
   * A callback ref: the Radix trigger types its ref as a button, while the
   * element under it is the tab div.
   */
  const setSelectedTab = useCallback((node: HTMLElement | null) => {
    selectedTabRef.current = node;
  }, []);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const handleMenuOpen = useCallback((isOpen: boolean) => {
    setIsMenuOpen(isOpen);
  }, []);

  /**
   * A menu item resets the refs inside its tab on unmount; a new key remounts
   * the panel tab to attach them back.
   */
  const [menuGenerations, setMenuGenerations] = useState<
    Record<string, number>
  >({});
  const handleMenuItemUnmount = useCallback((tabValue: string) => {
    setMenuGenerations((generations) => ({
      ...generations,
      [tabValue]: (generations[tabValue] ?? 0) + 1,
    }));
  }, []);

  /**
   * The tab is a div, so Space would scroll the page: Radix selects the tab on
   * it but leaves the default action to the native button it expects. The
   * default is prevented here, after the event bubbles from the tab, because
   * Radix skips its own handler for an already prevented event.
   */
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<El>) => {
      onKeyDown?.(event);

      const target = event.target as HTMLElement;

      if (event.key === ' ' && target.getAttribute('role') === 'tab') {
        event.preventDefault();
      }
    },
    [onKeyDown]
  );

  const isFocusLostRef = useRef(false);

  /**
   * A tab that moves to the menu gets `hidden`, and Chrome drops focus from
   * its trigger to body in the middle of the commit, often before the overflow
   * button is inserted. A native listener: React ignores events dispatched
   * during its commit, so `onBlur` never sees this blur. Without the button
   * yet, the loss is left for the layout effect below.
   */
  useEffect(() => {
    const list = listRef.current;

    if (!list) {
      return undefined;
    }

    const handleFocusOut = (event: FocusEvent) => {
      const { target, relatedTarget } = event;

      if (
        !(target instanceof HTMLElement) ||
        target.getAttribute('role') !== 'tab' ||
        !target.hidden ||
        relatedTarget
      ) {
        return;
      }

      if (overflowRef.current?.isConnected) {
        overflowRef.current.focus();
      } else {
        isFocusLostRef.current = true;
      }
    };

    list.addEventListener('focusout', handleFocusOut);

    return () => {
      list.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  /**
   * Runs in the list, after the overflow button of the commit is attached.
   * Browsers that keep focus on a hidden element give no blur, so the focused
   * hidden tab is checked too.
   */
  useLayoutEffect(() => {
    const activeElement = document.activeElement;

    const isOnHiddenTab =
      activeElement instanceof HTMLElement &&
      activeElement.hidden &&
      Boolean(listRef.current?.contains(activeElement));
    const isLostToBody =
      isFocusLostRef.current &&
      (!activeElement || activeElement === document.body);

    isFocusLostRef.current = false;

    if (isOnHiddenTab || isLostToBody) {
      overflowRef.current?.focus();
    }
  }, [visibleCount]);

  /**
   * State and not a ref: the last tab leaves the open menu together with the
   * button and is remounted in the next render, which this update joins.
   */
  const [overflowFocusLossCount, handleOverflowFocusLoss] = useReducer(
    (count: number) => count + 1,
    0
  );

  const handledFocusLossRef = useRef(0);

  useLayoutEffect(() => {
    /**
     * React runs the effect again when `Suspense` shows the list anew, and focus
     * must not move for a loss that is already handled.
     */
    if (handledFocusLossRef.current === overflowFocusLossCount) {
      return;
    }

    handledFocusLossRef.current = overflowFocusLossCount;

    const { activeElement } = document;

    if (activeElement && activeElement !== document.body) {
      return;
    }

    const tabElements =
      listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [];

    tabElements[tabElements.length - 1]?.focus();
  }, [overflowFocusLossCount]);

  const hiddenTabs = tabs.slice(visibleCount);

  /**
   * The menu unmounts with the overflow button without reporting onOpen(false).
   */
  if (isMenuOpen && hiddenTabs.length === 0) {
    setIsMenuOpen(false);
  }

  const isSelectedHidden = hiddenTabs.some((tab) => tab.props.value === value);

  const slider = useSlider({
    panelRef: listRef,
    selectedTabRef,
    overflowButtonRef: overflowRef,
    value,
    isSelectedHidden,
    isEnabled: isSettled,
  });

  return (
    <RadixTabsList
      ref={mergedRef}
      className={cx(s.list, themeClassName, className)}
      {...rest}
      onKeyDown={handleKeyDown}
    >
      <MeasureLayer ref={measureRef} tabs={tabs} tabRefs={measureTabRefs} />

      {listChildren.map((child) => {
        if (child.kind === 'tab') {
          const { tab, tabIndex } = child;

          return (
            <PanelTab
              key={`tab:${tab.props.value}:${menuGenerations[tab.props.value] ?? 0}`}
              tab={tab}
              width={tabWidths[tabIndex]}
              isHidden={tabIndex >= visibleCount}
              tabRef={tab.props.value === value ? setSelectedTab : undefined}
            />
          );
        }

        return <React.Fragment key={child.key}>{child.node}</React.Fragment>;
      })}

      <ListOverflowProvider
        hiddenTabs={hiddenTabs}
        overflowRef={overflowRef}
        isSelected={isSelectedHidden && !isMenuOpen}
        onOpenChange={handleMenuOpen}
        onMenuItemUnmount={handleMenuItemUnmount}
        onFocusLoss={handleOverflowFocusLoss}
      >
        {/**
         * The own key depends on the place among the children: with it, a
         * moved button would remount and lose focus.
         */}
        {cloneElement(overflowButtons[0], { key: 'overflow-button' })}
      </ListOverflowProvider>

      {slider && !isMenuOpen && (
        <span
          className={s.slider}
          data-inline-tabs-slider=""
          data-animated={slider.animated ? '' : undefined}
          style={{ left: slider.left, width: slider.width }}
          aria-hidden
        />
      )}
    </RadixTabsList>
  );
});

List.displayName = DISPLAY_NAME;
