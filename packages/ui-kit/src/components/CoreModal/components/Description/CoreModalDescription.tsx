import React, { forwardRef } from 'react';

import { useCoreModalContext } from '../../CoreModal.context';

import { useRegisteredId } from '../../hooks';

import { type CoreModalDescriptionProps } from './Description.props';

const DISPLAY_NAME = 'CoreModal.Description';

type El = HTMLDivElement;

export const Description = forwardRef<El, CoreModalDescriptionProps>(
  (props, ref) => {
    const { id: idProp, ...rest } = props;

    const { setDescriptionId } = useCoreModalContext(DISPLAY_NAME);

    const id = useRegisteredId(idProp, setDescriptionId);

    return <div {...rest} ref={ref} id={id} />;
  }
);

Description.displayName = DISPLAY_NAME;
