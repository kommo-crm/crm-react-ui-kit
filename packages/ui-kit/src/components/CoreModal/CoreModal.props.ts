/**
 * `accept` is for the main button of a ready window, such as `ConfirmModal`.
 */
export type ModalChangeReason =
  | 'accept'
  | 'close'
  | 'escape'
  | 'overlay-click'
  | 'page-change';

export interface ModalChangeDetails {
  /**
   * What made the modal ask for the change.
   */
  reason: ModalChangeReason;
}

/**
 * Action of the main button of a ready window. While its promise is not settled,
 * the button shows a loader. With `false` or an error the window stays open.
 */
export type AcceptAction = () => void | boolean | Promise<unknown>;

interface CoreModalRootBaseProps {
  /**
   * Whether the modal asks to close it when the application goes to another
   * page. The application tells about it with `emitPageChange()` from
   * `@kommo-crm/page-layers/PageChange`.
   * @default true
   */
  isCloseOnPageChangeEnabled?: boolean;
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

/**
 * State of a ready window: it has parts of its own instead of the children.
 */
export type ReadyModalRootProps =
  | Omit<ControlledCoreModalRootProps, 'children'>
  | Omit<UncontrolledCoreModalRootProps, 'children'>;
