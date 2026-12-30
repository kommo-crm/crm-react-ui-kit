import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { Text } from '@ui-kit/components/Text';

import { useItemContext } from '../Item/Item.context';

import { type TermProps } from './Term.props';
import { type DataListTermThemeType, TermTextTheme } from './Term.themes';

import s from './DataListTerm.module.css';

type El = HTMLElement;

const DISPLAY_NAME = 'DataList.Term';

export const Term = forwardRef<El, TermProps>((props, ref) => {
  const { className, theme, asChild = false, children, ...rest } = props;

  const themeClassName = useThemeClassName<DataListTermThemeType>(theme);

  const { isDisabled } = useItemContext(DISPLAY_NAME);

  return (
    <Text
      ref={ref}
      as={asChild ? Slot : 'dt'}
      className={cx(
        s.term,
        isDisabled && s.disabled,
        themeClassName,
        className
      )}
      size="l"
      theme={TermTextTheme}
      isEllipsis
      title={typeof children === 'string' ? children : undefined}
      {...rest}
    >
      {children}
    </Text>
  );
});

Term.displayName = DISPLAY_NAME;
