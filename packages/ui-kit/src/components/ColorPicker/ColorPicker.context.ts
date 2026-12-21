import { createContext } from 'react';

import { createComponentContext } from '@ui-kit/lib/react/createComponentContext';

import type { HsvColor } from './color';

interface PickerContext {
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
   * Records pointer activation for initial HEX focus.
   */
  pointerOpening: React.MutableRefObject<boolean>;
}

export const [PickerProvider, usePicker] =
  createComponentContext<PickerContext>('ColorPicker');
export const InPickerContent = createContext(false);
