import React from 'react';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { type BaseModalRootProps } from './Root.props';

const DISPLAY_NAME = 'BaseModal.Root';

export const Root = (props: BaseModalRootProps) => {
  return <CoreModal.Root {...props} />;
};

Root.displayName = DISPLAY_NAME;
