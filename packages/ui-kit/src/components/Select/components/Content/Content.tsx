import React, {
  type FocusEvent,
  forwardRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Portal } from '@ui-kit/components/Portal';

import {
  DropdownList,
  DropdownListHeader,
  DropdownListViewport,
} from '@ui-kit/components/DropdownList';

import { KeyboardKey } from '@ui-kit/lib/keyboard';

import { isTouchableDevice, mergeRefs } from '@ui-kit/lib/utils';

import { useSelectContext } from '../../Select.context';

import { CONTENT_DISPLAY_NAME } from '../../Select.parts';

import { isComposingKey } from '../../utils/isComposingKey';

import {
  OuterListContext,
  OutsideClickStackEntry,
  useListFocusLeave,
  useListOutsideClick,
  useListPlacement,
} from '../List/hooks';

import {
  ContentPresenceContext,
  type ListNavigation,
  SelectListProvider,
  type SelectSearchState,
  SelectSearchStateContext,
  SelectStatusContext,
  type SelectStatusKind,
} from './Content.context';

import { ContentPortalProps, ContentProps } from './Content.props';

import s from './Content.module.css';

type D = HTMLDivElement;

/**
 * Keys that a part of the box, such as a search field, passes to the options.
 */
const PART_NAVIGATION_KEYS: string[] = [
  KeyboardKey.ARROW_UP,
  KeyboardKey.ARROW_DOWN,
  KeyboardKey.ENTER,
];

const ContentPortal = (props: ContentPortalProps) => {
  const { container, children } = props;

  return container ? (
    <Portal container={container}>{children}</Portal>
  ) : (
    children
  );
};

