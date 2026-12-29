import React, { forwardRef, useLayoutEffect, useMemo, useState } from 'react';

import { lockScroll } from '@kommo-crm/page-layers/ScrollLock';
import {
  type DismissReason,
  useDismissableLayer,
  useFocusScope,
} from '@kommo-crm/page-layers/react';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useCoreModalContext } from '../../CoreModal.context';

import { type CoreModalDialogProps } from './Dialog.props';

import { useIsTopWindow } from './hooks';

const DISPLAY_NAME = 'CoreModal.Dialog';

type El = HTMLDivElement;

export const Dialog = forwardRef<El, CoreModalDialogProps>((props, ref) => {
  const {
    isDismissEnabled = true,
    onPointerDownCapture,
    onFocusCapture,
    ...rest
  } = props;

  const {
    isOpen,
    dialogRef,
    overlayNode,
    titleId,
    descriptionId,
    onCloseRequest,
  } = useCoreModalContext(DISPLAY_NAME);

  const [node, setNode] = useState<El | null>(null);

  const mergedRef = useMemo(
    () => mergeRefs<El>(setNode, dialogRef, ref),
    [dialogRef, ref]
  );

  const isTopWindow = useIsTopWindow(node);

  const handleDismiss = (reason: DismissReason) => {
    onCloseRequest(reason === 'escape' ? 'escape' : 'overlay-click');
  };

  const layerProps = useDismissableLayer(node, {
    isOpen,
    outsideElement: overlayNode,
    isDismissEnabled,
    onDismiss: handleDismiss,
  });

  const focusScopeProps = useFocusScope(node, { isOpen });

  useLayoutEffect(() => {
    return node && isOpen ? lockScroll(node) : undefined;
  }, [node, isOpen]);

  const handlePointerDownCapture = (e: React.PointerEvent<El>) => {
    layerProps.onPointerDownCapture?.(e);
    onPointerDownCapture?.(e);
  };

  const handleFocusCapture = (e: React.FocusEvent<El>) => {
    focusScopeProps.onFocusCapture?.(e);
    onFocusCapture?.(e);
  };

  return (
    <div
      role="dialog"
      tabIndex={-1}
      aria-modal={isTopWindow || undefined}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      {...rest}
      ref={mergedRef}
      data-state={isOpen ? 'open' : 'closed'}
      onPointerDownCapture={handlePointerDownCapture}
      onFocusCapture={handleFocusCapture}
    />
  );
});

Dialog.displayName = DISPLAY_NAME;
