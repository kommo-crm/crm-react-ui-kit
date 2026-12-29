import { useSyncExternalStore } from 'react';

import {
  getLayers,
  subscribeToLayerStackUpdate,
} from '@kommo-crm/page-layers/LayerStack';

const getIsTopWindow = (node: HTMLElement | null) => {
  const layers = getLayers();
  const index = layers.findIndex((layer) => layer === node);

  return (
    index !== -1 &&
    layers.slice(index + 1).every((layer) => node?.contains(layer))
  );
};

/**
 * Whether `aria-modal` may stand on the dialog. The attribute hides the rest
 * of the page from a screen reader, so it goes away while another window or
 * a popup is open outside of the dialog.
 */
export const useIsTopWindow = (node: HTMLElement | null) => {
  return useSyncExternalStore(subscribeToLayerStackUpdate, () =>
    getIsTopWindow(node)
  );
};
