/**
 * `className`, `ref` and the rest go to the `role="dialog"` node.
 */
export interface CoreModalDialogProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Closes the modal on Escape and on a click on the overlay. `Close` and the
   * cross work in any case.
   * @default true
   */
  isDismissEnabled?: boolean;
}
