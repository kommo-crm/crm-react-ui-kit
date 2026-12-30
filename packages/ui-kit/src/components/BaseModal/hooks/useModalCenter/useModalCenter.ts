import { useBaseModalDialogContext } from '../../BaseModal.context';

const HOOK_NAME = 'useModalCenter';

/**
 * Returns the function that puts the window in the center once, for a window
 * with `isAutoCentered={false}`. The function never changes.
 *
 * Works in the content of `Dialog` of any window in the center of the screen:
 * `BaseModal`, `Modal` and those built on them. Called together with a change of
 * the state, it centers the window with the new content.
 */
export const useModalCenter = (): (() => void) => {
  const { center } = useBaseModalDialogContext(HOOK_NAME);

  return center;
};
