type SideModalThemeKey =
  | '--crm-ui-kit-side-modal-z-index'
  | '--crm-ui-kit-side-modal-overlay-left'
  | '--crm-ui-kit-side-modal-overlay-background-color'
  | '--crm-ui-kit-side-modal-width'
  | '--crm-ui-kit-side-modal-header-padding'
  | '--crm-ui-kit-side-modal-header-spacing'
  | '--crm-ui-kit-side-modal-header-actions-margin-left'
  | '--crm-ui-kit-side-modal-title-font'
  | '--crm-ui-kit-side-modal-title-font-size'
  | '--crm-ui-kit-side-modal-title-line-height'
  | '--crm-ui-kit-side-modal-title-font-weight'
  | '--crm-ui-kit-side-modal-content-padding'
  | '--crm-ui-kit-side-modal-content-background-color'
  | '--crm-ui-kit-side-modal-footer-padding'
  | '--crm-ui-kit-side-modal-footer-background-color'
  | '--crm-ui-kit-side-modal-footer-border-width'
  | '--crm-ui-kit-side-modal-footer-border-color'
  | '--crm-ui-kit-side-modal-actions-spacing'
  | '--crm-ui-kit-side-modal-background-color'
  | '--crm-ui-kit-side-modal-color'
  | '--crm-ui-kit-side-modal-close-button-size'
  | '--crm-ui-kit-side-modal-close-button-icon-size'
  | '--crm-ui-kit-side-modal-close-button-color'
  | '--crm-ui-kit-side-modal-close-button-background-color'
  | '--crm-ui-kit-side-modal-close-button-focus-visible-outline-color'
  | '--crm-ui-kit-side-modal-close-button-focus-visible-outline-style'
  | '--crm-ui-kit-side-modal-close-button-focus-visible-outline-width'
  | '--crm-ui-kit-side-modal-close-button-focus-visible-outline-offset';

export type SideModalThemeType = {
  [K in SideModalThemeKey]: string;
};

export const SideModalTheme: SideModalThemeType = {
  '--crm-ui-kit-side-modal-z-index': '1000',
  '--crm-ui-kit-side-modal-overlay-left': '0px',
  '--crm-ui-kit-side-modal-overlay-background-color':
    'var(--crm-ui-kit-palette-modal-overlay-background-color)',
  '--crm-ui-kit-side-modal-width': '700px',
  '--crm-ui-kit-side-modal-header-padding': '17px 32px 0',
  '--crm-ui-kit-side-modal-header-spacing': '22px',
  '--crm-ui-kit-side-modal-header-actions-margin-left': '16px',
  '--crm-ui-kit-side-modal-title-font': 'PT Sans',
  '--crm-ui-kit-side-modal-title-font-size': '24px',
  '--crm-ui-kit-side-modal-title-line-height': '31px',
  '--crm-ui-kit-side-modal-title-font-weight': '700',
  '--crm-ui-kit-side-modal-content-padding': '13px 32px',
  '--crm-ui-kit-side-modal-content-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-side-modal-footer-padding': '14px 32px',
  '--crm-ui-kit-side-modal-footer-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-side-modal-footer-border-width': '1px',
  '--crm-ui-kit-side-modal-footer-border-color':
    'var(--crm-ui-kit-palette-border-primary)',
  '--crm-ui-kit-side-modal-actions-spacing': '8px',
  '--crm-ui-kit-side-modal-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-side-modal-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-side-modal-close-button-size': '65px',
  '--crm-ui-kit-side-modal-close-button-icon-size': '20px',
  '--crm-ui-kit-side-modal-close-button-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-side-modal-close-button-background-color':
    'var(--crm-ui-kit-palette-background-secondary-900)',
  '--crm-ui-kit-side-modal-close-button-focus-visible-outline-color':
    'var(--crm-ui-kit-palette-focus-visible-color)',
  '--crm-ui-kit-side-modal-close-button-focus-visible-outline-style':
    'var(--crm-ui-kit-palette-focus-visible-outline-style)',
  '--crm-ui-kit-side-modal-close-button-focus-visible-outline-width':
    'var(--crm-ui-kit-palette-focus-visible-outline-width)',
  /**
   * The button touches the edge of the screen, so the outline goes inside.
   */
  '--crm-ui-kit-side-modal-close-button-focus-visible-outline-offset':
    'calc(-1 * var(--crm-ui-kit-palette-focus-visible-outline-width))',
};
