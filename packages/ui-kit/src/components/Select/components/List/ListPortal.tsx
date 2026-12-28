import React from 'react';

import { Portal } from '@ui-kit/components/Portal';

import { type ListPortalProps } from './List.props';

export const ListPortal = (props: ListPortalProps) => {
  const { container, children } = props;

  return container ? (
    <Portal container={container}>{children}</Portal>
  ) : (
    children
  );
};
