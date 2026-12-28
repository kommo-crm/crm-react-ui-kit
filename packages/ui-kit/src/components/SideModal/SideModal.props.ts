import {
  type CoreModalCloseProps,
  type CoreModalRootProps,
} from '@ui-kit/components/CoreModal';

import { type SideModalThemeType } from './SideModal.themes';

export type SideModalRootProps = CoreModalRootProps & {
  /**
   * Object with CSS theme properties.
   */
  theme: SideModalThemeType;
};

export type SideModalCloseProps = CoreModalCloseProps;
