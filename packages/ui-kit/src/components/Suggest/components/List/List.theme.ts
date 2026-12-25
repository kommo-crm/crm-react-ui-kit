import {
  ScrollAreaSurfaceTheme,
  type ScrollAreaThemeType,
} from '@ui-kit/components/ScrollArea';

/**
 * The scrollbar lies over the last pixels of the rows: the background
 * of a group title reaches the border of the list.
 */
export const SuggestScrollAreaTheme: ScrollAreaThemeType = {
  ...ScrollAreaSurfaceTheme,
  '--crm-ui-kit-scroll-area-scrollbar-offset': '0px',
};
