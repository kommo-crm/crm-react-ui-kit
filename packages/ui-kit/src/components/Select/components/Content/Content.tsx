import React, {
  type FocusEvent,
  forwardRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Portal } from '@ui-kit/components/Portal';

import { DropdownList } from '@ui-kit/components/DropdownList';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useSelectContext } from '../../Select.context';

import { CONTENT_DISPLAY_NAME } from '../../Select.parts';

import { isComposingKey } from '../../utils/isComposingKey';

import {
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
} from './Content.context';

import { ContentPortalProps, ContentProps } from './Content.props';

type D = HTMLDivElement;

/**
 * Keys that a part of the box, such as a search field, passes to the options.
 */
const PART_NAVIGATION_KEYS = ['ArrowUp', 'ArrowDown', 'Enter'];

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
    style: styleProp,
    collisionBoundary,
    avoidCollisions,
    onClickCapture,
    onFocusCapture,
    onBlurCapture,
    onPointerDownCapture,
    onMouseDown,
    onKeyDown,
    ...rest
  } = props;

  const { isOpened, onOpen, onFocusLeave } =
    useSelectContext(CONTENT_DISPLAY_NAME);

  const boxRef = useRef<D>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const navigationRef = useRef<ListNavigation | null>(null);

  const [searchState, setSearchState] = useState<SelectSearchState | null>(
    null
  );

  const { style, setListRef } = useListPlacement({
    isOpened,
    focusRef: listRef,
    boxRef,
    collisionBoundary,
    avoidCollisions,
  });

  /**
   * A new callback ref on every render would reset the floating element
   * and rerender the list again.
   */
  const boxRefs = useMemo(
    () => mergeRefs<D>(boxRef, setListRef, ref),
    [setListRef, ref]
  );

  const focusLeaveHandlers = useListFocusLeave({
    isOpened,
    boxRef,
    listRef,
    onFocusLeave,
  });

  const { isLeftByPress } = focusLeaveHandlers;

  /**
   * A press that moved the focus out of the box closes the list as a focus
   * leave: the focus stays on the element the press moved it to.
   */
  const handleOutsideClick = useCallback(() => {
    if (isLeftByPress()) {
      onFocusLeave();
    } else {
      onOpen(false);
    }
  }, [isLeftByPress, onFocusLeave, onOpen]);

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
   * of an outer Select skips it. When the Select keeps its state,
   * as with `isOpen`, Escape is left to the layers outside.
   */
  const handleBoxKeyDown = (event: KeyboardEvent<D>) => {
    onKeyDown?.(event);

    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      !isComposingKey(event) &&
      onOpen(false)
    ) {
      event.preventDefault();
    }
  };

  /**
   * The navigation finds an option by `li:nth-child`, which throws
   * on an index that is not an integer.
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
        !boxRef.current.contains(document.activeElement)
      ) {
        listRef.current?.focus({ preventScroll: true });
      }
    },
    []
  );

  return (
    <ContentPortal container={container}>
      <SelectListProvider
        onKeyDown={handleKeyDown}
        highlightOption={highlightOption}
        listRef={listRef}
        registerNavigation={registerNavigation}
        setSearchState={setSearchState}
      >
        <SelectSearchStateContext.Provider value={searchState}>
          <ContentPresenceContext.Provider value>
            <DropdownList
              {...rest}
              className={className}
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
              {children}
            </DropdownList>
          </ContentPresenceContext.Provider>
        </SelectSearchStateContext.Provider>
      </SelectListProvider>
    </ContentPortal>
  );
});

Content.displayName = CONTENT_DISPLAY_NAME;
