import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { Text } from '@ui-kit/components/Text';

import { useItemContext } from '../Item/Item.context';

import { type HintProps } from './Hint.props';
import { type DataListHintThemeType, HintTextTheme } from './Hint.themes';

import s from './DataListHint.module.css';

type El = HTMLElement;

const DISPLAY_NAME = 'DataList.Hint';

export const Hint = forwardRef<El, HintProps>((props, ref) => {
  const { className, theme, asChild = false, children, ...rest } = props;

  const themeClassName = useThemeClassName<DataListHintThemeType>(theme);

  const { isDisabled } = useItemContext(DISPLAY_NAME);

  return (
    <Text
      ref={ref}
      as={asChild ? Slot : 'dd'}
      className={cx(
        s.hint,
        isDisabled && s.disabled,
        themeClassName,
        className
      )}
      size="ms"
      theme={HintTextTheme}
      {...rest}
    >
      {children}
    </Text>
  );
});

Hint.displayName = DISPLAY_NAME;
