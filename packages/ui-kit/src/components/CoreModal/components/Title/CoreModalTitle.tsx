import React, { forwardRef } from 'react';

import { useCoreModalContext } from '../../CoreModal.context';

import { useRegisteredId } from '../../hooks';

import { type CoreModalTitleProps } from './Title.props';

const DISPLAY_NAME = 'CoreModal.Title';

type El = HTMLHeadingElement;

export const Title = forwardRef<El, CoreModalTitleProps>((props, ref) => {
  const { id: idProp, children, ...rest } = props;

  const { setTitleId } = useCoreModalContext(DISPLAY_NAME);

  const id = useRegisteredId(idProp, setTitleId);

  return (
    <h2 {...rest} ref={ref} id={id}>
      {children}
    </h2>
  );
});

Title.displayName = DISPLAY_NAME;
