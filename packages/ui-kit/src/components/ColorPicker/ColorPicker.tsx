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
import {
  PickerColorProvider,
  PickerPopupProvider,
} from './ColorPicker.context';
import type { ColorPickerProps } from './ColorPicker.props';
import { Content } from './components/Content/Content';
import { HexInput } from './components/HexInput/HexInput';
import { HueSlider } from './components/HueSlider/HueSlider';
import { Range } from './components/Range/Range';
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
    onOpen,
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
  const hsv =
    hex === selectionHex ? selection : fromHex(hex, lastColor.current);
  const pointerInput = useRef(false);

  useLayoutEffect(() => {
    lastColor.current = hsv;
  }, [hsv]);
  const shown = useRef({ hsv, hex });

  useEffect(() => {
    const doc = anchor?.ownerDocument;

    if (!doc) {
      return;
    }

    /**
     * Tracks the last input of the page, as :focus-visible does: the owner may
     * open the popup later, after a rejected click or from its own control.
     */
    const onPointer = () => {
      pointerInput.current = true;
    };

    const onKey = () => {
      pointerInput.current = false;
    };

    doc.addEventListener('pointerdown', onPointer, true);
    doc.addEventListener('keydown', onKey, true);

    return () => {
      doc.removeEventListener('pointerdown', onPointer, true);
      doc.removeEventListener('keydown', onKey, true);
    };
  }, [anchor]);

  useLayoutEffect(() => {
    shown.current = { hsv, hex };
  });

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

      onOpen?.(next);
    },
    [open, controlsOpen, onOpen]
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
      pointerInput={pointerInput}
    >
      <PickerColorProvider hex={hex} hsv={hsv} select={select}>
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
  Range,
  HexInput,
  HueSlider,
});
