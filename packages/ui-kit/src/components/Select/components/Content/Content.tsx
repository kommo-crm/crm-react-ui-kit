import React, {
  type FocusEvent,
  forwardRef,
  type KeyboardEvent,
  type MouseEvent,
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

  const handleOutsideClick = useCallback(() => {
    onOpen(false);
  }, [onOpen]);

  const outsideClickHandlers = useListOutsideClick({
    isOpened,
    boxRef,
    onOutsideClick: handleOutsideClick,
  });

  const focusLeaveHandlers = useListFocusLeave({
    isOpened,
    boxRef,
    listRef,
    onFocusLeave,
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

  /**
   * The parts get these handlers from the first render of the box,
   * the options set the navigation behind them when they render.
   */
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    navigationRef.current?.onKeyDown(event);
  }, []);

  const highlightOption = useCallback((index: number) => {
    navigationRef.current?.highlightOption(index);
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
          >
            {children}
          </DropdownList>
        </ContentPresenceContext.Provider>
      </SelectListProvider>
    </ContentPortal>
  );
});

Content.displayName = CONTENT_DISPLAY_NAME;
