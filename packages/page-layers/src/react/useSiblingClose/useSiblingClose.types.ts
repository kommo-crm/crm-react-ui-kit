import { type RefObject } from 'react';

import {
  type SiblingHandle,
  type SiblingOptions,
} from '../../Siblings/index.js';

export interface SiblingCloseOptions
  extends Pick<SiblingOptions, 'onSiblingOpen'> {
  isOpen: boolean;
  /**
   * Button or field the component is opened from.
   */
  openerRef: RefObject<Element>;
}

export type SiblingCloseResult = Pick<SiblingHandle, 'setHeld'>;
