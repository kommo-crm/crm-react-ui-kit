import React, { createElement, forwardRef, useContext } from 'react';
import cx from 'classnames';

import { Text, TextInheritColorTheme } from '@ui-kit/components/Text';

import {
  DataListItemContext,
  DataListRootContext,
} from '../../DataList.context';
import { getTag } from '../../DataList.utils';

import { type TermProps } from './Term.props';

import s from './Term.module.css';

type El = HTMLElement;

export const Term = forwardRef<El, TermProps>((props, ref) => {
  const { className = '', htmlFor, title, children, ...rest } = props;

  const { as } = useContext(DataListRootContext);
  const item = useContext(DataListItemContext);

  const textTitle =
    title ?? (typeof children === 'string' ? children : undefined);

  /**
   * `htmlFor` is not an attribute of `Text` (a span), so it is passed
   * through a spread together with the `label` tag.
   */
  const labelProps = htmlFor ? { as: 'label' as const, htmlFor } : {};

  return createElement(
    getTag(as, 'dt'),
    {
      ref,
      className: cx(
        s.term,
        {
          [s.term_invalid]: item?.isInvalid,
          [s.term_disabled]: item?.isDisabled,
        },
        className
      ),
      ...rest,
    },
    <Text
      size="l"
      theme={TextInheritColorTheme}
      isEllipsis
      className={s.term_text}
      title={textTitle}
      {...labelProps}
    >
      {children}
    </Text>
  );
});

Term.displayName = 'DataList.Term';
