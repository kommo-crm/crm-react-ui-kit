import React, { forwardRef, useMemo } from 'react';
import {
  Root as RadixTabsRoot,
  type TabsProps as RadixTabsProps,
} from '@radix-ui/react-tabs';
import cx from 'classnames';

import { useControllableState } from './hooks';

import { type InlineTabsProps } from './InlineTabs.props';
import { InlineTabsContext } from './InlineTabs.context';

import { List } from './components/List';
import { Tab } from './components/Tab';
import { TabLabel } from './components/TabLabel';
import { TabMenuIcon } from './components/TabMenuIcon';
import { OverflowButton } from './components/OverflowButton';
import { Content } from './components/Content';

import s from './InlineTabs.module.css';

type El = HTMLDivElement;

/**
 * Radix needs a string to stay controlled. An empty one does not fit: it is a
 * valid value of a tab.
 */
const NO_VALUE = '\0';

const InlineTabsRoot = forwardRef<El, InlineTabsProps>((props, ref) => {
  const {
    className,
    value: valueProp,
    defaultValue,
    onChange,
    dir,
    children,
    ...rest
  } = props;

  const [value, handleValueChange] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
  });

  const context = useMemo(
    () => ({
      value,
      select: handleValueChange,
    }),
    [value, handleValueChange]
  );

  /**
   * Radix is always controlled so that a click on a hybrid tab (controlled
   * mode, `value` unchanged) never moves the selection by itself.
   */
  return (
    <InlineTabsContext.Provider value={context}>
      <RadixTabsRoot
        ref={ref}
        className={cx(s.inlineTabs, className)}
        {...rest}
        dir={dir as RadixTabsProps['dir']}
        value={value ?? NO_VALUE}
        onValueChange={handleValueChange}
        activationMode="manual"
        orientation="horizontal"
      >
        {children}
      </RadixTabsRoot>
    </InlineTabsContext.Provider>
  );
});

InlineTabsRoot.displayName = 'InlineTabs';

export const InlineTabs = Object.assign(InlineTabsRoot, {
  /**
   * Root of the tabs, the same component as `InlineTabs`.
   */
  Root: InlineTabsRoot,
  /**
   * Row of the tabs.
   */
  List,
  /**
   * Tab of the row, declared inside `List`.
   */
  Tab,
  /**
   * Label of a tab, truncated with an ellipsis.
   */
  TabLabel,
  /**
   * Icon of a tab shown only in the overflow menu.
   */
  TabMenuIcon,
  /**
   * Button at the end of the row with the menu of the hidden tabs, declared
   * inside `List`.
   */
  OverflowButton,
  /**
   * Panel of a tab.
   */
  Content,
});
