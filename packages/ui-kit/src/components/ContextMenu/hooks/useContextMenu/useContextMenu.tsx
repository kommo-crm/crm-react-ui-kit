import { useEffect, useRef, useState } from 'react';

import { hasSiblings, waitForSiblings } from '@kommo-crm/page-layers/Siblings';
import { useSiblingClose } from '@kommo-crm/page-layers/react';
import { useIsTouchDevice, useIsAiming } from '@kommo-crm/react-hooks';

import { useFocusChange, FocusChangeEvent } from '@ui-kit/hooks';

import { noop } from '@ui-kit/utils';

import { ContextMenuMode } from '../../ContextMenu.enums';

import { ContextMenuModeType } from '../../ContextMenu.types';

import {
  UseContextMenuOptions,
  UseContextMenuResult,
} from './useContextMenu.types';

/**
 * The hook is necessary to manage the open state of the context menu and
 * the related events.
 */
export const useContextMenu = (
  options: UseContextMenuOptions
): UseContextMenuResult => {
  const {
    mode: rootMode,
    isDefaultOpen,
    animationDuration,
    hoverCloseDelay,
    isOpen: isOpenForcefully,
    onOpen,
    onAnimatedOpen,
    onAiming,
    onFocusOutside,
    aimingTolerance,
    aimingIdleTimeout,
  } = options;

  /**
   * The menu is controlled when the `isOpen` prop is passed.
   * In this case the open state belongs to the consumer and the internal state
   * is never used, so a user interaction can't close (or open) the menu on its
   * own - it only notifies the consumer via `onOpen`.
   */
  const isControlled = isOpenForcefully !== undefined;

  /**
   * The prop is kept in a ref and updated on every render, so the callbacks
   * captured once (the closing by another menu, timers) always read
   * the current controlled state instead of the one seen on mount.
   */
  const isOpenForcefullyRef = useRef(isOpenForcefully);

  isOpenForcefullyRef.current = isOpenForcefully;

  /**
   * Reads the controlled state from the ref.
   */
  const getIsControlled = () => isOpenForcefullyRef.current !== undefined;

  const [uncontrolledIsOpen, setUncontrolledIsOpen] = useState(
    isDefaultOpen ?? false
  );
  const [uncontrolledIsAnimatedOpen, setUncontrolledIsAnimatedOpen] =
    useState(false);

  const [skipAnimation, setSkipAnimation] = useState(false);
  const [isInsideContent, setIsInsideContent] = useState(false);
  const [openedByKeyboard, setOpenedByKeyboard] = useState(false);
  const [isChildOpen, setIsChildOpen] = useState(false);
  const [childMode, setChildMode] = useState<ContextMenuModeType | null>(null);
  const [isRootContentBlocked, setIsRootContentBlocked] = useState(false);
  const [itemWithFocusedInput, setItemWithFocusedInput] = useState<
    string | null
  >(null);

  const isOpen = isControlled ? isOpenForcefully : uncontrolledIsOpen;
  const isAnimatedOpen = isControlled
    ? isOpenForcefully
    : uncontrolledIsAnimatedOpen;

  /**
   * Updates the internal open state.
   * Does nothing in controlled mode, where the state is owned by the consumer.
   */
  const setIsOpen = (value: boolean) => {
    if (getIsControlled()) {
      return;
    }

    setUncontrolledIsOpen(value);
  };

  /**
   * Updates the internal animated open state.
   * Does nothing in controlled mode, where it follows the `isOpen` prop.
   */
  const setIsAnimatedOpen = (value: boolean) => {
    if (getIsControlled()) {
      return;
    }

    setUncontrolledIsAnimatedOpen(value);
  };

  /**
   * Use ref to track isInsideContent for use in intervals
   */
  const isInsideContentRef = useRef(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldPreventFocusRestoreRef = useRef(false);
  const pendingCloseRef = useRef(false);
  const isChildAimingRef = useRef(false);
  const cancelWaitRef = useRef<() => void>(noop);
  const enterContentRef = useRef<() => void>(noop);
  const onFocusOutsideCallbackRef = useRef(onFocusOutside);
  const onOpenCallbackRef = useRef(onOpen);
  const lastReportedOpenRef = useRef(isOpen);

  const [previousIsOpen, setPreviousIsOpen] = useState(isOpen);

  /**
   * A menu that takes the place of an opened one appears without an animation.
   * An effect would be too late: the menu closed in the same render is not among
   * the opened ones by then.
   */
  if (isOpen !== previousIsOpen) {
    setPreviousIsOpen(isOpen);

    if (isOpen) {
      setSkipAnimation(hasSiblings(triggerRef.current));
    }
  }

  /**
   * The ref is kept in sync on every render, so the callback called from
   * timers is never stale.
   */
  onOpenCallbackRef.current = onOpen;

  /**
   * Notifies the consumer about the open state change.
   *
   * The same value is never reported twice in a row, which prevents duplicated
   * calls from the overlapping close paths (timers, another menu,
   * focus loss).
   *
   * In controlled mode the actual state is the `isOpen` prop, so the callback
   * reports every interaction that requests a different state, even if the
   * consumer keeps the prop unchanged.
   */
  const emitOpen = (value: boolean) => {
    if (getIsControlled()) {
      if (value !== isOpenForcefullyRef.current) {
        onOpenCallbackRef.current?.(value);
      }

      return;
    }

    if (lastReportedOpenRef.current === value) {
      return;
    }

    lastReportedOpenRef.current = value;

    onOpenCallbackRef.current?.(value);
  };

  const isTouchDevice = useIsTouchDevice();

  /**
   * The mode of the ContextMenu.Root.
   */
  const mode = isTouchDevice ? ContextMenuMode.CLICK : rootMode;

  /**
   * Clears the timers.
   */
  const clearTimers = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }

    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  /**
   * Cancels the opening that waits for another menu.
   */
  const cancelWait = () => {
    cancelWaitRef.current();
    cancelWaitRef.current = noop;
  };

  /**
   * Closes the menu.
   */
  const handleClose = () => {
    clearTimers();
    cancelWait();
    pendingCloseRef.current = false;
    setIsOpen(false);
    emitOpen(false);
    setIsInsideContent(false);
    isInsideContentRef.current = false;
    setIsRootContentBlocked(false);
  };

  /**
   * Closes the menu immediately.
   * Used when another menu opens and in other immediate close scenarios.
   * @param preventFocusRestore - If true, prevents Radix from restoring focus to trigger.
   * @param skipAnimationFlag - If true, skips animation when closing or opening.
   */
  const closeMenuImmediately = ({
    preventFocusRestore = false,
    skipAnimationFlag = false,
  }: {
    preventFocusRestore?: boolean;
    skipAnimationFlag?: boolean;
  }) => {
    shouldPreventFocusRestoreRef.current = preventFocusRestore;
    clearTimers();
    cancelWait();
    pendingCloseRef.current = false;
    setSkipAnimation(skipAnimationFlag);
    setIsAnimatedOpen(false);
    setIsOpen(false);
    emitOpen(false);
    setIsInsideContent(false);
    isInsideContentRef.current = false;
    setIsRootContentBlocked(false);
  };

  /**
   * Closes the menu when another one opens from the same place.
   * Prevents focus restore to avoid triggering focus-outside handlers
   * on the newly opened menu.
   */
  const handleSiblingOpen = () => {
    closeMenuImmediately({
      preventFocusRestore: true,
      skipAnimationFlag: true,
    });
  };

  const { setHeld } = useSiblingClose({
    isOpen,
    openerRef: triggerRef,
    onSiblingOpen: handleSiblingOpen,
  });

  const handleAimingChange = (aiming: boolean) => {
    onAiming?.(aiming);

    /**
     * Until the cursor gets to this menu, the menus on its way don't open on
     * hover.
     */
    setHeld(aiming);

    /**
     * When aiming stops and there's a pending close request,
     * proceed with closing the menu (if cursor is not inside content
     * and no child submenu is being aimed at).
     */
    if (
      !aiming &&
      pendingCloseRef.current &&
      !isInsideContentRef.current &&
      !isChildAimingRef.current
    ) {
      pendingCloseRef.current = false;
      setIsAnimatedOpen(false);

      closeTimerRef.current = setTimeout(() => {
        handleClose();
      }, animationDuration);
    }
  };

  const { isAiming, ref: contentRef } = useIsAiming<HTMLDivElement>({
    isEnabled: isOpen && mode === ContextMenuMode.HOVER,
    onChange: handleAimingChange,
    tolerance: aimingTolerance,
    idleTimeout: aimingIdleTimeout,
  });

  /**
   * Returns whether any child submenu is being aimed at.
   */
  const isChildAiming = () => isChildAimingRef.current;

  /**
   * Called by child submenus (via LevelProvider) when their aiming state changes.
   * Also triggers pending close when child aiming stops.
   */
  const handleChildAimingChange = (aiming: boolean) => {
    isChildAimingRef.current = aiming;

    if (
      !aiming &&
      pendingCloseRef.current &&
      !isInsideContentRef.current &&
      !isAiming()
    ) {
      pendingCloseRef.current = false;
      setIsAnimatedOpen(false);

      closeTimerRef.current = setTimeout(() => {
        handleClose();
      }, animationDuration);
    }
  };

  /**
   * Requests the close of the menu.
   */
  const requestClose = () => {
    clearTimers();

    /**
     * Reset skipAnimation for normal close (not because of another menu)
     * to ensure animation plays on timeout-based closure
     */
    setSkipAnimation(false);

    if (mode === ContextMenuMode.HOVER) {
      if (
        (isChildOpen && childMode === ContextMenuMode.CLICK) ||
        itemWithFocusedInput !== null
      ) {
        return;
      }

      /**
       * If cursor is inside content, close immediately
       */
      if (isInsideContent) {
        setIsAnimatedOpen(false);
        closeTimerRef.current = setTimeout(() => {
          handleClose();
        }, animationDuration);

        return;
      }

      /**
       * Mark that we have a pending close request.
       * If currently aiming, handleAimingChange will handle close when aiming stops.
       */
      pendingCloseRef.current = true;

      /**
       * If not currently aiming (own or child), proceed with close immediately.
       * Otherwise, handleAimingChange or handleChildAimingChange will handle it.
       */
      if (!isAiming() && !isChildAimingRef.current) {
        pendingCloseRef.current = false;
        setIsAnimatedOpen(false);

        closeTimerRef.current = setTimeout(() => {
          handleClose();
        }, animationDuration);
      }
    } else {
      handleClose();
    }
  };

  /**
   * Resets the focus restore prevention flag when menu opens.
   * We reset on open (not close) because Radix's FocusScope restores focus
   * asynchronously via setTimeout(0) on unmount. If we reset the flag on close,
   * it gets cleared before the async focus restoration fires, making
   * shouldPreventFocusRestore() return false when handleCloseAutoFocus is called.
   */
  useEffect(() => {
    if (isOpen) {
      shouldPreventFocusRestoreRef.current = false;
    }
  }, [isOpen]);

  /**
   * Handles the submenu open state change.
   */
  const handleSubmenuOpen = (value: boolean) => {
    setIsRootContentBlocked(value);
  };

  /**
   * Handles the open state change.
   */
  const handleOpenChange = (value: boolean) => {
    if (value) {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      /**
       * Cancel any pending close when opening
       */
      if (pendingCloseRef.current) {
        clearTimers();
        pendingCloseRef.current = false;
      }

      if (mode === ContextMenuMode.HOVER) {
        setIsAnimatedOpen(true);
      }

      setIsOpen(true);
      emitOpen(true);

      return;
    }

    /**
     * Don't immediately set isOpen to false in HOVER mode.
     * Let requestClose handle the state change after checking aiming.
     */
    if (mode === ContextMenuMode.HOVER) {
      requestClose();
    } else {
      handleClose();
    }
  };

  /**
   * The callback function to be called when the menu is opened by keyboard.
   */
  const onOpenByKeyboard = (value: boolean) => {
    setOpenedByKeyboard(value);
    handleOpenChange(value);
  };

  /**
   * Opens the menu in hover mode.
   * Keeps an open one from closing by canceling close timers.
   */
  const enterContent = () => {
    if (mode !== ContextMenuMode.HOVER) {
      return;
    }

    setOpenedByKeyboard(false);

    /**
     * Clear all timers and stop movement checking when entering content
     */
    clearTimers();
    pendingCloseRef.current = false;

    if (isOpen) {
      setIsInsideContent(true);
      isInsideContentRef.current = true;
      setIsAnimatedOpen(true);
    } else {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = null;
      }

      setIsAnimatedOpen(true);
      setIsOpen(true);
      emitOpen(true);
      setIsInsideContent(true);
      isInsideContentRef.current = true;
    }
  };

  enterContentRef.current = enterContent;

  /**
   * Handles entering the menu content area or its trigger.
   * A closed menu waits while the cursor is on its way to another one.
   */
  const handleContentEnter = () => {
    cancelWait();

    if (isOpen || mode !== ContextMenuMode.HOVER) {
      enterContent();

      return;
    }

    cancelWaitRef.current = waitForSiblings(triggerRef.current, () => {
      enterContentRef.current();
    });
  };

  /**
   * Handles leaving the menu content area.
   * Allows the menu to close in hover mode.
   */
  const handleContentLeave = () => {
    cancelWait();

    if (mode !== ContextMenuMode.HOVER) {
      return;
    }

    setOpenedByKeyboard(false);
    setIsInsideContent(false);
    isInsideContentRef.current = false;

    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }

    /**
     * When leaving content, if there's a pending close and not aiming,
     * proceed with close. If aiming, handleAimingChange will handle it.
     */
    if (pendingCloseRef.current && !isAiming() && !isChildAimingRef.current) {
      pendingCloseRef.current = false;
      setIsAnimatedOpen(false);

      closeTimerRef.current = setTimeout(() => {
        handleClose();
      }, animationDuration);
    }
  };

  /**
   * The callback function to be called when the menu is opened by child click.
   */
  const handleChildOpen = (
    value: boolean,
    childModeValue: ContextMenuModeType
  ) => {
    if (!value) {
      setIsRootContentBlocked(false);
    }

    setIsChildOpen(value);
    setChildMode(childModeValue);
  };

  /**
   * An unmounted menu has nothing to wait for.
   */
  useEffect(() => cancelWait, []);

  /**
   * Handles the hover close delay.
   */
  useEffect(() => {
    if (!isOpen || mode !== ContextMenuMode.HOVER) {
      return;
    }

    if (openedByKeyboard) {
      return;
    }

    if (isInsideContent) {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = null;
      }
    } else if (!hoverTimeoutRef.current) {
      hoverTimeoutRef.current = setTimeout(() => {
        requestClose();
      }, hoverCloseDelay);
    }
  }, [mode, isOpen, isInsideContent, hoverCloseDelay, openedByKeyboard]);

  /**
   * Handles the animated open state change.
   */
  useEffect(() => {
    onAnimatedOpen?.(isAnimatedOpen);
  }, [isAnimatedOpen]);

  /**
   * Collects all menu elements dynamically when needed.
   * This ensures we always have the latest menu elements including newly opened submenus.
   */
  const getMenuElements = (): HTMLElement[] => {
    const elements: HTMLElement[] = [];

    /**
     * Add root menu content
     */
    if (contentRef.current) {
      elements.push(contentRef.current);
    }

    /**
     * Add all submenu containers
     */
    const submenuContainers = Array.from(
      document.querySelectorAll<HTMLElement>('[data-menu-level]')
    );

    elements.push(...submenuContainers);

    return elements;
  };

  /**
   * Tracks focus changes and closes menu when focus moves outside.
   */
  useFocusChange({
    elements: isOpen ? [contentRef, triggerRef] : [],
    enabled: isOpen,
    onFocusOutside: (event) => {
      const focusedElement = event.target;

      if (!isOpen || focusedElement === document.body) {
        return;
      }

      /**
       * Get current menu elements dynamically to include newly opened submenus
       */
      const currentMenuElements = getMenuElements();

      /**
       * Check if focus is actually outside all menu elements
       */
      const isInsideAnyMenu = currentMenuElements.some((menuElement) => {
        if (!focusedElement) {
          return false;
        }

        return (
          menuElement === focusedElement || menuElement.contains(focusedElement)
        );
      });

      /**
       * Only close if focus is truly outside all menus
       */
      if (!isInsideAnyMenu) {
        /**
         * Create event object for onFocusOutside callback.
         * Allows preventing menu closure via preventDefault().
         */
        let isPrevented = false;
        const focusEvent = {
          target: focusedElement,
          preventDefault: () => {
            isPrevented = true;
          },
          get defaultPrevented() {
            return isPrevented;
          },
        };

        onFocusOutsideCallbackRef.current?.(focusEvent);

        if (isPrevented) {
          return;
        }

        /**
         * Prevent focus restoration when closing due to focus loss
         */
        closeMenuImmediately({ preventFocusRestore: true });
      }
    },
  });

  /**
   * Checks if focus restoration should be prevented.
   */
  const shouldPreventFocusRestore = () => {
    /**
     * The menu that has taken the place of this one holds the focus and would
     * close without it.
     */
    const isFocusInMenu = Boolean(
      document.activeElement?.closest('[role="menu"]')
    );

    return shouldPreventFocusRestoreRef.current || isFocusInMenu;
  };

  /**
   * Sets the callback for when focus moves outside the menu.
   */
  const setOnFocusOutside = (
    callback: ((event: FocusChangeEvent) => void) | undefined
  ) => {
    onFocusOutsideCallbackRef.current = callback;
  };

  const handleCloseMenuImmediately = (preventFocusRestore?: boolean) => {
    closeMenuImmediately({ preventFocusRestore });
  };

  return {
    isOpen,
    mode,
    onOpenChange: handleOpenChange,
    onOpenByKeyboard,
    triggerRef,
    contentRef,
    isAnimatedOpen,
    skipAnimation,
    animationDuration,
    hoverCloseDelay,
    closeMenuImmediately: handleCloseMenuImmediately,
    onContentEnter: handleContentEnter,
    onContentLeave: handleContentLeave,
    onChildOpen: handleChildOpen,
    onSubmenuOpen: handleSubmenuOpen,
    isRootContentBlocked,
    isChildOpen,
    itemWithFocusedInput,
    setItemWithFocusedInput,
    shouldPreventFocusRestore,
    setOnFocusOutside,
    isChildAiming,
    onChildAiming: handleChildAimingChange,
  };
};
