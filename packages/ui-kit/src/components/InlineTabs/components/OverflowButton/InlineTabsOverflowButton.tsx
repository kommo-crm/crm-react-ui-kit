import React, {
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useRef,
} from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import { mergeRefs } from '@ui-kit/lib/utils';
import MoreIcon from '@ui-kit/icons/more.svg';

import { ContextMenu } from '../../../ContextMenu';
import { InlineTabsContext } from '../../InlineTabs.context';
import {
  ListPlacementProvider,
  useListOverflowContext,
} from '../List/List.context';
import { Counter } from '../Counter';
import { formatCounter } from '../../utils';

import { FocusLossGuard, MenuItem } from './components';

import { type OverflowButtonProps } from './OverflowButton.props';
import { OverflowMenuTheme } from './menu.themes';

import s from './InlineTabsOverflowButton.module.css';

const DISPLAY_NAME = 'InlineTabs.OverflowButton';

/**
 * Button with the menu of the hidden tabs. The list renders it after the
 * other children; it is in the DOM only while some tabs are hidden.
 */
export const OverflowButton = forwardRef<
  HTMLButtonElement,
  OverflowButtonProps
>((props, ref) => {
  const { theme, className, 'aria-label': ariaLabel, ...rest } = props;

  const themeClassName = useThemeClassName(theme);

  const {
    hiddenTabs,
    overflowRef,
    isSelected,
    onOpenChange,
    onMenuItemUnmount,
    onFocusLoss,
  } = useListOverflowContext(DISPLAY_NAME);
  const { value, select } = useContext(InlineTabsContext);

  const mergedRef = useMemo(
    () => mergeRefs(overflowRef, ref),
    [overflowRef, ref]
  );

  const contentRef = useRef<HTMLDivElement>(null);
  const wasFocusInsideRef = useRef(false);

  const handleBeforeRemove = useCallback(() => {
    const { activeElement } = document;

    if (
      overflowRef.current?.contains(activeElement) ||
      contentRef.current?.contains(activeElement)
    ) {
      onFocusLoss();
    }
  }, [overflowRef, onFocusLoss]);

  if (hiddenTabs.length === 0) {
    return null;
  }

  /**
   * Checked on select, while the item is still mounted: by the time
   * `onCloseAutoFocus` runs it is gone and focus is already on body. Only a
   * selection restores focus: a menu closed by another menu opening must not
   * take focus back from it.
   */
  const handleSelect = (tabValue: string) => {
    wasFocusInsideRef.current = Boolean(
      contentRef.current?.contains(document.activeElement)
    );

    select(tabValue);
  };

  const handleOpen = (isOpen: boolean) => {
    if (isOpen) {
      wasFocusInsideRef.current = false;
    }

    onOpenChange(isOpen);
  };

  /**
   * The hover menu does not restore focus on close, so focus from an unmounted
   * item falls to body. The body check keeps focus on an outside element the
   * menu was closed by.
   */
  const handleCloseAutoFocus = () => {
    const isFocusLost =
      !document.activeElement || document.activeElement === document.body;

    if (wasFocusInsideRef.current && isFocusLost) {
      overflowRef.current?.focus();
    }

    wasFocusInsideRef.current = false;
  };

  /**
   * A tab with a negative counter has no badge, so it adds nothing.
   */
  const hiddenCount = hiddenTabs.reduce(
    (sum, tab) => sum + Math.max(tab.props.counter ?? 0, 0),
    0
  );

  const hiddenCountText = formatCounter(hiddenCount);

  return (
    <FocusLossGuard onBeforeRemove={handleBeforeRemove}>
      <ContextMenu.Root
        theme={OverflowMenuTheme}
        mode="hover"
        onOpen={handleOpen}
      >
        <ContextMenu.Trigger
          {...rest}
          ref={mergedRef}
          className={cx(s.overflowButton, themeClassName, className)}
          /**
           * The name replaces the content of the button, so the number of the
           * badge is added to it.
           */
          aria-label={
            hiddenCountText ? `${ariaLabel} ${hiddenCountText}` : ariaLabel
          }
          data-selected={isSelected ? '' : undefined}
        >
          <MoreIcon className={s.icon} aria-hidden />
          <Counter count={hiddenCount} className={s.counter} />
        </ContextMenu.Trigger>

        <ContextMenu.Portal>
          <ContextMenu.Content
            ref={contentRef}
            direction="down-left"
            className={cx(s.menu, themeClassName)}
            onCloseAutoFocus={handleCloseAutoFocus}
          >
            <ListPlacementProvider placement="menu">
              {hiddenTabs.map((tab) => (
                <MenuItem
                  key={tab.props.value}
                  tab={tab}
                  isSelected={tab.props.value === value}
                  onSelect={handleSelect}
                  onUnmount={onMenuItemUnmount}
                />
              ))}
            </ListPlacementProvider>
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    </FocusLossGuard>
  );
});

OverflowButton.displayName = DISPLAY_NAME;
