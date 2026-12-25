import { type RefObject } from 'react';

import { type SiblingHandle } from '../../Siblings/index.js';

export interface SiblingCloseOptions {
  isOpen: boolean;
  /**
   * Button or field the component is opened from.
   */
  openerRef: RefObject<Element>;
  /**
   * Called when another connected component opens from the same place. This one
   * has to be closed here.
   */
  onSiblingOpen: () => void;
}

export type SiblingCloseResult = Pick<SiblingHandle, 'setHeld'>;
