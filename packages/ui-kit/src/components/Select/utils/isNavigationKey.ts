import { KeyboardKey } from '@ui-kit/lib/keyboard';

const NAVIGATION_KEYS = [
  KeyboardKey.ARROW_UP,
  KeyboardKey.ARROW_DOWN,
  KeyboardKey.ENTER,
] as const;

/**
 * Checks whether the field forwards the key to the options.
 */
export const isNavigationKey = (
  key: string
): key is (typeof NAVIGATION_KEYS)[number] =>
  NAVIGATION_KEYS.some((navigationKey) => navigationKey === key);
