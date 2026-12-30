import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { DISPLAY_NAME, ItemProvider } from './Item.context';
import { type ItemProps } from './Item.props';
import { type DataListItemThemeType } from './Item.themes';

import s from './DataListItem.module.css';

type El = HTMLDivElement;

export const Item = forwardRef<El, ItemProps>((props, ref) => {
  const {
    className,
    theme,
    isDisabled = false,
    asChild = false,
    children,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<DataListItemThemeType>(theme);

  const Component = asChild ? Slot : 'div';

  return (
    <ItemProvider isDisabled={isDisabled}>
      <Component
        ref={ref}
        className={cx(s.item, themeClassName, className)}
        data-disabled={isDisabled ? '' : undefined}
        {...rest}
      >
        {children}
      </Component>
    </ItemProvider>
  );
});

Item.displayName = DISPLAY_NAME;
