import React, {
  Suspense,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import {
  type OverlayView,
  type SharedOverlay as SharedOverlayType,
  SharedOverlayContext,
} from '../../CoreModal.sharedOverlay';

import { OverlayNode } from '../Overlay/OverlayNode';

import { type SharedOverlayProps } from './SharedOverlay.props';

type El = HTMLDivElement;

const getCssAnimation = (node: El | null) => {
  return node
    ?.getAnimations?.()
    .find((animation) => animation instanceof CSSAnimation);
};

/**
 * Animations that never end, such as the one of the spinner.
 */
const getEndlessAnimations = (node: El) => {
  return (
    node.getAnimations?.({ subtree: true }).filter(({ effect }) => {
      return effect?.getComputedTiming().endTime === Infinity;
    }) ?? []
  );
};

/**
 * Keeps one overlay on the screen while the loader gives way to the window, so
 * neither the overlay nor the spinner on it starts over.
 */
export const SharedOverlay = (props: SharedOverlayProps) => {
  const { loader, children } = props;

  const [node, setNode] = useState<El | null>(null);
  const [view, setView] = useState<OverlayView | null>(null);
  const [isLeft, setIsLeft] = useState(false);

  const nodeRef = useRef<El | null>(null);

  /**
   * Entry animation of the overlay and the time of its start.
   */
  const animationRef = useRef<Animation>();
  const startTimeRef = useRef<Animation['startTime']>(null);

  /**
   * Modal that is going to draw in the overlay. It is chosen during the render:
   * of several windows that open at once only the first one gets the overlay.
   */
  const joinedIdRef = useRef<string | null>(null);

  /**
   * Modal that draws in the overlay now.
   */
  const ownerIdRef = useRef<string | null>(null);

  const overlayRef = useCallback((nextNode: El | null) => {
    nodeRef.current = nextNode;
    setNode(nextNode);
  }, []);

  /**
   * New styles or a new place of the overlay cancel its animation, and then the
   * start is lost.
   */
  const saveStartTime = useCallback(() => {
    startTimeRef.current =
      animationRef.current?.startTime ?? startTimeRef.current;
  }, []);

  /**
   * The overlay is already on the screen, so its new entry animation goes on from
   * the same moment.
   */
  const continueAnimation = useCallback(() => {
    const animation = getCssAnimation(nodeRef.current);

    animationRef.current = animation;

    if (animation && startTimeRef.current !== null) {
      animation.startTime = startTimeRef.current;
    }
  }, []);

  const raise = useCallback(() => {
    const overlay = nodeRef.current;

    if (!overlay?.nextSibling) {
      return;
    }

    const startTimes = getEndlessAnimations(overlay).map(
      ({ startTime }) => startTime
    );

    saveStartTime();
    document.body.append(overlay);
    continueAnimation();

    getEndlessAnimations(overlay).forEach((animation, index) => {
      const startTime = startTimes[index];

      /**
       * The animation was already playing. The one that is about to start has no
       * start time yet, and setting `null` would pause it for good.
       */
      if (startTime) {
        animation.startTime = startTime;
      }
    });
  }, [saveStartTime, continueAnimation]);

  const update = useCallback(
    (modalId: string, nextView: OverlayView) => {
      joinedIdRef.current = modalId;
      ownerIdRef.current = modalId;
      saveStartTime();
      setView(nextView);
    },
    [saveStartTime]
  );

  const leave = useCallback((modalId: string) => {
    if (joinedIdRef.current === modalId) {
      joinedIdRef.current = null;
    }

    if (ownerIdRef.current === modalId) {
      ownerIdRef.current = null;
      setIsLeft(true);
    }
  }, []);

  /**
   * The window mounts its overlay in the render that follows the removal of the
   * loader. If nobody has taken the overlay by then, it isn't needed any more.
   */
  useLayoutEffect(() => {
    if (!isLeft) {
      return;
    }

    setIsLeft(false);

    if (ownerIdRef.current === null) {
      joinedIdRef.current = null;
      setView(null);
    }
  }, [isLeft]);

  /**
   * An overlay that opens or closes starts from the beginning.
   */
  useLayoutEffect(() => {
    startTimeRef.current = null;
  }, [view?.isOpen]);

  /**
   * A window with other styles has an entry animation of its own.
   */
  useLayoutEffect(() => {
    continueAnimation();
  }, [view?.isOpen, view?.className, continueAnimation]);

  const loaderOverlay = useMemo<SharedOverlayType>(() => {
    const join = (modalId: string) => {
      joinedIdRef.current = modalId;

      return true;
    };

    return { node, join, raise, update, leave };
  }, [node, raise, update, leave]);

  const windowOverlay = useMemo<SharedOverlayType>(() => {
    /**
     * Without the loader on the screen the window draws an overlay of its own:
     * waiting for this one would put it above the windows that stand after it in
     * the tree and open together with it.
     */
    const join = (modalId: string) => {
      if (nodeRef.current && joinedIdRef.current === null) {
        joinedIdRef.current = modalId;
      }

      return joinedIdRef.current === modalId;
    };

    return { node, join, raise, update, leave };
  }, [node, raise, update, leave]);

  return (
    <>
      <Suspense
        fallback={
          <SharedOverlayContext.Provider value={loaderOverlay}>
            {loader}
          </SharedOverlayContext.Provider>
        }
      >
        <SharedOverlayContext.Provider value={windowOverlay}>
          {children}
        </SharedOverlayContext.Provider>
      </Suspense>

      {view
        ? createPortal(
            <OverlayNode {...view} ref={overlayRef} />,
            document.body
          )
        : null}
    </>
  );
};
