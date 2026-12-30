import React, {
  type KeyboardEvent,
  type KeyboardEventHandler,
  useCallback,
  useId,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';
import { usePageLayer } from '@kommo-crm/page-layers/react';
import { useOnOutsideClick } from '@kommo-crm/react-hooks';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { isTouchableDevice } from '@ui-kit/lib/utils';

import { useListLayer, useListPosition } from '../../hooks';
import { useSelectContext } from '../../Select.context';
import { LIST_DISPLAY_NAME } from '../../Select.parts';
import { isComposingKey } from '../../utils/isComposingKey';
import { isNavigationKey } from '../../utils/isNavigationKey';
import { ListPortal } from '../List/ListPortal';

import {
  ContentPresenceContext,
  SelectListProvider,
  type SelectSearchState,
  SelectSearchStateContext,
  SelectStatusContext,
  type SelectStatusKind,
} from './Content.context';

import { ContentProps } from './Content.props';

import s from './SelectContent.module.css';

type D = HTMLDivElement;

interface Press {
  /**
   * Flag, the press started inside the box.
   */
  isInside: boolean;
  /**
   * Flag, the press has already asked to close the list.
   */
  hasAskedToClose: boolean;
}

/**
 * Selector of the input of `Select.Search` in the list box.
 */
const COMBOBOX_SELECTOR = 'input[role="combobox"]';

/**
 * Focuses the search field of the box, otherwise the options. On a touch
 * device the options take the focus: the on-screen keyboard would cover
 * the list.
 */
const focusDefaultPart = (box: D, list: HTMLUListElement | null) => {
  const field = isTouchableDevice()
    ? null
    : box.querySelector<HTMLElement>(COMBOBOX_SELECTOR);

  (field ?? list)?.focus({ preventScroll: true });
};

export const Content = (props: ContentProps) => {
  const { theme, children, container, className, optionsRef } = props;

  const { isOpened, onOpen, keepOutsideFocus, buttonRef, anchorRef } =
    useSelectContext(LIST_DISPLAY_NAME);

  const boxRef = useRef<D>(null);
  const focusedPart = useRef<EventTarget | null>(null);
  const tabbing = useRef(false);
  const insideClicks = useMemo(() => new WeakSet<Event>(), []);
  const themeClass = useThemeClassName(theme);
  const listRef = useRef<HTMLUListElement>(null);
  const generatedListId = useId();
  const [optionsId, setOptionsId] = useState<string>();
  const navigationRef = useRef<KeyboardEventHandler<HTMLElement> | null>(null);

  const [searchState, setSearchState] = useState<SelectSearchState | null>(
    null
  );

  const [searchFields, setSearchFields] = useState<object[]>([]);

  const searchOwner = searchFields.at(-1) ?? null;

  const registerSearch = useCallback((field: object) => {
    const removeField = (fields: object[]) =>
      fields.filter((mountedField) => mountedField !== field);

    setSearchFields((fields) => [...fields, field]);

    return () => {
      setSearchFields(removeField);
    };
  }, []);

  const [statusCounts, setStatusCounts] = useState<
    Record<SelectStatusKind, number>
  >({ loading: 0, error: 0 });

  const [optionsCount, setOptionsCount] = useState<number | null>(null);

  /**
   * Registration runs in a layout effect. An initial load-more effect can
   * run before the resulting render, so it reads the latest snapshot here.
   */
  const statusCountsRef = useRef(statusCounts);

  const registerStatus = useCallback((kind: SelectStatusKind) => {
    const updateCount = (delta: number) => {
      const current = statusCountsRef.current;
      const next = { ...current, [kind]: current[kind] + delta };

      statusCountsRef.current = next;
      setStatusCounts(next);
    };

    updateCount(1);

    return () => updateCount(-1);
  }, []);

  const areOptionsHidden = useCallback(() => {
    return statusCountsRef.current.loading + statusCountsRef.current.error > 0;
  }, []);

  const isLoading = statusCounts.loading > 0;
  const isError = statusCounts.error > 0;

  const status = useMemo(
    () => ({ isLoading, isError, optionsCount }),
    [isLoading, isError, optionsCount]
  );

  /**
   * The search field registers in the commit that opens the panel: placement
   * runs again once its class sets the panel inset.
   */
  const isSearchable = searchOwner !== null;

  /**
   * Focuses the search field or the options, unless a part of the box already
   * has the focus, e.g. the field that took it on mount.
   */
  const focusBox = useCallback(() => {
    const box = boxRef.current;

    if (
      !box ||
      box.contains(document.activeElement) ||
      focusedPart.current === document.activeElement
    ) {
      return;
    }

    focusDefaultPart(box, listRef.current);
  }, []);

  useListLayer({ isOpened, popupRef: boxRef, buttonRef, container });

  useListPosition({
    isOpened,
    popupRef: boxRef,
    buttonRef,
    anchorRef,
    container,
    isSearchable,
    onFocusRequest: focusBox,
  });

  /**
   * Moves the focus into the box on opening. A layout effect is too early:
   * a Select that closes in the same update returns the focus to its button
   * in the cleanup of its effect.
   */
  useEffect(() => {
    if (isOpened) {
      focusBox();
    }
  }, [isOpened, focusBox]);

  /**
   * Returns the focus into the box when the focus is on the page and the
   * focused part of the box has unmounted. Runs when the box opens,
   * `Select.Loading` or `Select.Error` appears or goes, the search field
   * is added or removed, or the box moves to another container.
   */
  useLayoutEffect(() => {
    const box = boxRef.current;
    const previous = focusedPart.current;

    if (
      box &&
      previous instanceof HTMLElement &&
      !previous.isConnected &&
      box.ownerDocument.activeElement === box.ownerDocument.body
    ) {
      focusDefaultPart(box, listRef.current);
    }
  }, [isOpened, isLoading, isError, isSearchable, container]);

  /**
   * Press that has not ended with a click yet; null – there is none. A text
   * selection dragged out of the field ends with a click on an element outside
   * the box. A press on another control takes the focus from the box before
   * its click: both ask to close the list, and only the first one is reported.
   */
  const pressRef = useRef<Press | null>(null);

  useEffect(() => {
    if (!isOpened) {
      return undefined;
    }

    const handlePointerDown = (event: Event) => {
      const box = boxRef.current;

      pressRef.current = {
        isInside: box !== null && event.composedPath().includes(box),
        hasAskedToClose: false,
      };
    };

    document.addEventListener('pointerdown', handlePointerDown, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      pressRef.current = null;
    };
  }, [isOpened]);

  const closeOnOutsideClick = (event: MouseEvent) => {
    /**
     * A click ends the press. A click without a press, e.g. `element.click()`,
     * has `detail` 0 and does not belong to the previous press.
     */
    const press = event.detail === 0 ? null : pressRef.current;

    pressRef.current = null;

    if (
      boxRef.current &&
      !press?.isInside &&
      !press?.hasAskedToClose &&
      !insideClicks.has(event) &&
      !event.composedPath().includes(boxRef.current) &&
      !(
        event.target instanceof Node &&
        buttonRef.current?.contains(event.target)
      )
    ) {
      if (press) {
        press.hasAskedToClose = true;
      }

      onOpen(false);
    }
  };

  const outsideClickRef = useRef(closeOnOutsideClick);

  outsideClickRef.current = closeOnOutsideClick;

  /**
   * The handler changes only when the box opens or closes: on a new handler
   * `useOnOutsideClick` moves the box to the top of its stack. The list that
   * opened last stays on top, and a consumer render does not lift the outer
   * box above a nested open list.
   */
  const handleOutsideClick = useCallback(
    (event: MouseEvent) => {
      if (isOpened) {
        outsideClickRef.current(event);
      }
    },
    [isOpened]
  );

  useOnOutsideClick({ ref: boxRef, handler: handleOutsideClick });

  usePageLayer({ ref: boxRef, isOpen: isOpened });

  /**
   * The parts get these handlers from the first render of the box,
   * the options set the navigation behind them when they render.
   * A part passes only the arrows and Enter: Space types into a text field,
   * and Escape closes the list in the box.
   */
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (!isComposingKey(event) && isNavigationKey(event.key)) {
      if (navigationRef.current) {
        navigationRef.current(event);
      } else if (event.key === KeyboardKey.ENTER) {
        event.preventDefault();
      }
    }
  }, []);

  /**
   * Escape from any part of the box, the options included, closes the list,
   * the focus returns to the button. It is marked handled, so the box
   * of an outer Select skips it.
   */
  const handleBoxKeyDown = (event: KeyboardEvent<D>) => {
    tabbing.current = !event.defaultPrevented && event.key === KeyboardKey.TAB;

    if (
      !event.defaultPrevented &&
      event.key !== KeyboardKey.ESCAPE &&
      event.code !== 'Escape' &&
      event.target instanceof Node &&
      listRef.current?.contains(event.target)
    ) {
      navigationRef.current?.(event);
    }

    if (
      event.key === KeyboardKey.ESCAPE &&
      !event.defaultPrevented &&
      !isComposingKey(event) &&
      onOpen(false)
    ) {
      event.preventDefault();
    }
  };

  /**
   * The box renders its parts only while open. Options that render after
   * it opened, e.g. after loading, take the focus as on open, unless
   * the content of the box holds it. Options that mount with the box get
   * no `boxRef` yet: React sets the ref of the box after the effects of its
   * children, so the focus on open is left to the effect of the box on
   * opening, and a search field keeps it.
   */
  const registerNavigation = useCallback(
    (navigate: KeyboardEventHandler<HTMLElement> | null) => {
      const isFirst = navigationRef.current === null && navigate !== null;

      navigationRef.current = navigate;

      if (
        isFirst &&
        boxRef.current &&
        !boxRef.current.querySelector(COMBOBOX_SELECTOR) &&
        !boxRef.current.contains(document.activeElement)
      ) {
        listRef.current?.focus({ preventScroll: true });
      }
    },
    []
  );

  if (!isOpened) {
    return null;
  }

  return (
    <ListPortal container={container}>
      <SelectListProvider
        onKeyDown={handleKeyDown}
        listRef={listRef}
        optionsRef={optionsRef}
        listId={optionsId ?? generatedListId}
        setOptionsId={setOptionsId}
        registerNavigation={registerNavigation}
        setSearchState={setSearchState}
        registerSearch={registerSearch}
        searchOwner={searchOwner}
        registerStatus={registerStatus}
        areOptionsHidden={areOptionsHidden}
        setOptionsCount={setOptionsCount}
      >
        <SelectSearchStateContext.Provider value={searchState}>
          <SelectStatusContext.Provider value={status}>
            <ContentPresenceContext.Provider value>
              <div
                role="presentation"
                ref={boxRef}
                className={cx(s.content, themeClass, className, {
                  [s.searchable]: isSearchable,
                })}
                aria-busy={isLoading || undefined}
                onKeyDown={handleBoxKeyDown}
                onFocusCapture={(event) => {
                  focusedPart.current = event.target;
                  tabbing.current = false;
                  keepOutsideFocus.current = false;
                }}
                onClickCapture={(event) => {
                  insideClicks.add(event.nativeEvent);
                }}
                onBlur={(event) => {
                  const next = event.relatedTarget;
                  const box = event.currentTarget;
                  const from = event.target;
                  const press = tabbing.current ? null : pressRef.current;

                  if (
                    !event.defaultPrevented &&
                    next instanceof Node &&
                    !event.currentTarget.contains(next) &&
                    (tabbing.current || !buttonRef.current?.contains(next))
                  ) {
                    /**
                     * A portalled descendant receives React focus in the
                     * `focusin` of the same task: a microtask runs before it
                     * after a real click, so we check in the next task.
                     */
                    setTimeout(() => {
                      if (
                        boxRef.current === box &&
                        focusedPart.current === from
                      ) {
                        keepOutsideFocus.current =
                          press?.hasAskedToClose || onOpen(false);

                        if (press) {
                          press.hasAskedToClose = true;
                        }
                      }
                    });
                  }
                }}
              >
                {children}
              </div>
            </ContentPresenceContext.Provider>
          </SelectStatusContext.Provider>
        </SelectSearchStateContext.Provider>
      </SelectListProvider>
    </ListPortal>
  );
};
