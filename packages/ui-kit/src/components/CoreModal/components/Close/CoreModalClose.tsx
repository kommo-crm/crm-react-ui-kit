import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';

import { useCoreModalContext } from '../../CoreModal.context';

import { type CoreModalCloseProps } from './Close.props';

const DISPLAY_NAME = 'CoreModal.Close';

type El = HTMLButtonElement;

export const Close = forwardRef<El, CoreModalCloseProps>((props, ref) => {
  const { asChild = false, onClick, ...rest } = props;

  const { onCloseRequest } = useCoreModalContext(DISPLAY_NAME);

  const handleClick = (e: React.MouseEvent<El>) => {
    onClick?.(e);

    if (!e.defaultPrevented) {
      onCloseRequest('close');
    }
  };

  const Component = asChild ? Slot : 'button';

  return (
    <Component
      type={asChild ? undefined : 'button'}
      {...rest}
      ref={ref}
      onClick={handleClick}
    />
  );
});

Close.displayName = DISPLAY_NAME;
