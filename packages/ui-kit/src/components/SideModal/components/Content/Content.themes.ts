import { ScrollAreaSurfaceTheme } from '@ui-kit/components/ScrollArea';

type SideModalContentThemeKey =
  | '--crm-ui-kit-side-modal-content-text-align'
  | '--crm-ui-kit-side-modal-content-flex'
  | '--crm-ui-kit-side-modal-content-min-height'
  | '--crm-ui-kit-side-modal-content-box-sizing'
  | '--crm-ui-kit-side-modal-content-background'
  | '--crm-ui-kit-side-modal-content-border-width'
  | '--crm-ui-kit-side-modal-content-border-style'
  | '--crm-ui-kit-side-modal-content-border-color'
  | '--crm-ui-kit-side-modal-content-border-radius'
  | '--crm-ui-kit-side-modal-content-padding'
  | '--crm-ui-kit-side-modal-content-scrollbar-size'
  | '--crm-ui-kit-side-modal-content-scrollbar-offset'
  | '--crm-ui-kit-side-modal-content-scrollbar-track-background'
  | '--crm-ui-kit-side-modal-content-scrollbar-track-border-radius'
  | '--crm-ui-kit-side-modal-content-scrollbar-thumb-background'
  | '--crm-ui-kit-side-modal-content-scrollbar-thumb-border-radius'
  | '--crm-ui-kit-side-modal-content-scrollbar-thumb-offset';

export type SideModalContentThemeType = {
  [K in SideModalContentThemeKey]: string;
};

export const SideModalContentTheme: SideModalContentThemeType = {
  '--crm-ui-kit-side-modal-content-text-align': 'start',
  '--crm-ui-kit-side-modal-content-flex': '1',
  '--crm-ui-kit-side-modal-content-min-height': '0',
  '--crm-ui-kit-side-modal-content-box-sizing': 'border-box',
  '--crm-ui-kit-side-modal-content-background':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-side-modal-content-border-width': '0',
  '--crm-ui-kit-side-modal-content-border-style': 'solid',
  '--crm-ui-kit-side-modal-content-border-color': 'transparent',
  '--crm-ui-kit-side-modal-content-border-radius': '0',
  '--crm-ui-kit-side-modal-content-padding': '13px 32px',
  '--crm-ui-kit-side-modal-content-scrollbar-size':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-scrollbar-size'],
  '--crm-ui-kit-side-modal-content-scrollbar-offset':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-scrollbar-offset'],
  '--crm-ui-kit-side-modal-content-scrollbar-track-background':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-track-background'],
  /**
   * The scrollbar stands at the edge of the screen.
   */
  '--crm-ui-kit-side-modal-content-scrollbar-track-border-radius': '0px',
  '--crm-ui-kit-side-modal-content-scrollbar-thumb-background':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-thumb-background'],
  '--crm-ui-kit-side-modal-content-scrollbar-thumb-border-radius':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-thumb-border-radius'],
  '--crm-ui-kit-side-modal-content-scrollbar-thumb-offset':
    ScrollAreaSurfaceTheme['--crm-ui-kit-scroll-area-thumb-offset'],
};
