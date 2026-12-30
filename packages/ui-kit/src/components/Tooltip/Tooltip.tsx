import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Provider as RadixTooltipProvider,
  Root as RadixTooltipRoot,
} from '@radix-ui/react-tooltip';

import { type TooltipRootProps } from './Tooltip.props';
import { DISPLAY_NAME, TooltipRootProvider } from './Tooltip.context';

import { Trigger } from './components/Trigger';
import { Portal } from './components/Portal';
import { Content } from './components/Content';
import { Arrow } from './components/Arrow';

const TooltipRoot = (props: TooltipRootProps) => {
  const {
    children,
    isOpen,
    isDefaultOpen = false,
    onOpenChange,
    isDisabled = false,
  } = props;

  const { current: isControlled } = useRef(isOpen !== undefined);

  const [innerOpen, setInnerOpen] = useState(isDefaultOpen && !isDisabled);

  const open = isControlled ? Boolean(isOpen) : !isDisabled && innerOpen;

  /**
   * Without the reset the tooltip would open by itself once `isDisabled` is
   * removed.
   */
  useEffect(() => {
    if (!isDisabled || !innerOpen) {
      return;
    }

    setInnerOpen(false);

    if (!isControlled) {
      onOpenChange?.(false);
    }
  }, [isDisabled, innerOpen, isControlled, onOpenChange]);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next && isDisabled) {
        return;
      }

      if (!isControlled) {
        setInnerOpen(next);
      }

      onOpenChange?.(next);
    },
    [isDisabled, isControlled, onOpenChange]
  );

  const isContentPointerDownRef = useRef(false);

  return (
    /**
     * Radix Root throws without a provider; Radix's default delay is 700 ms
     */
    <RadixTooltipProvider delayDuration={0}>
      <TooltipRootProvider
        isOpen={open}
        isDisabled={isDisabled}
        isControlled={isControlled}
        onOpenChange={handleOpenChange}
        isContentPointerDownRef={isContentPointerDownRef}
      >
        <RadixTooltipRoot open={open} onOpenChange={handleOpenChange}>
          {children}
        </RadixTooltipRoot>
      </TooltipRootProvider>
    </RadixTooltipProvider>
  );
};

TooltipRoot.displayName = DISPLAY_NAME;

export const Tooltip = Object.assign(TooltipRoot, {
  Root: TooltipRoot,
  Trigger,
  Portal,
  Content,
  Arrow,
});
