import React, { useLayoutEffect } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { ContextMenu } from '../../../../../ContextMenu';

import { type MenuItemProps } from './MenuItem.props';

import s from './InlineTabsMenuItem.module.css';

/**
 * Item of the overflow menu with a hidden tab.
 */
export const MenuItem = (props: MenuItemProps) => {
  const { tab, isSelected, onSelect, onUnmount } = props;

  const { value, theme } = tab.props;

  const themeClassName = useThemeClassName(theme);

  useLayoutEffect(() => () => onUnmount(value), [value, onUnmount]);

  return (
    <ContextMenu.Item
      className={cx(s.menuItem, themeClassName)}
      data-selected={isSelected ? '' : undefined}
      aria-current={isSelected || undefined}
      data-value={value}
      onSelect={() => onSelect(value)}
    >
      {tab}
    </ContextMenu.Item>
  );
};

MenuItem.displayName = 'InlineTabs.MenuItem';
