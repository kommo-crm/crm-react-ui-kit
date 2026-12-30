import { SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';

type SideModalDialogThemeKey =
  | '--crm-ui-kit-side-modal-dialog-z-index'
  | '--crm-ui-kit-side-modal-dialog-overlay-position'
  | '--crm-ui-kit-side-modal-dialog-overlay-top'
  | '--crm-ui-kit-side-modal-dialog-overlay-right'
  | '--crm-ui-kit-side-modal-dialog-overlay-bottom'
  | '--crm-ui-kit-side-modal-dialog-overlay-left'
  | '--crm-ui-kit-side-modal-dialog-overlay-display'
  | '--crm-ui-kit-side-modal-dialog-overlay-overflow'
  | '--crm-ui-kit-side-modal-dialog-overlay-clipped-overflow'
  | '--crm-ui-kit-side-modal-dialog-overlay-background'
  | '--crm-ui-kit-side-modal-dialog-overlay-closed-background-color'
  | '--crm-ui-kit-side-modal-dialog-overlay-animation-duration'
  | '--crm-ui-kit-side-modal-dialog-overlay-animation-timing-function'
  | '--crm-ui-kit-side-modal-dialog-overlay-animation-fill-mode'
  | '--crm-ui-kit-side-modal-dialog-overlay-closed-animation-fill-mode'
  | '--crm-ui-kit-side-modal-dialog-width'
  | '--crm-ui-kit-side-modal-dialog-min-width'
  | '--crm-ui-kit-side-modal-dialog-max-width'
  | '--crm-ui-kit-side-modal-dialog-with-cross-close-button-max-width'
  | '--crm-ui-kit-side-modal-dialog-margin'
  | '--crm-ui-kit-side-modal-dialog-position'
  | '--crm-ui-kit-side-modal-dialog-display'
  | '--crm-ui-kit-side-modal-dialog-flex-direction'
  | '--crm-ui-kit-side-modal-dialog-box-sizing'
  | '--crm-ui-kit-side-modal-dialog-animation-duration'
  | '--crm-ui-kit-side-modal-dialog-animation-timing-function'
  | '--crm-ui-kit-side-modal-dialog-animation-fill-mode'
  | '--crm-ui-kit-side-modal-dialog-closed-animation-fill-mode'
  | '--crm-ui-kit-side-modal-dialog-closed-transform'
  | '--crm-ui-kit-side-modal-dialog-reduced-motion-animation'
  | '--crm-ui-kit-side-modal-dialog-reduced-motion-closed-visibility'
  | '--crm-ui-kit-side-modal-dialog-background'
  | '--crm-ui-kit-side-modal-dialog-border-width'
  | '--crm-ui-kit-side-modal-dialog-border-style'
  | '--crm-ui-kit-side-modal-dialog-border-color'
  | '--crm-ui-kit-side-modal-dialog-border-radius'
  | '--crm-ui-kit-side-modal-dialog-box-shadow'
  | '--crm-ui-kit-side-modal-dialog-color'
  | '--crm-ui-kit-side-modal-dialog-outline'
  | '--crm-ui-kit-side-modal-dialog-overflow-wrap'
  | '--crm-ui-kit-side-modal-dialog-spinner-size'
  | '--crm-ui-kit-side-modal-dialog-spinner-border-width'
  | '--crm-ui-kit-side-modal-dialog-spinner-border-style'
  | '--crm-ui-kit-side-modal-dialog-spinner-border-color';

export type SideModalDialogThemeType = {
  [K in SideModalDialogThemeKey]: string;
};

export const SideModalDialogTheme: SideModalDialogThemeType = {
  '--crm-ui-kit-side-modal-dialog-z-index':
    'var(--crm-ui-kit-modal-z-index, 1000)',
  '--crm-ui-kit-side-modal-dialog-overlay-position': 'fixed',
  '--crm-ui-kit-side-modal-dialog-overlay-top': '0',
  '--crm-ui-kit-side-modal-dialog-overlay-right':
    'var(--crm-ui-kit-modal-inset-right, 0px)',
  '--crm-ui-kit-side-modal-dialog-overlay-bottom': '0',
  '--crm-ui-kit-side-modal-dialog-overlay-left':
    'var(--crm-ui-kit-modal-inset-left, 0px)',
  '--crm-ui-kit-side-modal-dialog-overlay-display': 'flex',
  '--crm-ui-kit-side-modal-dialog-overlay-overflow': 'hidden',
  /**
   * For the browsers that support `overflow: clip`.
   */
  '--crm-ui-kit-side-modal-dialog-overlay-clipped-overflow': 'clip',
  '--crm-ui-kit-side-modal-dialog-overlay-background':
    'var(--crm-ui-kit-palette-modal-overlay-background-color)',
  '--crm-ui-kit-side-modal-dialog-overlay-closed-background-color':
    'transparent',
  '--crm-ui-kit-side-modal-dialog-overlay-animation-duration': '200ms',
  '--crm-ui-kit-side-modal-dialog-overlay-animation-timing-function': 'ease',
  '--crm-ui-kit-side-modal-dialog-overlay-animation-fill-mode': 'backwards',
  '--crm-ui-kit-side-modal-dialog-overlay-closed-animation-fill-mode':
    'forwards',
  '--crm-ui-kit-side-modal-dialog-width': '700px',
  '--crm-ui-kit-side-modal-dialog-min-width': '0',
  '--crm-ui-kit-side-modal-dialog-max-width': '100%',
  /**
   * The cross stands to the left of the panel: 65px is the size of
   * `SideModalCrossCloseButtonTheme`.
   */
  '--crm-ui-kit-side-modal-dialog-with-cross-close-button-max-width':
    'calc(100% - 65px)',
  /**
   * Stays on the right on a page with `dir="rtl"` as well.
   */
  '--crm-ui-kit-side-modal-dialog-margin': '0 0 0 auto',
  '--crm-ui-kit-side-modal-dialog-position': 'relative',
  '--crm-ui-kit-side-modal-dialog-display': 'flex',
  '--crm-ui-kit-side-modal-dialog-flex-direction': 'column',
  '--crm-ui-kit-side-modal-dialog-box-sizing': 'border-box',
  '--crm-ui-kit-side-modal-dialog-animation-duration': '300ms',
  '--crm-ui-kit-side-modal-dialog-animation-timing-function': 'ease',
  '--crm-ui-kit-side-modal-dialog-animation-fill-mode': 'backwards',
  '--crm-ui-kit-side-modal-dialog-closed-animation-fill-mode': 'forwards',
  /**
   * The panel leaves together with the cross.
   */
  '--crm-ui-kit-side-modal-dialog-closed-transform':
    'translateX(calc(100% + 65px))',
  '--crm-ui-kit-side-modal-dialog-reduced-motion-animation': 'none',
  '--crm-ui-kit-side-modal-dialog-reduced-motion-closed-visibility': 'hidden',
  '--crm-ui-kit-side-modal-dialog-background':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-side-modal-dialog-border-width': '0',
  '--crm-ui-kit-side-modal-dialog-border-style': 'solid',
  '--crm-ui-kit-side-modal-dialog-border-color': 'transparent',
  '--crm-ui-kit-side-modal-dialog-border-radius': '0',
  '--crm-ui-kit-side-modal-dialog-box-shadow': 'none',
  '--crm-ui-kit-side-modal-dialog-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-side-modal-dialog-outline': 'none',
  '--crm-ui-kit-side-modal-dialog-overflow-wrap': 'break-word',
  '--crm-ui-kit-side-modal-dialog-spinner-size':
    SpinnerPrimaryTheme['--crm-ui-kit-spinner-circle-size'],
  '--crm-ui-kit-side-modal-dialog-spinner-border-width':
    SpinnerPrimaryTheme['--crm-ui-kit-spinner-border-width'],
  '--crm-ui-kit-side-modal-dialog-spinner-border-style':
    SpinnerPrimaryTheme['--crm-ui-kit-spinner-border-style'],
  '--crm-ui-kit-side-modal-dialog-spinner-border-color':
    'var(--crm-ui-kit-color-white)',
};
