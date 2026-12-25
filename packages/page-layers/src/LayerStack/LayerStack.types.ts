export interface LayerHandle {
  /**
   * Whether the layer was on top when `event` started. Without `event`,
   * whether it is on top now. Pass the native event from every handler:
   * a layer above may already be closed by the same key press.
   */
  isTopLayer: (event?: Event) => boolean;
  /**
   * Removes the layer. Repeated calls do nothing.
   */
  remove: () => void;
}

/**
 * Different versions of the package work with the same entry, so the format is
 * only extended with optional fields.
 */
export interface LayerEntry {
  /**
   * Set while the exit animation plays. Such a layer is skipped: the one below
   * is already on top.
   */
  isClosing?: boolean;
}

export interface LayerStackState {
  /**
   * Layers from bottom to top.
   */
  layers: Map<HTMLElement, LayerEntry>;
}
