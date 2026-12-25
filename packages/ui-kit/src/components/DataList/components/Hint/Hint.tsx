import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { Text } from '@ui-kit/components/Text';

import { type HintProps } from './Hint.props';
import { HintTextTheme } from './Hint.themes';

import s from './Hint.module.css';

type El = HTMLElement;

export const Hint = forwardRef<El, HintProps>((props, ref) => {
  const { className, asChild = false, children, ...rest } = props;

  return (
    <Text
      ref={ref}
      as={asChild ? Slot : 'dd'}
      className={cx(s.hint, className)}
      size="ms"
      theme={HintTextTheme}
      {...rest}
    >
      {children}
    </Text>
  );
});

Hint.displayName = 'DataList.Hint';
