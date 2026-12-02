import React, { forwardRef, useContext } from 'react';
import cx from 'classnames';

import { Text } from '@ui-kit/components/Text';

import {
  DataListItemContext,
  DataListRootContext,
} from '../../DataList.context';
import { DataListInvalidTextTheme } from '../../DataList.themes';
import { type PolymorphicTag } from '../../DataList.utils';

import { type ValueProps } from './Value.props';

import s from './Value.module.css';

type El = HTMLElement;

export const Value = forwardRef<El, ValueProps>((props, ref) => {
  const { className = '', children, ...rest } = props;

  const { as } = useContext(DataListRootContext);
  const item = useContext(DataListItemContext);

  const hasError = Boolean(
    item?.isInvalid && item.shouldShowErrorTooltip && item.invalidDescription
  );

  const Tag = (as === 'dl' ? 'dd' : 'div') as unknown as PolymorphicTag;

  return (
    <Tag ref={ref} className={cx(s.value, className)} {...rest}>
      {children}
      {hasError && (
        <div id={item?.errorId} role="alert" className={s.error}>
          <Text size="m" theme={DataListInvalidTextTheme}>
            {item?.invalidDescription}
          </Text>
        </div>
      )}
    </Tag>
  );
});

Value.displayName = 'DataList.Value';
