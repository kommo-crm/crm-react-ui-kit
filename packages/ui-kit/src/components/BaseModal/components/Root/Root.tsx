import React from 'react';

import { CoreModal } from '@ui-kit/components/CoreModal';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { BaseModalProvider } from '../../BaseModal.context';
import { type BaseModalThemeType } from '../../BaseModal.themes';

import { type BaseModalRootProps } from './Root.props';

const DISPLAY_NAME = 'BaseModal.Root';

export const Root = (props: BaseModalRootProps) => {
  const { theme, children, ...rest } = props;

  const themeClassName = useThemeClassName<BaseModalThemeType>(theme);

  return (
    <BaseModalProvider themeClassName={themeClassName}>
      <CoreModal.Root {...rest}>{children}</CoreModal.Root>
    </BaseModalProvider>
  );
};

Root.displayName = DISPLAY_NAME;
