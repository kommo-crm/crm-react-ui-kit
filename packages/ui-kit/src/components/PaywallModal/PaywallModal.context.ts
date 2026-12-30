import { createComponentContext } from '@ui-kit/lib/react';

export interface PaywallModalContextProps {
  /**
   * Whether `PaywallModal.Image` is rendered: the dialog leaves room
   * for it.
   */
  hasImage: boolean | undefined;
  setHasImage: (hasImage: boolean | undefined) => void;
  /**
   * Whether `PaywallModal.Ribbon` is rendered: the header leaves room for it.
   */
  hasRibbon: boolean | undefined;
  setHasRibbon: (hasRibbon: boolean | undefined) => void;
}

const DISPLAY_NAME = 'PaywallModal';

const [PaywallModalProvider, usePaywallModalContext] =
  createComponentContext<PaywallModalContextProps>(DISPLAY_NAME);

export { DISPLAY_NAME, PaywallModalProvider, usePaywallModalContext };
