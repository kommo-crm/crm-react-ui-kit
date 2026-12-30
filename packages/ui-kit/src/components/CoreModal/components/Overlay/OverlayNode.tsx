import React, { forwardRef, type ReactNode } from 'react';

import { type CoreModalOverlayProps } from './Overlay.props';

/**
 * A closing modal doesn't respond to clicks and keys: they go to what lies
 * below. React 18 has no `inert` prop in its types, but passes the attribute.
 */
const CLOSING_PROPS = { inert: '' };

export interface OverlayNodeProps extends CoreModalOverlayProps {
  isOpen: boolean;
  /**
   * Stands on the overlay while there is no window to show.
   */
  loader?: ReactNode;
}

type El = HTMLDivElement;

export const OverlayNode = forwardRef<El, OverlayNodeProps>((props, ref) => {
  const { isOpen, loader, style, children, ...rest } = props;

  return (
    <div
      {...rest}
      {...(isOpen ? undefined : CLOSING_PROPS)}
      ref={ref}
      style={isOpen ? style : { ...style, pointerEvents: 'none' }}
      data-state={isOpen ? 'open' : 'closed'}
      data-crm-ui-kit-modal-overlay=""
    >
      {isOpen ? loader : null}
      {children}
    </div>
  );
});

OverlayNode.displayName = 'CoreModal.Overlay.Node';
