import { type RefObject, useLayoutEffect, useState } from 'react';

/**
 * Returns a promise that resolves when the animations of the nodes are over, or
 * `null` when there is nothing to wait for. Animations of the descendants don't
 * count.
 */
const waitForAnimations = (nodes: (HTMLElement | null)[]) => {
  const animations = nodes
    /**
     * The method is missing in jsdom.
     */
    .reduce<Animation[]>(
      (result, node) => result.concat(node?.getAnimations?.() ?? []),
      []
    )
    /**
     * An endless animation would keep the modal mounted forever.
     */
    .filter((animation) => {
      return animation.effect?.getComputedTiming().endTime !== Infinity;
    });

  if (animations.length === 0) {
    return null;
  }

  /**
   * `finished` is rejected when the animation is cancelled, for example by
   * `display: none`.
   */
  return Promise.all(
    animations.map(({ finished }) => finished.catch(() => undefined))
  );
};

/**
 * Keeps the modal mounted while its exit animation plays.
 */
export const usePresence = (
  isOpen: boolean,
  overlayNode: HTMLElement | null,
  dialogRef: RefObject<HTMLElement>
) => {
  const [isMounted, setIsMounted] = useState(isOpen);

  useLayoutEffect(() => {
    if (isOpen) {
      setIsMounted(true);

      return;
    }

    let isActual = true;

    const unmount = () => {
      if (isActual) {
        setIsMounted(false);
      }
    };

    const exit = waitForAnimations([overlayNode, dialogRef.current]);

    if (exit) {
      void exit.then(unmount);
    } else {
      unmount();
    }

    return () => {
      isActual = false;
    };
  }, [isOpen, overlayNode, dialogRef]);

  return isOpen || isMounted;
};
