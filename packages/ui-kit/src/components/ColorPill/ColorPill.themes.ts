type ColorPillThemeKey =
  | '--crm-ui-kit-color-pill-dark-color'
  | '--crm-ui-kit-color-pill-light-color'
  | '--crm-ui-kit-color-pill-height'
  | '--crm-ui-kit-color-pill-padding'
  | '--crm-ui-kit-color-pill-font'
  | '--crm-ui-kit-color-pill-font-size'
  | '--crm-ui-kit-color-pill-line-height'
  | '--crm-ui-kit-color-pill-font-weight'
  | '--crm-ui-kit-color-pill-border-radius';

export type ColorPillThemeType = {
  [K in ColorPillThemeKey]: string;
};

const ColorPillBaseValues: Omit<
  ColorPillThemeType,
  '--crm-ui-kit-color-pill-height'
> = {
  /**
   * The dark and the light text: the kit picks one by the brightness of the
   * background. Not palette variables: a status color is the same in both
   * appearances, and so is its text.
   */
  '--crm-ui-kit-color-pill-dark-color': 'var(--crm-ui-kit-color-onyx)',
  '--crm-ui-kit-color-pill-light-color': 'var(--crm-ui-kit-color-white)',
  '--crm-ui-kit-color-pill-padding': '0 6px',
  '--crm-ui-kit-color-pill-font': 'PT Sans',
  '--crm-ui-kit-color-pill-font-size': '13px',
  '--crm-ui-kit-color-pill-line-height': '15px',
  '--crm-ui-kit-color-pill-font-weight': '400',
  '--crm-ui-kit-color-pill-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
};

export const ColorPillPrimaryTheme: ColorPillThemeType = {
  ...ColorPillBaseValues,
  '--crm-ui-kit-color-pill-height': '24px',
};

export const ColorPillPrimarySmallTheme: ColorPillThemeType = {
  ...ColorPillBaseValues,
  '--crm-ui-kit-color-pill-height': '18px',
};
