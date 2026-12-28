export type ModalChangeReason = 'close' | 'escape' | 'overlay-click';

export interface ModalChangeDetails {
  /**
   * What made the modal ask for the change.
   */
  reason: ModalChangeReason;
}

interface CoreModalRootBaseProps {
  /**
   * Parts of the modal.
   */
  children: React.ReactNode;
}

export interface ControlledCoreModalRootProps extends CoreModalRootBaseProps {
  /**
   * Whether the modal is open, when the parent stores it (controlled mode).
   */
  isOpen: boolean;
  /**
   * In controlled mode, called with `false` when the modal asks to close it. The
   * modal stays as it is until `isOpen` changes.
   */
  onOpenChange: (isOpen: boolean, details: ModalChangeDetails) => void;
  /**
   * Not allowed together with `isOpen`.
   */
  isDefaultOpen?: never;
}

export interface UncontrolledCoreModalRootProps extends CoreModalRootBaseProps {
  /**
   * Whether the modal is open on the first render, when it stores the state
   * itself (uncontrolled mode). To open it again, change `key`.
   * @default false
   */
  isDefaultOpen?: boolean;
  /**
   * In uncontrolled mode, called with `false` when the modal closes itself.
   */
  onOpenChange?: ControlledCoreModalRootProps['onOpenChange'];
  /**
   * Not allowed together with `isDefaultOpen`.
   */
  isOpen?: never;
}

/**
 * The mode is chosen on mount and does not change while the modal is mounted.
 */
export type CoreModalRootProps =
  | ControlledCoreModalRootProps
  | UncontrolledCoreModalRootProps;
