import React, {
  type FocusEvent,
  forwardRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useMemo,
  useRef,
} from 'react';

import { Portal } from '@ui-kit/components/Portal';

import { DropdownList } from '@ui-kit/components/DropdownList';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useSelectContext } from '../../Select.context';

import { CONTENT_DISPLAY_NAME } from '../../Select.parts';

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
} from './Content.context';

import { ContentPortalProps, ContentProps } from './Content.props';

type D = HTMLDivElement;

/**
 * Checks whether the key belongs to text input through an IME. Safari
 * gives the Enter that ends the input after `compositionend`,
 * with `isComposing` false and `keyCode` 229.
 */
const isComposingKey = (event: KeyboardEvent<HTMLElement>) => {
  return event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229;
};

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
    onKeyDown,
    ...rest
  } = props;

  const { isOpened, onOpen, onFocusLeave } =
    useSelectContext(CONTENT_DISPLAY_NAME);

  const boxRef = useRef<D>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const navigationRef = useRef<ListNavigation | null>(null);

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

  /**
   * The parts get these handlers from the first render of the box,
   * the options set the navigation behind them when they render.
   */
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (!isComposingKey(event)) {
      navigationRef.current?.onKeyDown(event);
    }
  }, []);

  /**
   * Escape from a part of the box closes the list, the focus returns
   * to the button. Escape from the options is closed by their navigation.
   * Both are marked handled, so the box of an outer Select skips them.
   */
  const handleBoxKeyDown = (event: KeyboardEvent<D>) => {
    onKeyDown?.(event);

    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      isComposingKey(event)
    ) {
      return;
    }

    event.preventDefault();

    if (
      !(event.target instanceof Node) ||
      !listRef.current?.contains(event.target)
    ) {
      onOpen(false);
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

  const registerNavigation = useCallback(
    (navigation: ListNavigation | null) => {
      navigationRef.current = navigation;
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
      >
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
            onKeyDown={handleBoxKeyDown}
          >
            <OutsideClickStackEntry boxRef={boxRef} />
            {children}
          </DropdownList>
        </ContentPresenceContext.Provider>
      </SelectListProvider>
    </ContentPortal>
  );
});

Content.displayName = CONTENT_DISPLAY_NAME;
