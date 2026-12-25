import { type LayerHandle } from '../../LayerStack/index.js';

/**
 * Calls `onEscape` when Escape is pressed while the layer is on top and
 * nothing inside of it has used the key.
 *
 * Returns the function that stops watching.
 */
export const watchEscape = (
  layer: LayerHandle,
  onEscape: (event: KeyboardEvent) => void
): (() => void) => {
  const handleKeyDown = (event: KeyboardEvent) => {
    /**
     * A held key repeats: it would close layer by layer. During composition
     * the key belongs to the input method.
     */
    const isOwnPress =
      event.key === 'Escape' && !event.repeat && !event.isComposing;

    if (isOwnPress && !event.defaultPrevented && layer.isTopLayer(event)) {
      onEscape(event);
    }
  };

  document.addEventListener('keydown', handleKeyDown);

  return () => document.removeEventListener('keydown', handleKeyDown);
};
