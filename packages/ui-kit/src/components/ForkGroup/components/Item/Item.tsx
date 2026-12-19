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

            if (!event.defaultPrevented && !isDisabled) {
              setIsTouched(true);
            }
          }}
          onTouchEnd={(event) => {
            if (event.targetTouches.length === 0) {
              setIsTouched(false);
            }

            onTouchEnd?.(event);
          }}
          onTouchCancel={(event) => {
            setIsTouched(false);
            onTouchCancel?.(event);
          }}
        />
      </li>
    );
  }
);

Item.displayName = 'ForkGroup.Item';
