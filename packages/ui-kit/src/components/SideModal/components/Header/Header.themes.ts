type SideModalHeaderThemeKey =
  | '--crm-ui-kit-side-modal-header-display'
  | '--crm-ui-kit-side-modal-header-grid-template-columns'
  | '--crm-ui-kit-side-modal-header-align-items'
  | '--crm-ui-kit-side-modal-header-flex-shrink'
  | '--crm-ui-kit-side-modal-header-item-grid-column'
  | '--crm-ui-kit-side-modal-header-background'
  | '--crm-ui-kit-side-modal-header-border-width'
  | '--crm-ui-kit-side-modal-header-border-style'
  | '--crm-ui-kit-side-modal-header-border-color'
  | '--crm-ui-kit-side-modal-header-border-radius'
  | '--crm-ui-kit-side-modal-header-padding';

export type SideModalHeaderThemeType = {
  [K in SideModalHeaderThemeKey]: string;
};

export const SideModalHeaderTheme: SideModalHeaderThemeType = {
  '--crm-ui-kit-side-modal-header-display': 'grid',
  '--crm-ui-kit-side-modal-header-grid-template-columns': 'minmax(0, 1fr) auto',
  '--crm-ui-kit-side-modal-header-align-items': 'center',
  '--crm-ui-kit-side-modal-header-flex-shrink': '0',
  '--crm-ui-kit-side-modal-header-item-grid-column': '1 / -1',
  '--crm-ui-kit-side-modal-header-background': 'transparent',
  '--crm-ui-kit-side-modal-header-border-width': '0',
  '--crm-ui-kit-side-modal-header-border-style': 'solid',
  '--crm-ui-kit-side-modal-header-border-color': 'transparent',
  '--crm-ui-kit-side-modal-header-border-radius': '0',
  '--crm-ui-kit-side-modal-header-padding': '17px 32px 0',
};
