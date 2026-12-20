import React, {
  forwardRef,
  type KeyboardEvent,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';
import { useOnOutsideClick } from '@kommo-crm/react-hooks';

import { Portal } from '@ui-kit/components/Portal';
import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { isTouchableDevice, mergeRefs } from '@ui-kit/lib/utils';

import { useSelectContext } from '../../Select.context';
import { CONTENT_DISPLAY_NAME } from '../../Select.parts';
import { isComposingKey } from '../../utils/isComposingKey';
import { positionList } from '../List/positionList';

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
    onBlur,
    onFocusCapture,
    onClickCapture,
    onKeyDown,
    'aria-busy': ariaBusy,
    ...rest
  } = props;

  const { isOpened, onOpen, keepOutsideFocus, buttonRef } =
    useSelectContext(CONTENT_DISPLAY_NAME);

  const boxRef = useRef<D>(null);
  const focusedPart = useRef<EventTarget | null>(null);
  const tabbing = useRef(false);
  const insideClicks = useMemo(() => new WeakSet<Event>(), []);
  const themeClass = useThemeClassName(theme);
  const refs = useMemo(() => mergeRefs(boxRef, ref), [ref]);
  const listRef = useRef<HTMLUListElement>(null);
  const generatedListId = useId();
  const [viewportId, setViewportId] = useState<string>();
  const navigationRef = useRef<ListNavigation | null>(null);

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

  useLayoutEffect(() => {
    const box = boxRef.current;

    if (!isOpened || !box) {
      return undefined;
    }

    return positionList(box, () => {
      if (
        box.contains(document.activeElement) ||
        focusedPart.current === document.activeElement
      ) {
        return;
      }

      const field = box.querySelector<HTMLInputElement>(
        'input[role="combobox"]'
      );
      const target = !isTouchableDevice() && field ? field : listRef.current;

      target?.focus({ preventScroll: true });
    });
  }, [isOpened, container]);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const previous = focusedPart.current;

    if (
      box &&
      previous instanceof HTMLElement &&
      !previous.isConnected &&
      box.ownerDocument.activeElement === box.ownerDocument.body
    ) {
      const target = isTouchableDevice()
        ? listRef.current
        : (box.querySelector<HTMLElement>('input[role="combobox"]') ??
          listRef.current);

      target?.focus({ preventScroll: true });
    }
  }, [isOpened, isLoading, isError]);

  useOnOutsideClick({
    ref: boxRef,
    handler: (event) => {
      if (
        isOpened &&
        boxRef.current &&
        !insideClicks.has(event) &&
        !event.composedPath().includes(boxRef.current) &&
        !(
          event.target instanceof Node &&
          buttonRef.current?.contains(event.target)
        )
      ) {
        onOpen(false);
      }
    },
  });

  /**
   * The parts get these handlers from the first render of the box,
   * the options set the navigation behind them when they render.
   * A part passes only the arrows and Enter: Space types into a text field,
   * and Escape closes the list in the box.
   */
  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (!isComposingKey(event) && PART_NAVIGATION_KEYS.includes(event.key)) {
      if (navigationRef.current) {
        navigationRef.current.onKeyDown(event);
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
    onKeyDown?.(event);
    tabbing.current = !event.defaultPrevented && event.key === 'Tab';

    if (
      !event.defaultPrevented &&
      event.key !== KeyboardKey.ESCAPE &&
      event.code !== 'Escape' &&
      event.target instanceof Node &&
      listRef.current?.contains(event.target)
    ) {
      navigationRef.current?.onKeyDown(event);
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
        !boxRef.current.querySelector('input[role="combobox"]') &&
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
    <ContentPortal container={container}>
      <SelectListProvider
        onKeyDown={handleKeyDown}
        highlightOption={highlightOption}
        listRef={listRef}
        listId={viewportId ?? generatedListId}
        setViewportId={setViewportId}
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
                {...rest}
                ref={refs}
                className={cx(s.content, themeClass, className)}
                aria-busy={isLoading || ariaBusy}
                onKeyDown={handleBoxKeyDown}
                onFocusCapture={(event) => {
                  focusedPart.current = event.target;
                  tabbing.current = false;
                  onFocusCapture?.(event);
                }}
                onClickCapture={(event) => {
                  insideClicks.add(event.nativeEvent);
                  onClickCapture?.(event);
                }}
                onBlur={(event) => {
                  onBlur?.(event);
                  const next = event.relatedTarget;
                  const box = event.currentTarget;
                  const from = event.target;

                  if (
                    !event.defaultPrevented &&
                    next instanceof Node &&
                    !event.currentTarget.contains(next) &&
                    (tabbing.current || !buttonRef.current?.contains(next))
                  ) {
                    /**
                     * A portalled descendant receives React focus after this blur.
                     */
                    void Promise.resolve().then(() => {
                      if (
                        boxRef.current === box &&
                        focusedPart.current === from
                      ) {
                        keepOutsideFocus.current = onOpen(false);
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
    </ContentPortal>
  );
});

Content.displayName = CONTENT_DISPLAY_NAME;
