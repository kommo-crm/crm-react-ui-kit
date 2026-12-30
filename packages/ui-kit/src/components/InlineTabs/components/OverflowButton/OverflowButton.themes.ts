type InlineTabsOverflowButtonThemeKey =
  | '--crm-ui-kit-inline-tabs-overflow-button-color'
  | '--crm-ui-kit-inline-tabs-overflow-button-hover-color'
  | '--crm-ui-kit-inline-tabs-overflow-button-selected-color'
  | '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-color'
  | '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-width'
  | '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-style'
  | '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-offset'
  | '--crm-ui-kit-inline-tabs-overflow-button-min-width'
  | '--crm-ui-kit-inline-tabs-overflow-button-padding'
  | '--crm-ui-kit-inline-tabs-overflow-button-counter-spacing'
  | '--crm-ui-kit-inline-tabs-overflow-button-menu-background-color'
  | '--crm-ui-kit-inline-tabs-overflow-button-menu-max-width'
  | '--crm-ui-kit-inline-tabs-overflow-button-menu-item-height'
  | '--crm-ui-kit-inline-tabs-overflow-button-menu-item-separator-color';

export type InlineTabsOverflowButtonThemeType = {
  [K in InlineTabsOverflowButtonThemeKey]: string;
};

export const InlineTabsOverflowButtonPrimaryTheme: InlineTabsOverflowButtonThemeType =
  {
    '--crm-ui-kit-inline-tabs-overflow-button-color':
      'var(--crm-ui-kit-palette-inline-tabs-text-color)',
    '--crm-ui-kit-inline-tabs-overflow-button-hover-color':
      'var(--crm-ui-kit-palette-inline-tabs-primary-hover-color)',
    '--crm-ui-kit-inline-tabs-overflow-button-selected-color':
      'var(--crm-ui-kit-palette-inline-tabs-primary-selected-color)',
    '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-color':
      'var(--crm-ui-kit-palette-focus-visible-color)',
    '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-width':
      'var(--crm-ui-kit-palette-focus-visible-outline-width)',
    '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-style':
      'var(--crm-ui-kit-palette-focus-visible-outline-style)',
    '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-offset':
      'calc(-1 * var(--crm-ui-kit-palette-focus-visible-outline-width))',
    '--crm-ui-kit-inline-tabs-overflow-button-min-width': '32px',
    '--crm-ui-kit-inline-tabs-overflow-button-padding': '0 8px 8px',
    '--crm-ui-kit-inline-tabs-overflow-button-counter-spacing': '4px',
    '--crm-ui-kit-inline-tabs-overflow-button-menu-background-color':
      'var(--crm-ui-kit-palette-inline-tabs-primary-background)',
    '--crm-ui-kit-inline-tabs-overflow-button-menu-max-width': '230px',
    '--crm-ui-kit-inline-tabs-overflow-button-menu-item-height': '36px',
    '--crm-ui-kit-inline-tabs-overflow-button-menu-item-separator-color':
      'var(--crm-ui-kit-palette-inline-tabs-primary-menu-separator-color)',
  };

export const InlineTabsOverflowButtonSecondaryTheme: InlineTabsOverflowButtonThemeType =
  {
    '--crm-ui-kit-inline-tabs-overflow-button-color':
      'var(--crm-ui-kit-palette-inline-tabs-text-color)',
    '--crm-ui-kit-inline-tabs-overflow-button-hover-color':
      'var(--crm-ui-kit-palette-inline-tabs-secondary-hover-color)',
    '--crm-ui-kit-inline-tabs-overflow-button-selected-color':
      'var(--crm-ui-kit-palette-inline-tabs-secondary-selected-color)',
    '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-color':
      'var(--crm-ui-kit-palette-focus-visible-color)',
    '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-width':
      'var(--crm-ui-kit-palette-focus-visible-outline-width)',
    '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-style':
      'var(--crm-ui-kit-palette-focus-visible-outline-style)',
    '--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-offset':
      'calc(-1 * var(--crm-ui-kit-palette-focus-visible-outline-width))',
    '--crm-ui-kit-inline-tabs-overflow-button-min-width': '32px',
    '--crm-ui-kit-inline-tabs-overflow-button-padding': '0 8px 8px',
    '--crm-ui-kit-inline-tabs-overflow-button-counter-spacing': '4px',
    '--crm-ui-kit-inline-tabs-overflow-button-menu-background-color':
      'var(--crm-ui-kit-palette-background-default)',
    '--crm-ui-kit-inline-tabs-overflow-button-menu-max-width': '230px',
    '--crm-ui-kit-inline-tabs-overflow-button-menu-item-height': '36px',
    '--crm-ui-kit-inline-tabs-overflow-button-menu-item-separator-color':
      'var(--crm-ui-kit-palette-border-primary)',
  };
