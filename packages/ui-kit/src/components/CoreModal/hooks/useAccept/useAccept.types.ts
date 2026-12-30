import { type KeyboardEvent } from 'react';

export interface AcceptResult {
  /**
   * Whether the promise of the action has not settled yet.
   */
  isAccepting: boolean;
  /**
   * Handler of the main button.
   */
  onAcceptClick: () => void;
  /**
   * Handler of the dialog: Enter presses the main button while no other element
   * of the window is focused.
   */
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}
