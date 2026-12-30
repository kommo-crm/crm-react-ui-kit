export interface SiblingOptions {
  /**
   * Button or field the component is opened from. Tells which layer it is
   * opened in. With `null` it counts as opened from the page.
   */
  opener: Element | null;
  /**
   * Called when another connected component opens from the same place. This one
   * has to be closed here.
   */
  onSiblingOpen: () => void;
}

export interface SiblingHandle {
  /**
   * With `true` the component holds its place: siblings that open through
   * `waitForSiblings()` wait. One that opens without the wait closes it.
   */
  setHeld: (isHeld: boolean) => void;
  /**
   * Has to be called on close. Repeated calls do nothing.
   */
  remove: () => void;
}

/**
 * Different versions of the package work with the same entry, so the format is
 * only extended with optional fields.
 */
export interface SiblingEntry {
  /**
   * Layer the component was opened in, `null` for the page itself.
   */
  parent: HTMLElement | null;
  opener?: Element | null;
  onSiblingOpen: () => void;
  isHeld?: boolean;
}

export interface SiblingsState {
  /**
   * Opened components, one entry for every `addSibling()`.
   */
  siblings: Set<SiblingEntry>;
  /**
   * Components closed a moment ago, see `REPLACE_DELAY`.
   */
  closedSiblings?: Set<SiblingEntry>;
}
