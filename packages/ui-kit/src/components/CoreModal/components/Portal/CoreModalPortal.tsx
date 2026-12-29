import React, { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { useCoreModalContext } from '../../CoreModal.context';

import { type CoreModalPortalProps } from './Portal.props';

const DISPLAY_NAME = 'CoreModal.Portal';

/**
 * Mounts the children only after the layout effect. When two modals open in
 * the same update, React runs the effects of the nested one first, and without
 * the delay it would end up below its parent in the layer stack.
 */
const MountedPortal = (props: CoreModalPortalProps) => {
  const { children } = props;

  const [isReady, setIsReady] = useState(false);

  useLayoutEffect(() => {
    setIsReady(true);
  }, []);

  return isReady ? createPortal(children, document.body) : null;
};

export const Portal = (props: CoreModalPortalProps) => {
  const { isPresent } = useCoreModalContext(DISPLAY_NAME);

  return isPresent ? <MountedPortal {...props} /> : null;
};

Portal.displayName = DISPLAY_NAME;
