import React, { useLayoutEffect } from 'react';

import { type FocusLossGuardProps } from './FocusLossGuard.props';

/**
 * Tells about the removal of its children in advance. The cleanup of a layout
 * effect of their parent runs before React removes them; after that,
 * `document.activeElement` is already body.
 */
export const FocusLossGuard = (props: FocusLossGuardProps) => {
  const { children, onBeforeRemove } = props;

  useLayoutEffect(() => () => onBeforeRemove(), [onBeforeRemove]);

  return <>{children}</>;
};

FocusLossGuard.displayName = 'InlineTabs.FocusLossGuard';
