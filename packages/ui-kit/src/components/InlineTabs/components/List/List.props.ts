import type React from 'react';

import type { TabPlacement, TabProps } from '../Tab/Tab.props';

import type { InlineTabsListThemeType } from './List.themes';

export interface ListProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: InlineTabsListThemeType;
  /**
   * `InlineTabs.Tab` elements and one required `InlineTabs.OverflowButton`.
   * They must be direct children; fragments, arrays and conditions are fine.
   * Other children are rendered in their place, but no width is reserved for
   * them.
   */
  children?: React.ReactNode;
}

export interface ListPlacementContextProps {
  /**
   * Where the tabs below are rendered; absent outside the list.
   */
  placement?: TabPlacement;
}

export interface ListOverflowContextProps {
  /**
   * Tab elements that did not fit into the panel, in tab order.
   */
  hiddenTabs: React.ReactElement<TabProps>[];
  /**
   * Ref of the overflow button, measured by the layout.
   */
  overflowRef: React.RefObject<HTMLButtonElement>;
  /**
   * Whether the overflow button stands for the selected tab: that tab is
   * hidden, and the menu that marks it is closed.
   */
  isSelected: boolean;
  /**
   * Reports the open state of the overflow menu.
   */
  onOpenChange: (isOpen: boolean) => void;
  /**
   * Reports the unmount of the menu item of a tab.
   */
  onMenuItemUnmount: (value: TabProps['value']) => void;
  /**
   * Callback on the removal of the overflow button while focus is on it or in
   * its menu.
   */
  onFocusLoss: () => void;
}
