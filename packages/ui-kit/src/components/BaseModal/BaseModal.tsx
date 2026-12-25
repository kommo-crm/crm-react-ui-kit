import { CoreModal } from '@ui-kit/components/CoreModal';

import { createPartAlias } from '@ui-kit/lib/react';

import { DISPLAY_NAME } from './BaseModal.context';

import { CloseCrossButton } from './components/CloseCrossButton';
import { Dialog } from './components/Dialog';
import { Root } from './components/Root';
import { Suspense } from './components/Suspense';

export const BaseModal = {
  Root,
  Dialog,
  Title: createPartAlias(CoreModal.Title, `${DISPLAY_NAME}.Title`),
  Close: createPartAlias(CoreModal.Close, `${DISPLAY_NAME}.Close`),
  CloseCrossButton,
  Suspense,
};
