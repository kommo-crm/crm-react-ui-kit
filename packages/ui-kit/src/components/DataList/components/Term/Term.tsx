import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { Text } from '@ui-kit/components/Text';

import { type TermProps } from './Term.props';
import { TermTextTheme } from './Term.themes';

import s from './Term.module.css';

type El = HTMLElement;

export const Term = forwardRef<El, TermProps>((props, ref) => {
  const { className, asChild = false, children, ...rest } = props;

  return (
    <Text
      ref={ref}
      as={asChild ? Slot : 'dt'}
      className={cx(s.term, className)}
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

Term.displayName = 'DataList.Term';
