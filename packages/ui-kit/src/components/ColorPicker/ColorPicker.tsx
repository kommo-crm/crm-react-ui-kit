import React, {
  forwardRef,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { fromHex, normalizeHex, toHex } from './color';
import { PickerProvider } from './ColorPicker.context';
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
  const pointerOpening = useRef(false);

  useLayoutEffect(() => {
    lastColor.current = hsv;
  }, [hsv]);

  const select = (next: typeof hsv) => {
    setSelection(next);
    const nextHex = toHex(next);

    if (nextHex !== hex) {
      onChange?.(nextHex);
    }
  };

  const requestOpen = (next: boolean) => {
    if (next === open) {
      return;
    }

    if (!next) {
      pointerOpening.current = false;
    }

    if (!controlsOpen) {
      setLocalOpen(next);
    }

    onOpen?.(next);
  };

  return (
    <PickerProvider
      hex={hex}
      hsv={hsv}
      select={select}
      anchor={anchor}
      setAnchor={setAnchor}
      open={open}
      requestOpen={requestOpen}
      panelId={contentId ?? generatedId}
      setContentId={setContentId}
      themeClass={themeClass}
      pointerOpening={pointerOpening}
    >
      <div {...rest} ref={ref} className={cx(s.root, themeClass, className)}>
        {children}
      </div>
    </PickerProvider>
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
