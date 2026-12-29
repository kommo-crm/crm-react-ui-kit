export interface ScrollLockEntry {
  element: HTMLElement;
}

export interface ScrollLockState {
  /**
   * Bans that are not lifted yet, one for every `lockScroll()`.
   */
  locks: Set<ScrollLockEntry>;
}
