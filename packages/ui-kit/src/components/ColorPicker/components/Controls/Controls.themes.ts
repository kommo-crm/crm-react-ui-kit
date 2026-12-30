type ColorPickerControlsThemeKey =
  | '--crm-ui-kit-color-picker-controls-spacing'
  | '--crm-ui-kit-color-picker-controls-range-marker-border-color'
  | '--crm-ui-kit-color-picker-controls-range-marker-box-shadow'
  | '--crm-ui-kit-color-picker-controls-range-size'
  | '--crm-ui-kit-color-picker-controls-range-border-radius'
  | '--crm-ui-kit-color-picker-controls-range-marker-size'
  | '--crm-ui-kit-color-picker-controls-range-marker-border-width'
  | '--crm-ui-kit-color-picker-controls-input-background-color'
  | '--crm-ui-kit-color-picker-controls-input-prefix-background-color'
  | '--crm-ui-kit-color-picker-controls-input-border-color'
  | '--crm-ui-kit-color-picker-controls-input-color'
  | '--crm-ui-kit-color-picker-controls-input-prefix-color'
  | '--crm-ui-kit-color-picker-controls-input-height'
  | '--crm-ui-kit-color-picker-controls-input-border-width'
  | '--crm-ui-kit-color-picker-controls-input-border-radius'
  | '--crm-ui-kit-color-picker-controls-input-prefix-width'
  | '--crm-ui-kit-color-picker-controls-input-padding-right'
  | '--crm-ui-kit-color-picker-controls-input-padding-left'
  | '--crm-ui-kit-color-picker-controls-input-prefix-font'
  | '--crm-ui-kit-color-picker-controls-input-prefix-font-size'
  | '--crm-ui-kit-color-picker-controls-input-prefix-font-weight'
  | '--crm-ui-kit-color-picker-controls-input-prefix-line-height'
  | '--crm-ui-kit-color-picker-controls-input-font'
  | '--crm-ui-kit-color-picker-controls-input-font-size'
  | '--crm-ui-kit-color-picker-controls-input-font-weight'
  | '--crm-ui-kit-color-picker-controls-input-line-height'
  | '--crm-ui-kit-color-picker-controls-input-focus-visible-outline-color'
  | '--crm-ui-kit-color-picker-controls-input-focus-visible-outline-style'
  | '--crm-ui-kit-color-picker-controls-input-focus-visible-outline-width'
  | '--crm-ui-kit-color-picker-controls-input-focus-visible-outline-offset'
  | '--crm-ui-kit-color-picker-controls-hue-slider-marker-background-color'
  | '--crm-ui-kit-color-picker-controls-hue-slider-width'
  | '--crm-ui-kit-color-picker-controls-hue-slider-track-width'
  | '--crm-ui-kit-color-picker-controls-hue-slider-track-border-radius'
  | '--crm-ui-kit-color-picker-controls-hue-slider-marker-width'
  | '--crm-ui-kit-color-picker-controls-hue-slider-marker-height'
  | '--crm-ui-kit-color-picker-controls-hue-slider-marker-offset'
  | '--crm-ui-kit-color-picker-controls-hue-slider-track-background-image';

export type ColorPickerControlsThemeType = {
  [K in ColorPickerControlsThemeKey]: string;
};

export const ColorPickerControlsTheme: ColorPickerControlsThemeType = {
  '--crm-ui-kit-color-picker-controls-spacing': '10px',
  '--crm-ui-kit-color-picker-controls-range-marker-border-color':
    'var(--crm-ui-kit-color-white)',
  '--crm-ui-kit-color-picker-controls-range-marker-box-shadow':
    'inset 0 0 0 1px var(--crm-ui-kit-color-black)',
  '--crm-ui-kit-color-picker-controls-range-size': '156px',
  '--crm-ui-kit-color-picker-controls-range-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-color-picker-controls-range-marker-size': '13px',
  '--crm-ui-kit-color-picker-controls-range-marker-border-width': '1px',
  '--crm-ui-kit-color-picker-controls-input-background-color':
    'var(--crm-ui-kit-palette-background-secondary-100)',
  '--crm-ui-kit-color-picker-controls-input-prefix-background-color':
    'var(--crm-ui-kit-palette-background-secondary-500)',
  '--crm-ui-kit-color-picker-controls-input-border-color':
    'var(--crm-ui-kit-palette-border-primary)',
  '--crm-ui-kit-color-picker-controls-input-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-color-picker-controls-input-prefix-color':
    'var(--crm-ui-kit-palette-text-secondary-dark)',
  '--crm-ui-kit-color-picker-controls-input-height': '36px',
  '--crm-ui-kit-color-picker-controls-input-border-width': '1px',
  '--crm-ui-kit-color-picker-controls-input-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-color-picker-controls-input-prefix-width': '40px',
  '--crm-ui-kit-color-picker-controls-input-padding-right': '8px',
  '--crm-ui-kit-color-picker-controls-input-padding-left': '8px',
  '--crm-ui-kit-color-picker-controls-input-prefix-font': 'Arial, sans-serif',
  '--crm-ui-kit-color-picker-controls-input-prefix-font-size': '22px',
  '--crm-ui-kit-color-picker-controls-input-prefix-font-weight': '700',
  '--crm-ui-kit-color-picker-controls-input-prefix-line-height': '35px',
  '--crm-ui-kit-color-picker-controls-input-font': '"PT Sans", sans-serif',
  '--crm-ui-kit-color-picker-controls-input-font-size': '15px',
  '--crm-ui-kit-color-picker-controls-input-font-weight': '400',
  '--crm-ui-kit-color-picker-controls-input-line-height': '20px',
  '--crm-ui-kit-color-picker-controls-input-focus-visible-outline-color':
    'currentColor',
  '--crm-ui-kit-color-picker-controls-input-focus-visible-outline-style':
    'var(--crm-ui-kit-palette-focus-visible-outline-style)',
  '--crm-ui-kit-color-picker-controls-input-focus-visible-outline-width':
    'var(--crm-ui-kit-palette-focus-visible-outline-width)',
  '--crm-ui-kit-color-picker-controls-input-focus-visible-outline-offset':
    '-3px',
  '--crm-ui-kit-color-picker-controls-hue-slider-marker-background-color':
    'var(--crm-ui-kit-palette-text-secondary-dark)',
  '--crm-ui-kit-color-picker-controls-hue-slider-width': '26px',
  '--crm-ui-kit-color-picker-controls-hue-slider-track-width': '10px',
  '--crm-ui-kit-color-picker-controls-hue-slider-track-border-radius': '24px',
  '--crm-ui-kit-color-picker-controls-hue-slider-marker-width': '7px',
  '--crm-ui-kit-color-picker-controls-hue-slider-marker-height': '12px',
  '--crm-ui-kit-color-picker-controls-hue-slider-marker-offset': '1px',
  '--crm-ui-kit-color-picker-controls-hue-slider-track-background-image':
    'linear-gradient(to bottom, #ff0008 0%, #ff00eb 17%, #0e00ff 33%, #00edff 49%, #00ff00 68%, #fffe00 83%, #ff0800 100%)',
};
