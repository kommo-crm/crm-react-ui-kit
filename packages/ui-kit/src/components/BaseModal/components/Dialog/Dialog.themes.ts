import { ScrollAreaSurfaceTheme } from '@ui-kit/components/ScrollArea';
import { SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';

type BaseModalDialogThemeKey =
  | '--crm-ui-kit-base-modal-dialog-z-index'
  | '--crm-ui-kit-base-modal-dialog-overlay-position'
  | '--crm-ui-kit-base-modal-dialog-overlay-top'
  | '--crm-ui-kit-base-modal-dialog-overlay-right'
  | '--crm-ui-kit-base-modal-dialog-overlay-bottom'
  | '--crm-ui-kit-base-modal-dialog-overlay-left'
  | '--crm-ui-kit-base-modal-dialog-overlay-display'
  | '--crm-ui-kit-base-modal-dialog-overlay-align-items'
  | '--crm-ui-kit-base-modal-dialog-overlay-background'
  | '--crm-ui-kit-base-modal-dialog-overlay-closed-background-color'
  | '--crm-ui-kit-base-modal-dialog-overlay-animation-duration'
  | '--crm-ui-kit-base-modal-dialog-overlay-animation-timing-function'
  | '--crm-ui-kit-base-modal-dialog-overlay-animation-fill-mode'
  | '--crm-ui-kit-base-modal-dialog-overlay-closed-animation-fill-mode'
  | '--crm-ui-kit-base-modal-dialog-scroll-area-flex'
  | '--crm-ui-kit-base-modal-dialog-scroll-area-min-width'
  | '--crm-ui-kit-base-modal-dialog-scroll-area-max-height'
  | '--crm-ui-kit-base-modal-dialog-scroll-area-closed-visibility'
  | '--crm-ui-kit-base-modal-dialog-scroll-area-content-display'
  | '--crm-ui-kit-base-modal-dialog-scroll-area-content-padding'
  | '--crm-ui-kit-base-modal-dialog-width'
  | '--crm-ui-kit-base-modal-dialog-min-width'
  | '--crm-ui-kit-base-modal-dialog-max-width'
  | '--crm-ui-kit-base-modal-dialog-margin'
  | '--crm-ui-kit-base-modal-dialog-position'
  | '--crm-ui-kit-base-modal-dialog-box-sizing'
  | '--crm-ui-kit-base-modal-dialog-padding'
  | '--crm-ui-kit-base-modal-dialog-background'
  | '--crm-ui-kit-base-modal-dialog-border-width'
  | '--crm-ui-kit-base-modal-dialog-border-style'
  | '--crm-ui-kit-base-modal-dialog-border-color'
  | '--crm-ui-kit-base-modal-dialog-border-radius'
  | '--crm-ui-kit-base-modal-dialog-box-shadow'
  | '--crm-ui-kit-base-modal-dialog-color'
  | '--crm-ui-kit-base-modal-dialog-outline'
  | '--crm-ui-kit-base-modal-dialog-overflow-wrap'
  | '--crm-ui-kit-base-modal-dialog-scrollbar-size'
  | '--crm-ui-kit-base-modal-dialog-scrollbar-offset'
  | '--crm-ui-kit-base-modal-dialog-scrollbar-track-background'
  | '--crm-ui-kit-base-modal-dialog-scrollbar-track-border-radius'
  | '--crm-ui-kit-base-modal-dialog-scrollbar-thumb-background'
  | '--crm-ui-kit-base-modal-dialog-scrollbar-thumb-border-radius'
  | '--crm-ui-kit-base-modal-dialog-scrollbar-thumb-offset'
  | '--crm-ui-kit-base-modal-dialog-spinner-size'
  | '--crm-ui-kit-base-modal-dialog-spinner-border-width'
  | '--crm-ui-kit-base-modal-dialog-spinner-border-style'
  | '--crm-ui-kit-base-modal-dialog-spinner-border-color';

export type BaseModalDialogThemeType = {
  [K in BaseModalDialogThemeKey]: string;
};

export const BaseModalDialogTheme: BaseModalDialogThemeType = {
  '--crm-ui-kit-base-modal-dialog-z-index':
    'var(--crm-ui-kit-modal-z-index, 1000)',
  '--crm-ui-kit-base-modal-dialog-overlay-position': 'fixed',
  '--crm-ui-kit-base-modal-dialog-overlay-top': '0',
  '--crm-ui-kit-base-modal-dialog-overlay-right':
    'var(--crm-ui-kit-modal-inset-right, 0px)',
  '--crm-ui-kit-base-modal-dialog-overlay-bottom': '0',
  '--crm-ui-kit-base-modal-dialog-overlay-left':
    'var(--crm-ui-kit-modal-inset-left, 0px)',
  '--crm-ui-kit-base-modal-dialog-overlay-display': 'flex',
  '--crm-ui-kit-base-modal-dialog-overlay-align-items': 'center',
  '--crm-ui-kit-base-modal-dialog-overlay-background':
    'var(--crm-ui-kit-palette-modal-overlay-background-color)',
  '--crm-ui-kit-base-modal-dialog-overlay-closed-background-color':
    'transparent',
  '--crm-ui-kit-base-modal-dialog-overlay-animation-duration': '200ms',
  '--crm-ui-kit-base-modal-dialog-overlay-animation-timing-function': 'ease',
  '--crm-ui-kit-base-modal-dialog-overlay-animation-fill-mode': 'backwards',
  '--crm-ui-kit-base-modal-dialog-overlay-closed-animation-fill-mode':
    'forwards',
  '--crm-ui-kit-base-modal-dialog-scroll-area-flex': '1',
  '--crm-ui-kit-base-modal-dialog-scroll-area-min-width': '0',
  '--crm-ui-kit-base-modal-dialog-scroll-area-max-height': '100%',
  '--crm-ui-kit-base-modal-dialog-scroll-area-closed-visibility': 'hidden',
  '--crm-ui-kit-base-modal-dialog-scroll-area-content-display': 'flex',
  '--crm-ui-kit-base-modal-dialog-scroll-area-content-padding': '65px 16px',
  '--crm-ui-kit-base-modal-dialog-width': '500px',
  '--crm-ui-kit-base-modal-dialog-min-width': '0',
  '--crm-ui-kit-base-modal-dialog-max-width': '100%',
  '--crm-ui-kit-base-modal-dialog-margin': 'auto',
  '--crm-ui-kit-base-modal-dialog-position': 'relative',
  '--crm-ui-kit-base-modal-dialog-box-sizing': 'border-box',
  '--crm-ui-kit-base-modal-dialog-padding': '32px',
  '--crm-ui-kit-base-modal-dialog-background':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-base-modal-dialog-border-width': '1px',
  '--crm-ui-kit-base-modal-dialog-border-style': 'solid',
  '--crm-ui-kit-base-modal-dialog-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-base-modal-dialog-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-base-modal-dialog-box-shadow':
    'var(--crm-ui-kit-palette-modal-box-shadow)',
  '--crm-ui-kit-base-modal-dialog-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-base-modal-dialog-outline': 'none',
  '--crm-ui-kit-base-modal-dialog-overflow-wrap': 'break-word',
  '--crm-ui-kit-base-modal-dialog-scrollbar-size':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-scrollbar-size'],
  /**
   * The scrollbar lies over the side margin of the window, so the window doesn't
   * move when it appears.
   */
  '--crm-ui-kit-base-modal-dialog-scrollbar-offset': '0px',
  '--crm-ui-kit-base-modal-dialog-scrollbar-track-background':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-track-background'],
  /**
   * The scrollbar stands at the edge of the screen.
   */
  '--crm-ui-kit-base-modal-dialog-scrollbar-track-border-radius': '0px',
  '--crm-ui-kit-base-modal-dialog-scrollbar-thumb-background':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-thumb-background'],
  '--crm-ui-kit-base-modal-dialog-scrollbar-thumb-border-radius':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-thumb-border-radius'],
  '--crm-ui-kit-base-modal-dialog-scrollbar-thumb-offset':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-thumb-offset'],
  '--crm-ui-kit-base-modal-dialog-spinner-size':
    SpinnerPrimaryTheme['--crm-ui-kit-spinner-circle-size'],
  '--crm-ui-kit-base-modal-dialog-spinner-border-width':
    SpinnerPrimaryTheme['--crm-ui-kit-spinner-border-width'],
  '--crm-ui-kit-base-modal-dialog-spinner-border-style':
    SpinnerPrimaryTheme['--crm-ui-kit-spinner-border-style'],
  '--crm-ui-kit-base-modal-dialog-spinner-border-color':
    'var(--crm-ui-kit-color-white)',
};