export const Content = forwardRef<D, ContentProps>((props, ref) => {
  const {
    theme,
    children,
    container,
    className,
    'style': styleProp,
    collisionBoundary,
    avoidCollisions,
    onClickCapture,
    onFocusCapture,
    onBlurCapture,
    onPointerDownCapture,
    onMouseDown,
    onKeyDown,
    'aria-busy': ariaBusy,
    ...rest
  } = props;

  const { isOpened, onOpen, onFocusLeave, buttonRef } =
    useSelectContext(CONTENT_DISPLAY_NAME);

  const boxRef = useRef<D>(null);
  const viewportRef = useRef<D>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const [searchHeader, setSearchHeader] = useState<D | null>(null);
  const navigationRef = useRef<ListNavigation | null>(null);

  const [searchState, setSearchState] = useState<SelectSearchState | null>(
    null
  );

  const [searchFields, setSearchFields] = useState<object[]>([]);

  const searchOwner = searchFields.at(-1) ?? null;

  const searchWillFocus = useRef(false);

  const registerSearch = useCallback((field: object) => {
    const removeField = (fields: object[]) =>
      fields.filter((mountedField) => mountedField !== field);

    searchWillFocus.current = !isTouchableDevice();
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

  const focusLeaveHandlers = useListFocusLeave({
    isOpened,
    boxRef,
    listRef,
    onFocusLeave,
  });

  const { consumeFocusLeaveByPress, hasFocusInContent } = focusLeaveHandlers;

  /**
   * A desktop field registers before its header portal is ready. Leave focus
   * with the trigger until the field can take it in the next layout effect.
   */
  const keepFocusOnOpen = useCallback(
    () => searchWillFocus.current || hasFocusInContent(),
    [hasFocusInContent]
  );

  const { style, setListRef } = useListPlacement({
    isOpened,
    focusRef: listRef,
    hasFocusInContent: keepFocusOnOpen,
    boxRef,
    collisionBoundary,
    avoidCollisions,
  });

  useLayoutEffect(() => {
    searchWillFocus.current = false;
  });

  /**
   * A new callback ref on every render would reset the floating element
   * and rerender the list again.
   */
  const boxRefs = useMemo(
    () => mergeRefs<D>(boxRef, setListRef, ref),
    [setListRef, ref]
  );

  /**
   * A press that moved the focus out of the box closes the list as a focus
   * leave: the focus stays on the element the press moved it to.
   */
  const handleOutsideClick = useCallback(
    (event: globalThis.MouseEvent) => {
      const leftByPress = consumeFocusLeaveByPress();

      if (
        event.target instanceof Node &&
        buttonRef.current?.contains(event.target)
      ) {
        return;
      }

      if (leftByPress) {
        onFocusLeave();
      } else {
        onOpen(false);
      }
    },
    [buttonRef, consumeFocusLeaveByPress, onFocusLeave, onOpen]
  );

  const outsideClickHandlers = useListOutsideClick({
    isOpened,
    boxRef,
    onOutsideClick: handleOutsideClick,
  });

  /**
   * The internal capture handlers only note where the event happened,
   * so they run after the consumer ones whatever those do.
   */
  const handleClickCapture = (event: MouseEvent<D>) => {
    onClickCapture?.(event);
    outsideClickHandlers.onClickCapture();
  };

  const handleFocusCapture = (event: FocusEvent<D>) => {
    onFocusCapture?.(event);
    outsideClickHandlers.onFocusCapture(event);
    focusLeaveHandlers.onFocusCapture(event);
  };

  const handleBlurCapture = (event: FocusEvent<D>) => {
    onBlurCapture?.(event);
    outsideClickHandlers.onBlurCapture(event);
    focusLeaveHandlers.onBlurCapture(event);
  };

  const handlePointerDownCapture = (event: PointerEvent<D>) => {
    onPointerDownCapture?.(event);
    outsideClickHandlers.onPointerDownCapture();
  };

  const handleMouseDown = (event: MouseEvent<D>) => {
    onMouseDown?.(event);

    if (!event.defaultPrevented) {
      focusLeaveHandlers.onMouseDown(event);
    }
  };

  /**
   * The parts get these handlers from the first render of the box,
   * the options set the navigation behind them when they render.
   * A part passes only the arrows and Enter: Space types into a text field,
   * and Escape closes the list in the box.
   */
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (!isComposingKey(event) && PART_NAVIGATION_KEYS.includes(event.key)) {
      navigationRef.current?.onKeyDown(event);
    }
  }, []);

  /**
   * Escape from any part of the box, the options included, closes the list,
   * the focus returns to the button. It is marked handled, so the box
   * of an outer Select skips it. A controlled Select with a listener
   * handles Escape even if its parent keeps the list open.
   */
  const handleBoxKeyDown = (event: KeyboardEvent<D>) => {
    onKeyDown?.(event);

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
   * The navigation finds an option by `li:nth-child`, which throws
   * on an index that is not an integer. A hook update that finds options
   * another way leaves the check harmless.
   */
  const highlightOption = useCallback((index: number) => {
    if (Number.isInteger(index)) {
      navigationRef.current?.highlightOption(index);
    }
  }, []);

  /**
   * The box renders its parts only while open. Options that render after
   * it opened, e.g. after loading, take the focus as on open, unless
   * the content of the box holds it. Options that mount with the box get
   * no `boxRef` yet: React sets the ref of the box after the effects of its
   * children, so the focus on open is left to the placement of the box,
   * and a search field keeps it.
   */
  const registerNavigation = useCallback(
    (navigation: ListNavigation | null) => {
      const isFirst = navigationRef.current === null && navigation !== null;

      navigationRef.current = navigation;

      if (
        isFirst &&
        boxRef.current &&
        !hasFocusInContent() &&
        !boxRef.current.contains(document.activeElement)
      ) {
        listRef.current?.focus({ preventScroll: true });
      }
    },
    [hasFocusInContent]
  );

  return (
    <ContentPortal container={container}>
      <SelectListProvider
        onKeyDown={handleKeyDown}
        highlightOption={highlightOption}
        listRef={listRef}
        listId={listId}
        viewportRef={viewportRef}
        searchHeader={searchHeader}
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
              <DropdownList
                {...rest}
                className={className}
                aria-busy={isLoading || ariaBusy}
                ref={boxRefs}
                isOpened={isOpened}
                theme={theme}
                style={style ? { ...styleProp, ...style } : styleProp}
                onClickCapture={handleClickCapture}
                onFocusCapture={handleFocusCapture}
                onBlurCapture={handleBlurCapture}
                onPointerDownCapture={handlePointerDownCapture}
                onMouseDown={handleMouseDown}
                onKeyDown={handleBoxKeyDown}
              >
                <OutsideClickStackEntry boxRef={boxRef} />
                <OuterListContext.Provider value={outsideClickHandlers.list}>
                  <DropdownListHeader ref={setSearchHeader} />
                  <DropdownListViewport
                    ref={viewportRef}
                    tabIndex={searchOwner ? -1 : undefined}
                    className={isLoading ? s.loading_viewport : undefined}
                  >
                    {children}
                  </DropdownListViewport>
                </OuterListContext.Provider>
              </DropdownList>
            </ContentPresenceContext.Provider>
          </SelectStatusContext.Provider>
        </SelectSearchStateContext.Provider>
      </SelectListProvider>
    </ContentPortal>
  );
});

Content.displayName = CONTENT_DISPLAY_NAME;
