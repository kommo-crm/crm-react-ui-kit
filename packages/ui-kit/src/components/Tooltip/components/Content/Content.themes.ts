type TooltipContentThemeKey =
  | '--crm-ui-kit-tooltip-content-background-color'
  | '--crm-ui-kit-tooltip-content-color'
  | '--crm-ui-kit-tooltip-content-border-color'
  | '--crm-ui-kit-tooltip-content-box-shadow'
  | '--crm-ui-kit-tooltip-content-border-radius'
  | '--crm-ui-kit-tooltip-content-padding'
  | '--crm-ui-kit-tooltip-content-max-width'
  | '--crm-ui-kit-tooltip-content-font-size'
  | '--crm-ui-kit-tooltip-content-line-height'
  | '--crm-ui-kit-tooltip-content-font-weight'
  | '--crm-ui-kit-tooltip-content-z-index';

export type TooltipContentThemeType = {
  [K in TooltipContentThemeKey]: string;
};

export const TooltipContentTheme: TooltipContentThemeType = {
  '--crm-ui-kit-tooltip-content-background-color':
    'var(--crm-ui-kit-palette-background-secondary-inverse)',
  '--crm-ui-kit-tooltip-content-color':
    'var(--crm-ui-kit-palette-text-primary-inverse)',
  '--crm-ui-kit-tooltip-content-border-color':
    'var(--crm-ui-kit-palette-background-secondary-inverse)',
  '--crm-ui-kit-tooltip-content-box-shadow':
    'var(--crm-ui-kit-palette-tooltip-box-shadow)',
  '--crm-ui-kit-tooltip-content-border-radius': '4px',
  '--crm-ui-kit-tooltip-content-padding': '8px',
  '--crm-ui-kit-tooltip-content-max-width': '240px',
  '--crm-ui-kit-tooltip-content-font-size': '13px',
  '--crm-ui-kit-tooltip-content-line-height': '15px',
  '--crm-ui-kit-tooltip-content-font-weight': '400',
  '--crm-ui-kit-tooltip-content-z-index': String(Number.MAX_SAFE_INTEGER),
};
