import { type RefObject, useLayoutEffect, useState } from 'react';

/**
 * Resolves when the animation is over or cancelled, for example by
 * `display: none`. The promise `finished` tells the same, but after it Chromium
 * keeps the removed nodes of the animation in memory.
 */
const waitForEnd = (animation: Animation) => {
  return new Promise<void>((resolve) => {
    animation.addEventListener('finish', () => resolve());
    animation.addEventListener('cancel', () => resolve());
  });
};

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
     * An endless animation would keep the modal mounted forever. So would the one
     * that is already over and only holds its last frame.
     */
    .filter(({ playState, effect }) => {
      return (
        playState !== 'finished' &&
        effect?.getComputedTiming().endTime !== Infinity
      );
    });

  if (animations.length === 0) {
    return null;
  }

  return Promise.all(animations.map(waitForEnd));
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
