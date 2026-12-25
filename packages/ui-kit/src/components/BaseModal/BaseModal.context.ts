import { createComponentContext } from '@ui-kit/lib/react';

export interface BaseModalContextProps {
  themeClassName: string;
}

const DISPLAY_NAME = 'BaseModal';

const [BaseModalProvider, useBaseModalContext] =
  createComponentContext<BaseModalContextProps>(DISPLAY_NAME);

export { BaseModalProvider, DISPLAY_NAME, useBaseModalContext };
