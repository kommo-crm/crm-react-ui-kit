import React, { forwardRef, useLayoutEffect, useMemo } from 'react';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useCoreModalContext } from '../../CoreModal.context';

import { type CoreModalOverlayProps } from './Overlay.props';

const DISPLAY_NAME = 'CoreModal.Overlay';

type El = HTMLDivElement;

/**
 * A closing modal doesn't respond to clicks and keys: they go to what lies
 * below. React 18 has no `inert` prop in its types, but passes the attribute.
 */
const CLOSING_PROPS = { inert: '' };

export const Overlay = forwardRef<El, CoreModalOverlayProps>((props, ref) => {
  const { style, ...rest } = props;

  const { isOpen, overlayNode, loaderShownAtRef, setOverlayNode } =
    useCoreModalContext(DISPLAY_NAME);

  const mergedRef = useMemo(
    () => mergeRefs(setOverlayNode, ref),
    [setOverlayNode, ref]
  );

  /**
   * The overlay of the loader is already visible, so the entry animation goes
   * on from the same place instead of starting over.
   */
  useLayoutEffect(() => {
    const shownAt = loaderShownAtRef?.current;

    if (!overlayNode || !loaderShownAtRef || !shownAt) {
      return;
    }

    loaderShownAtRef.current = null;

    overlayNode.getAnimations?.().forEach((animation) => {
      animation.currentTime = performance.now() - shownAt;
    });
  }, [overlayNode, loaderShownAtRef]);

  return (
    <div
      {...rest}
      {...(isOpen ? undefined : CLOSING_PROPS)}
      ref={mergedRef}
      style={isOpen ? style : { ...style, pointerEvents: 'none' }}
      data-state={isOpen ? 'open' : 'closed'}
      data-crm-ui-kit-modal-overlay=""
    />
  );
});

Overlay.displayName = DISPLAY_NAME;
