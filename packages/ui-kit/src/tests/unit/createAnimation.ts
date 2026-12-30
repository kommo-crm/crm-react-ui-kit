/**
 * Animation of a node: jsdom has none. It plays until the test sends the event
 * `finish` or `cancel`.
 */
export const createAnimation = (endTime = 300) => {
  return Object.assign(new EventTarget(), {
    playState: 'running',
    effect: { getComputedTiming: () => ({ endTime }) },
  }) as unknown as Animation;
};
