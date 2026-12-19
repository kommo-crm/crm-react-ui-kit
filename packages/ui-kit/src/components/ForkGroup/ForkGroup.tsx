import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import type { ForkGroupProps } from './ForkGroup.props';
import { Item } from './components/Item';
import { Icon } from './components/Icon';
import { Title } from './components/Title';
import { Description } from './components/Description';

import s from './ForkGroup.module.css';

const ForkGroupRoot = forwardRef<HTMLUListElement, ForkGroupProps>(
  ({ theme, className, ...rest }, ref) => {
    const themeClassName = useThemeClassName(theme);

    return (
      <ul
        {...rest}
        ref={ref}
        className={cx(s.fork_group, themeClassName, className)}
      />
    );
  }
);

ForkGroupRoot.displayName = 'ForkGroup';

export const ForkGroup = Object.assign(ForkGroupRoot, {
  /**
   * An independently activatable action card.
   */
  Item,
  /**
   * Decorative graphic beside the text.
   */
  Icon,
  /**
   * Action label with an optional badge.
   */
  Title,
  /**
   * Supporting text below the action label.
   */
  Description,
});
