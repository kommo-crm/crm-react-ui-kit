import React, { forwardRef } from 'react';

import { ModalOverlay } from './ModalOverlay';

import { type CoreModalOverlayProps } from './Overlay.props';

const DISPLAY_NAME = 'CoreModal.Overlay';

type El = HTMLDivElement;

export const Overlay = forwardRef<El, CoreModalOverlayProps>((props, ref) => {
  return <ModalOverlay {...props} ref={ref} />;
});

Overlay.displayName = DISPLAY_NAME;
