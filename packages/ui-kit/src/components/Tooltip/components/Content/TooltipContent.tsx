import React, { forwardRef, useEffect } from 'react';
import { Content as RadixTooltipContent } from '@radix-ui/react-tooltip';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useTooltipRootContext } from '../../Tooltip.context';

import type { TooltipContentProps } from './Content.props';

import s from './TooltipContent.module.css';

const DISPLAY_NAME = 'Tooltip.Content';

export const Content = forwardRef<HTMLDivElement, TooltipContentProps>(
  (props, ref) => {
    const {
      theme,
      side = 'top',
      children,
      className,
      onClick,
      onMouseDown,
      onPointerDownCapture,
      ...rest
    } = props;

    const themeClassName = useThemeClassName(theme);

    const { isContentPointerDownRef } = useTooltipRootContext(DISPLAY_NAME);

    /**
     * A mouse press moves focus on `pointerdown`, a tap – after `pointerup`,
     * so the flag of a tap stays until the blur of the trigger.
     */
    useEffect(() => {
      const handlePressEnd = (event: PointerEvent) => {
        if (event.pointerType !== 'touch') {
          isContentPointerDownRef.current = false;
        }
      };

      document.addEventListener('pointerup', handlePressEnd, true);
      document.addEventListener('pointercancel', handlePressEnd, true);

      return () => {
        document.removeEventListener('pointerup', handlePressEnd, true);
        document.removeEventListener('pointercancel', handlePressEnd, true);
        isContentPointerDownRef.current = false;
      };
    }, [isContentPointerDownRef]);

    return (
      <RadixTooltipContent
        {...rest}
        ref={ref}
        side={side}
        align="center"
        sideOffset={2}
        avoidCollisions
        collisionPadding={8}
        sticky="partial"
        className={cx(s.content, themeClassName, className)}
        /**
         * `theme.css` swaps palette tokens to their inverse values inside it
         */
        data-crm-ui-kit-surface="inverse"
        /**
         * React events bubble through the portal to the parents of the trigger:
         * a click on the tooltip would select the menu item around the trigger,
         * and a press – the tab. Pointer events are left alone: `document`
         * listeners need them to finish a drag or to detect an outside press.
         */
        onClick={(event) => {
          event.stopPropagation();
          onClick?.(event);
        }}
        onMouseDown={(event) => {
          event.stopPropagation();
          onMouseDown?.(event);
        }}
        onPointerDownCapture={(event) => {
          onPointerDownCapture?.(event);
          isContentPointerDownRef.current = true;
        }}
      >
        {children}
      </RadixTooltipContent>
    );
  }
);

Content.displayName = DISPLAY_NAME;
