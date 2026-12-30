import React from 'react';

import '@ui-kit/stylesheets/theme.css';

import { ContextMenu, ContextMenuPrimaryTheme } from '..';
import { ContextMenuMode } from '../ContextMenu.enums';

const NAMES = ['First', 'Second'];

/**
 * Menus next to each other that open on hover. At the edge of the page they would
 * be moved, so they stand away from it.
 */
export const ContextMenuSwitchPlayground = (props: {
  isRepositioningDisabled: boolean;
}) => (
  <div style={{ display: 'flex', gap: 200, padding: 100 }}>
    {NAMES.map((name) => (
      <ContextMenu.Root
        key={name}
        theme={ContextMenuPrimaryTheme}
        mode={ContextMenuMode.HOVER}
      >
        <ContextMenu.Trigger>{name}</ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Content
            disableRepositioning={props.isRepositioningDisabled}
            direction="right-down"
            aria-label={name}
          >
            <ContextMenu.Item>{`${name} item`}</ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    ))}
  </div>
);
