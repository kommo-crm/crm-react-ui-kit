import React, { useRef, useState } from 'react';

import { useSiblingClose } from '@kommo-crm/page-layers/react';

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

/**
 * Closes as soon as the cursor leaves the button, the way tooltips do.
 */
const TooltipButton = () => {
  const [isOpen, setIsOpen] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleClose = () => setIsOpen(false);

  useSiblingClose({ isOpen, openerRef: buttonRef, onSiblingOpen: handleClose });

  return (
    <button
      ref={buttonRef}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={handleClose}
    >
      Tooltip
      {isOpen ? <span role="tooltip"> text</span> : null}
    </button>
  );
};

/**
 * A button with a tooltip and a menu, with a gap between them.
 */
export const ContextMenuAfterTooltipPlayground = () => (
  <div style={{ display: 'flex', gap: 40, padding: 100 }}>
    <TooltipButton />

    <ContextMenu.Root
      theme={ContextMenuPrimaryTheme}
      mode={ContextMenuMode.HOVER}
    >
      <ContextMenu.Trigger>Menu</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content direction="right-down" aria-label="Menu">
          <ContextMenu.Item>Menu item</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  </div>
);
