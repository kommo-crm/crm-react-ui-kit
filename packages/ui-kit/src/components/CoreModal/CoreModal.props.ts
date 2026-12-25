export type ModalChangeReason = 'close' | 'escape' | 'overlay-click';

export interface ModalChangeDetails {
  /**
   * What made the modal ask for the change.
   */
  reason: ModalChangeReason;
}

export interface CoreModalRootProps {
  /**
   * Whether the modal is open.
   */
  isOpen: boolean;
  /**
   * Called with `false` when the modal asks to close it. The modal stays as it
   * is until `isOpen` changes.
   */
  onOpenChange: (isOpen: boolean, details: ModalChangeDetails) => void;
  /**
   * `CoreModal.Portal`.
   */
  children: React.ReactNode;
}
