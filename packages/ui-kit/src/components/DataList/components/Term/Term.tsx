import React, { forwardRef, useContext } from 'react';
import cx from 'classnames';

import { Text, TextInheritColorTheme } from '@ui-kit/components/Text';

import {
  DataListItemContext,
  DataListRootContext,
} from '../../DataList.context';
import { withTermSizes, type PolymorphicTag } from '../../DataList.utils';

import { type TermProps } from './Term.props';

import s from './Term.module.css';

type El = HTMLElement;

export const Term = forwardRef<El, TermProps>((props, ref) => {
  const {
    className = '',
    style,
    htmlFor,
    title,
    width,
    minWidth,
    maxWidth,
    children,
    ...rest
  } = props;

  const { as } = useContext(DataListRootContext);
  const isInvalid = useContext(DataListItemContext)?.isInvalid ?? false;

  const Tag = (as === 'dl' ? 'dt' : 'div') as unknown as PolymorphicTag;

  const textTitle =
    title ?? (typeof children === 'string' ? children : undefined);

  const textProps: Record<string, unknown> = {
    as: htmlFor ? 'label' : 'span',
    htmlFor,
    title: textTitle,
  };

  return (
    <Tag
      ref={ref}
      className={cx(s.term, { [s.term_invalid]: isInvalid }, className)}
      style={withTermSizes(style, { width, minWidth, maxWidth })}
      {...rest}
    >
      <Text
        size="l"
        theme={TextInheritColorTheme}
        isEllipsis
        className={s.term_text}
        {...textProps}
      >
        {children}
      </Text>
    </Tag>
  );
});

Term.displayName = 'DataList.Term';
