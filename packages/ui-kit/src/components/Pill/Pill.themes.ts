type PillThemeKey =
  | '--crm-ui-kit-pill-color'
  | '--crm-ui-kit-pill-background-color'
  | '--crm-ui-kit-pill-background-opacity'
  | '--crm-ui-kit-pill-border-color'
  | '--crm-ui-kit-pill-focused-border-color'
  | '--crm-ui-kit-pill-invalid-border-color'
  | '--crm-ui-kit-pill-height'
  | '--crm-ui-kit-pill-padding'
  | '--crm-ui-kit-pill-font'
  | '--crm-ui-kit-pill-font-size'
  | '--crm-ui-kit-pill-line-height'
  | '--crm-ui-kit-pill-font-weight'
  | '--crm-ui-kit-pill-border-width'
  | '--crm-ui-kit-pill-border-radius'
  | '--crm-ui-kit-pill-disabled-opacity';

export type PillThemeType = {
  [K in PillThemeKey]: string;
};

const PillBaseValues: Omit<
  PillThemeType,
  | '--crm-ui-kit-pill-height'
  | '--crm-ui-kit-pill-padding'
  | '--crm-ui-kit-pill-font-size'
  | '--crm-ui-kit-pill-line-height'
> = {
  '--crm-ui-kit-pill-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-pill-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-pill-background-opacity': '0.3',
  '--crm-ui-kit-pill-border-color': 'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-pill-focused-border-color':
    'var(--crm-ui-kit-color-deep-cerulean)',
  '--crm-ui-kit-pill-invalid-border-color':
    'var(--crm-ui-kit-palette-border-error)',
  '--crm-ui-kit-pill-font': 'PT Sans',
  '--crm-ui-kit-pill-font-weight': '400',
  '--crm-ui-kit-pill-border-width': '1px',
  '--crm-ui-kit-pill-border-radius': 'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-pill-disabled-opacity': '0.4',
};

export const PillPrimaryTheme: PillThemeType = {
  ...PillBaseValues,
  '--crm-ui-kit-pill-height': '24px',
  '--crm-ui-kit-pill-padding': '1px 5px',
  '--crm-ui-kit-pill-font-size': '15px',
  '--crm-ui-kit-pill-line-height': '20px',
};

export const PillPrimarySmallTheme: PillThemeType = {
  ...PillBaseValues,
  '--crm-ui-kit-pill-height': '20px',
  '--crm-ui-kit-pill-padding': '0 5px',
  '--crm-ui-kit-pill-font-size': '13px',
  '--crm-ui-kit-pill-line-height': '18px',
};
