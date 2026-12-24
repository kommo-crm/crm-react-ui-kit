import React from 'react';

import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import {
  ColorPill,
  ColorPillPrimarySmallTheme,
  ColorPillPrimaryTheme,
  type ColorPillProps,
  type ColorPillThemeType,
} from '..';

const LONG_TEXT_ES = 'Esperando la confirmación del cliente';
const LONG_TEXT_PT = 'Solicitação de orçamento em andamento';
const LONG_WORD = 'Otorrinolaringologista';

/**
 * Color of the first example in the design.
 */
const DEFAULT_COLOR = '#98CBFF';

/**
 * Stages of the examples in the design.
 */
const STAGE_COLORS: Array<[string, string]> = [
  ['ColorPill', DEFAULT_COLOR],
  ['Contract discussion', '#FFCE5A'],
  ['Initial contact', '#FFF000'],
  ['Closed - won', '#87F2C0'],
  ['Paid', '#CCFF66'],
  ['Draft', '#F2F3F4'],
];

/**
 * Backgrounds of every kind the text color is chosen for.
 */
const TEXT_COLORS: Array<[string, string]> = [
  ['Light hex', '#FFCE5A'],
  ['Dark hex', '#CE3942'],
  ['Dark rgb', 'rgb(15 34 49)'],
  ['Variable', 'var(--crm-ui-kit-palette-background-primary)'],
  ['Mix', 'color-mix(in srgb, #0F2231 80%, white)'],
  ['Semi-transparent', 'rgba(0, 0, 0, 0.5)'],
  ['Invalid', 'CE3942'],
  ['Empty', ''],
];

const THEMES = {
  ColorPillPrimaryTheme,
  ColorPillPrimarySmallTheme,
};

/**
 * Background of the frame under the pill, as in the examples of the design.
 */
const FIELD_STYLE: React.CSSProperties = {
  padding: 8,
  background: 'var(--crm-ui-kit-palette-background-primary-disabled)',
};

const NARROW_FIELD_STYLE: React.CSSProperties = {
  ...FIELD_STYLE,
  width: 120,
};

const ROW_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
};

const STRETCHED_STYLE: React.CSSProperties = { width: '100%' };

/**
 * Props of the `span` pill: Playwright passes a plain object of one shape.
 */
export type ColorPillTestProps = Partial<
  Omit<Extract<ColorPillProps, { as?: 'span' }>, 'as' | 'disabled'>
> & { as?: 'span' | 'button'; disabled?: boolean };

interface ColorPillPlaygroundProps
  extends ComponentPlaygroundProps<ColorPillTestProps> {
  /**
   * Theme of every pill of the item.
   */
  theme: ColorPillThemeType;
}

interface ColorPillStageColorsPlaygroundProps
  extends ComponentPlaygroundProps<ColorPillTestProps> {
  /**
   * Theme that the stage colors are laid over. A name, not the object:
   * Playwright copies the props of a mounted component.
   */
  themeName: keyof typeof THEMES;
}

export const ColorPillPlaygroundItem = ({
  appearance,
  props,
  theme,
}: ColorPillPlaygroundProps) => (
  <ComponentPlayground<ColorPillTestProps>
    appearance={appearance}
    props={props}
  >
    {({ children = 'ColorPill', backgroundColor = DEFAULT_COLOR, ...p }) => (
      <div style={FIELD_STYLE}>
        <ColorPill
          {...(p as ColorPillProps)}
          theme={theme}
          backgroundColor={backgroundColor}
          data-testid="color-pill"
        >
          {children}
        </ColorPill>
      </div>
    )}
  </ComponentPlayground>
);

export const ColorPillStageColorsPlaygroundItem = ({
  appearance,
  props,
  themeName,
}: ColorPillStageColorsPlaygroundProps) => (
  <ComponentPlayground<ColorPillTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={{ ...FIELD_STYLE, ...ROW_STYLE }}>
        {STAGE_COLORS.map(([name, color]) => (
          <ColorPill
            key={name}
            {...(p as ColorPillProps)}
            theme={THEMES[themeName]}
            backgroundColor={color}
            data-testid="color-pill"
          >
            {name}
          </ColorPill>
        ))}
      </div>
    )}
  </ComponentPlayground>
);

export const ColorPillEllipsisPlaygroundItem = ({
  appearance,
  props,
  theme,
}: ColorPillPlaygroundProps) => (
  <ComponentPlayground<ColorPillTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={NARROW_FIELD_STYLE}>
        <ColorPill
          {...(p as ColorPillProps)}
          theme={theme}
          backgroundColor={DEFAULT_COLOR}
          data-testid="color-pill"
        >
          {LONG_TEXT_ES}
        </ColorPill>
        <ColorPill
          {...(p as ColorPillProps)}
          theme={theme}
          backgroundColor={DEFAULT_COLOR}
          data-testid="color-pill"
        >
          {LONG_WORD}
        </ColorPill>

        <div style={{ ...ROW_STYLE, marginTop: 4 }}>
          <ColorPill
            {...(p as ColorPillProps)}
            theme={theme}
            backgroundColor={DEFAULT_COLOR}
            data-testid="color-pill"
          >
            {LONG_WORD}
          </ColorPill>
          <ColorPill
            {...(p as ColorPillProps)}
            theme={theme}
            backgroundColor={DEFAULT_COLOR}
            data-testid="color-pill"
          >
            {LONG_TEXT_PT}
          </ColorPill>
        </div>
      </div>
    )}
  </ComponentPlayground>
);

export const ColorPillStretchedPlaygroundItem = ({
  appearance,
  props,
  theme,
}: ColorPillPlaygroundProps) => (
  <ComponentPlayground<ColorPillTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={NARROW_FIELD_STYLE}>
        <ColorPill
          {...(p as ColorPillProps)}
          theme={theme}
          backgroundColor={DEFAULT_COLOR}
          style={STRETCHED_STYLE}
          data-testid="color-pill"
        >
          ColorPill
        </ColorPill>
      </div>
    )}
  </ComponentPlayground>
);

/**
 * An empty and a filled pill in one line of text.
 */
export const ColorPillTextLinePlaygroundItem = ({
  appearance,
  props,
  theme,
}: ColorPillPlaygroundProps) => (
  <ComponentPlayground<ColorPillTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={FIELD_STYLE}>
        {['', 'ColorPill'].map((name) => (
          <ColorPill
            key={name}
            {...(p as ColorPillProps)}
            theme={theme}
            backgroundColor={DEFAULT_COLOR}
            data-testid="color-pill"
          >
            {name}
          </ColorPill>
        ))}
      </div>
    )}
  </ComponentPlayground>
);

export const ColorPillTextColorsPlaygroundItem = ({
  appearance,
  props,
  theme,
}: ColorPillPlaygroundProps) => (
  <ComponentPlayground<ColorPillTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={{ ...FIELD_STYLE, ...ROW_STYLE, flexWrap: 'wrap' }}>
        {TEXT_COLORS.map(([name, color]) => (
          <ColorPill
            key={name}
            {...(p as ColorPillProps)}
            theme={theme}
            backgroundColor={color}
            data-testid="color-pill"
          >
            {name}
          </ColorPill>
        ))}
      </div>
    )}
  </ComponentPlayground>
);
