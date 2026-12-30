type TooltipArrowThemeKey =
  | '--crm-ui-kit-tooltip-arrow-fill'
  | '--crm-ui-kit-tooltip-arrow-border-fill';

export type TooltipArrowThemeType = {
  [K in TooltipArrowThemeKey]: string;
};

export const TooltipArrowTheme: TooltipArrowThemeType = {
  '--crm-ui-kit-tooltip-arrow-fill':
    'var(--crm-ui-kit-palette-background-secondary-inverse)',
  '--crm-ui-kit-tooltip-arrow-border-fill':
    'var(--crm-ui-kit-palette-background-secondary-inverse)',
};
