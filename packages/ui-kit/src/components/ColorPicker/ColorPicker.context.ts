import { createContext } from 'react';

import { createComponentContext } from '@ui-kit/lib/react/createComponentContext';

import type { HsvColor } from './color';

interface PickerColorContext {
  /**
   * Selected RGB color.
   */
  hex: string;
  /**
   * Coordinates retained for achromatic colors.
   */
  hsv: HsvColor;
  /**
   * Applies coordinates selected by the user.
   */
  select: (color: HsvColor) => void;
}

/**
 * Popup state kept apart from the color:
 * dragging a control does not re-render the trigger and the popup.
 */
interface PickerPopupContext {
  /**
   * Trigger node used as the popup anchor.
   */
  anchor: HTMLElement | null;
  /**
   * Registers the current trigger node.
   */
  setAnchor: (node: HTMLElement | null) => void;
  /**
   * Actual visibility, including controlled state.
   */
  open: boolean;
  /**
   * Requests a visibility change from the owner.
   */
  requestOpen: (open: boolean) => void;
  /**
   * Identifies the popup from its trigger.
   */
  panelId: string;
  /**
   * Registers the consumer-supplied panel id.
   */
  setContentId: (id: string | undefined) => void;
  /**
   * Theme class applied across portals.
   */
  themeClass: string;
  /**
   * Flag, the last input on the page came from a pointer, not the keyboard.
   */
  pointerInput: React.MutableRefObject<boolean>;
}

export const [PickerColorProvider, usePickerColor] =
  createComponentContext<PickerColorContext>('ColorPicker');
export const [PickerPopupProvider, usePickerPopup] =
  createComponentContext<PickerPopupContext>('ColorPicker');
export const InPickerContent = createContext(false);
