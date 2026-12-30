import React, {
  forwardRef,
  useImperativeHandle,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useCoreModalContext } from '../../CoreModal.context';
import { type SharedOverlay } from '../../CoreModal.sharedOverlay';

import { OverlayNode, type OverlayNodeProps } from './OverlayNode';

const DISPLAY_NAME = 'CoreModal.Overlay';

type El = HTMLDivElement;

type ModalOverlayProps = Omit<OverlayNodeProps, 'isOpen'>;

interface JoinedOverlayProps extends ModalOverlayProps {
  sharedOverlay: SharedOverlay;
}

const OwnOverlay = forwardRef<El, ModalOverlayProps>((props, ref) => {
  const { isOpen, setOverlayNode } = useCoreModalContext(DISPLAY_NAME);

  const mergedRef = useMemo(
    () => mergeRefs(setOverlayNode, ref),
    [setOverlayNode, ref]
  );

  return <OverlayNode {...props} ref={mergedRef} isOpen={isOpen} />;
});

OwnOverlay.displayName = DISPLAY_NAME;

/**
 * Puts the state on the overlay in the same commit in which the window opens or
 * closes. The overlay itself is rendered again only after it, too late for the
 * effects of the window: the exit animation wouldn't be found, and an `inert`
 * overlay wouldn't let the focus in.
 */
const JoinedOverlayState = (props: { node: El; isOpen: boolean }) => {
  const { node, isOpen } = props;

  useLayoutEffect(() => {
    node.setAttribute('data-state', isOpen ? 'open' : 'closed');
    node.toggleAttribute('inert', !isOpen);
  }, [node, isOpen]);

  return null;
};

const JoinedOverlay = forwardRef<El, JoinedOverlayProps>((props, ref) => {
  const { sharedOverlay, children, ...rest } = props;
  const { node, raise, update, leave } = sharedOverlay;

  const { isOpen, modalId, setOverlayNode } = useCoreModalContext(DISPLAY_NAME);

  useImperativeHandle<El | null, El | null>(ref, () => node, [node]);

  /**
   * The modal goes on top of the layer stack, and its overlay has to do the same.
   * Only an insertion effect runs while React inserts the nodes: the overlays of
   * the modals that open together with this one keep the order of the tree.
   */
  useInsertionEffect(() => {
    raise();
  }, [node, raise]);

  useLayoutEffect(() => {
    setOverlayNode(node);

    return () => {
      setOverlayNode(null);
    };
  }, [node, setOverlayNode]);

  useLayoutEffect(() => {
    update(modalId, { ...rest, isOpen });
  });

  useLayoutEffect(() => {
    return () => {
      leave(modalId);
    };
  }, [modalId, leave]);

  return node
    ? createPortal(
        <>
          {/**
           * Stands before the window: effects of siblings run in order.
           */}
          <JoinedOverlayState node={node} isOpen={isOpen} />
          {children}
        </>,
        node
      )
    : null;
});

JoinedOverlay.displayName = DISPLAY_NAME;

/**
 * Overlay that can also show a loader. Inside `BaseModal.Suspense` the window
 * takes over the overlay of the loader instead of drawing one more.
 */
export const ModalOverlay = forwardRef<El, ModalOverlayProps>((props, ref) => {
  const { modalId, sharedOverlay } = useCoreModalContext(DISPLAY_NAME);

  /**
   * The answer is taken once: a window doesn't move to another overlay.
   */
  const isJoinedRef = useRef<boolean>();

  isJoinedRef.current ??= sharedOverlay?.join(modalId) ?? false;

  return sharedOverlay && isJoinedRef.current ? (
    <JoinedOverlay {...props} ref={ref} sharedOverlay={sharedOverlay} />
  ) : (
    <OwnOverlay {...props} ref={ref} />
  );
});

ModalOverlay.displayName = DISPLAY_NAME;
