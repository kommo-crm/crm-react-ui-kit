import { createUpdateEvent } from '../lib/createUpdateEvent.js';

const { emit, subscribe } = createUpdateEvent('page-layers:page-change');

/**
 * Has to be called by the application when the user goes to another page of it
 * without a reload. Everything that belongs to the previous page closes itself.
 */
export const emitPageChange = (): void => {
  emit();
};

/**
 * Calls `onPageChange` on every change of the page. Returns the function that
 * stops it.
 */
export const subscribeToPageChange = (
  onPageChange: () => void
): (() => void) => {
  return subscribe(onPageChange);
};
