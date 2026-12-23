import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { fromHex, normalizeHex, toHex } from './color';
import { trackInput } from './inputModality';
import {
  PickerColorProvider,
  PickerPopupProvider,
} from './ColorPicker.context';
import type { ColorPickerProps } from './ColorPicker.props';
import { Content } from './components/Content/Content';
import { Controls } from './components/Controls/Controls';
import { Trigger } from './components/Trigger/Trigger';

import s from './ColorPicker.styles';

const Root = forwardRef<HTMLDivElement, ColorPickerProps>((props, ref) => {
  const {
    theme,
    value,
    defaultValue = '#ffffff',
    onChange,
    isOpen,
    isDefaultOpen = false,
    onOpenChange,
    className,
    children,
    ...rest
  } = props;
  const themeClass = useThemeClassName(theme);
  const generatedId = useId();
  const [contentId, setContentId] = useState<string>();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [localOpen, setLocalOpen] = useState(isDefaultOpen);
  const controlsOpen = useRef(isOpen !== undefined).current;
  const controlsColor = useRef(value !== undefined).current;
  const open = controlsOpen ? Boolean(isOpen) : localOpen;
  const [selection, setSelection] = useState(() =>
    fromHex(normalizeHex(value ?? defaultValue))
  );
  const selectionHex = toHex(selection);
  const hex = controlsColor ? normalizeHex(value ?? '') : selectionHex;
  const lastColor = useRef(selection);
  /**
   * Flag, the owner has not passed another value since the last selection:
   * an older selection with the same RGB would bring back stale coordinates.
   */
  const selectionIsShown = useRef(true);
  const hsv =
    hex === selectionHex && selectionIsShown.current
      ? selection
      : fromHex(hex, lastColor.current);

  useLayoutEffect(() => {
    lastColor.current = hsv;
  }, [hsv]);
  const shown = useRef({ hsv, hex });

  useEffect(() => {
    if (anchor) {
      trackInput(anchor.ownerDocument);
    }
  }, [anchor]);

  const renderedHex = useRef(hex);

  useLayoutEffect(() => {
    /**
     * Takes the owner's value only when it changes: an owner that keeps its
     * value would otherwise reset the comparison and get each color again.
     */
    if (renderedHex.current !== hex) {
      renderedHex.current = hex;
      shown.current = { hsv, hex };

      /**
       * Only a selection sets the flag back: an owner that returns to the
       * selected RGB keeps its own coordinates on the next renders too.
       */
      if (hex !== selectionHex) {
        selectionIsShown.current = false;
      }
    }
  });

  const begin = () => {
    /**
     * Forgets a color the owner rejected:
     * picking it again in a new action reports it again.
     */
    shown.current = { hsv, hex };
  };

  const select = (next: typeof hsv) => {
    /**
     * Compares with the last selection, not with this render: several pointer
     * moves may arrive before React renders the previous one.
     */
    const last = shown.current;

    if (
      next.hue === last.hsv.hue &&
      next.saturation === last.hsv.saturation &&
      next.brightness === last.hsv.brightness
    ) {
      return;
    }

    const nextHex = toHex(next);

    shown.current = { hsv: next, hex: nextHex };
    selectionIsShown.current = true;
    setSelection(next);

    if (nextHex !== last.hex) {
      onChange?.(nextHex);
    }
  };

  const requestOpen = useCallback(
    (next: boolean) => {
      if (next === open) {
        return;
      }

      if (!controlsOpen) {
        setLocalOpen(next);
      }

      onOpenChange?.(next);
    },
    [open, controlsOpen, onOpenChange]
  );

  return (
    <PickerPopupProvider
      anchor={anchor}
      setAnchor={setAnchor}
      open={open}
      requestOpen={requestOpen}
      panelId={contentId ?? generatedId}
      setContentId={setContentId}
      themeClass={themeClass}
    >
      <PickerColorProvider hex={hex} hsv={hsv} begin={begin} select={select}>
        <div {...rest} ref={ref} className={cx(s.root, themeClass, className)}>
          {children}
        </div>
      </PickerColorProvider>
    </PickerPopupProvider>
  );
});

Root.displayName = 'ColorPicker';

export const ColorPicker = Object.assign(Root, {
  Trigger,
  Content,
  Controls,
});
