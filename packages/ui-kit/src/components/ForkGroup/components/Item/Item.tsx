import React, { forwardRef, useState } from 'react';
import cx from 'classnames';

import type { ItemProps } from './Item.props';

import s from './ForkGroupItem.module.css';

export const Item = forwardRef<HTMLButtonElement, ItemProps>(
  (
    {
      className,
      isDisabled = false,
      type = 'button',
      onTouchStart,
      onTouchEnd,
      onTouchCancel,
      ...rest
    },
    ref
  ) => {
    /**
     * Touch browsers may delay :active until release. Track contact for the
     * visual feedback while keeping activation and scrolling native.
     */
    const [isTouched, setIsTouched] = useState(false);

    const releaseTouch = (event: React.TouchEvent<HTMLButtonElement>) => {
      const button = event.currentTarget;
      const hasContact = Array.from(event.touches).some((touch) =>
        button.contains(touch.target as Node)
      );

      if (!hasContact) {
        setIsTouched(false);
      }
    };

    return (
      <li>
        <button
          {...rest}
          type={type}
          disabled={isDisabled}
          className={cx(
            s.item,
            isTouched && !isDisabled && s.touched,
            className
          )}
          ref={ref}
          onTouchStart={(event) => {
            onTouchStart?.(event);

            if (
              !event.defaultPrevented &&
              event.currentTarget.matches(':enabled')
            ) {
              setIsTouched(true);
            }
          }}
          onTouchEnd={(event) => {
            releaseTouch(event);
            onTouchEnd?.(event);
          }}
          onTouchCancel={(event) => {
            releaseTouch(event);
            onTouchCancel?.(event);
          }}
        />
      </li>
    );
  }
);

Item.displayName = 'ForkGroup.Item';
