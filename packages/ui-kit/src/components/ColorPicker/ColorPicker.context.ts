import { createComponentContext } from '@ui-kit/lib/react/createComponentContext';

import type { HsvColor } from './color';

interface PickerColorContext {
  /**
   * Selected RGB color.
   */
  hex: string;
  /**
   * Coordinates of the shown color; they keep the hue of gray and black
   * and the saturation of black.
   */
  hsv: HsvColor;
  /**
   * Starts a user action: its first color is compared with the shown one.
   */
  begin: () => void;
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
   * Trigger node used as the popup anchor;
   * null — no trigger is mounted, as with inline controls.
   */
  anchor: HTMLElement | null;
  /**
   * Registers the current trigger node.
   */
  setAnchor: (node: HTMLElement | null) => void;
  /**
   * Flag, the popup is shown, in either mode.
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
}

export const [PickerColorProvider, usePickerColor] =
  createComponentContext<PickerColorContext>('ColorPicker');
export const [PickerPopupProvider, usePickerPopup] =
  createComponentContext<PickerPopupContext>('ColorPicker');

interface PickerContentContext {
  /**
   * Flag that the part renders inside `ColorPicker.Content`.
   */
  inContent: boolean;
}

export const [PickerContentProvider, usePickerContent] =
  createComponentContext<PickerContentContext>('ColorPicker', {
    inContent: false,
  });
