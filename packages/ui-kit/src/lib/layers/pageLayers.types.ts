export type LayerCloseReason = 'escape' | 'outside';

export interface LayerRegistration {
  /**
   * Element that opened the layer.
   */
  trigger: HTMLElement;
  /**
   * Root element of the portalled panel.
   */
  surface: HTMLElement;
  /**
   * Called when this layer receives a dismissal request.
   */
  requestClose: (reason: LayerCloseReason) => void;
}

export interface Layer extends LayerRegistration {
  /**
   * Identifies this opening within the document.
   */
  id: number;
  /**
   * ID of the layer containing the trigger, or null for a root layer.
   */
  parentId: number | null;
}

export interface LayerPress {
  /**
   * Layer open at pointerdown, or undefined if the stack was empty.
   */
  id?: number;
  /**
   * Whether the press started on the trigger or surface.
   */
  inside: boolean;
}

export interface PageLayerRegistry {
  /**
   * Registers an opening and returns its cleanup function.
   */
  register: (entry: LayerRegistration) => () => void;
  /**
   * Replaces the trigger in place. Optional for registries created by the v1 prototype.
   */
  updateTrigger?: (surface: HTMLElement, trigger: HTMLElement) => void;
  /**
   * Returns the open layers in stacking order.
   */
  snapshot: () => readonly Layer[];
  /**
   * Subscribes to changes and returns the unsubscribe function.
   */
  subscribe: (observer: () => void) => () => void;
}

export type PageLayerDocument<Key extends symbol> = Document &
  Partial<Record<Key, PageLayerRegistry>>;
