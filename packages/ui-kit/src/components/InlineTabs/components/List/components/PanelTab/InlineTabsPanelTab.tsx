import React from 'react';
import { Trigger as RadixTabsTrigger } from '@radix-ui/react-tabs';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { ListPlacementProvider } from '../../List.context';

import { type PanelTabProps } from './PanelTab.props';

import s from './InlineTabsPanelTab.module.css';

/**
 * Tab in the panel. A tab in the menu keeps its hidden trigger: the panel of
 * a selected hidden tab is labelled by its trigger id.
 */
export const PanelTab = (props: PanelTabProps) => {
  const { tab, width, isHidden, tabRef } = props;

  const themeClassName = useThemeClassName(tab.props.theme);

  return (
    <ListPlacementProvider placement="panel">
      <RadixTabsTrigger
        ref={tabRef}
        asChild
        value={tab.props.value}
        className={cx(s.tab, themeClassName)}
        style={{ flexBasis: width }}
        hidden={isHidden}
        data-value={tab.props.value}
      >
        <div>{tab}</div>
      </RadixTabsTrigger>
    </ListPlacementProvider>
  );
};

PanelTab.displayName = 'InlineTabs.PanelTab';
