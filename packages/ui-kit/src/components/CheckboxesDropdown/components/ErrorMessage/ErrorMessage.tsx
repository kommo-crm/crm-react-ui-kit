import React, { forwardRef, useId, useLayoutEffect } from 'react';
import cx from 'classnames';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { type ErrorMessageProps } from './ErrorMessage.props';

import s from './CheckboxesDropdownErrorMessage.module.css';

type El = HTMLDivElement;

const DISPLAY_NAME = 'CheckboxesDropdown.ErrorMessage';

export const ErrorMessage = forwardRef<El, ErrorMessageProps>((props, ref) => {
  const { id: idProp, className, children, ...rest } = props;

  const generatedId = useId();
  const id = idProp ?? generatedId;

  const { setErrorId } = useCheckboxesDropdownContext(DISPLAY_NAME);

  useLayoutEffect(() => {
    setErrorId(id);

    return () => setErrorId(undefined);
  }, [id, setErrorId]);

  return (
    <div {...rest} ref={ref} id={id} className={cx(s.error_message, className)}>
      {children}
    </div>
  );
});

ErrorMessage.displayName = DISPLAY_NAME;
