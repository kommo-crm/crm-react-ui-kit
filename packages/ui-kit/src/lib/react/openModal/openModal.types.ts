import { type Ref } from 'react';

/**
 * Settles when the modal is closed, without waiting for the exit animation.
 */
export interface OpenedModal<Result = void> extends Promise<Result> {
  /**
   * Closes the modal from the code.
   */
  close: () => void;
}

/**
 * Props of the component that draws a modal opened by a method.
 */
export interface ModalHostProps<Result = void> {
  isOpen: boolean;
  /**
   * Goes to the dialog: its unmounting ends the life of the modal.
   */
  dialogRef: Ref<HTMLDivElement>;
  /**
   * Closes the modal and resolves the promise.
   */
  onClose: (result: Result) => void;
  /**
   * Closes the modal and rejects the promise.
   */
  onFail: (error: unknown) => void;
}
