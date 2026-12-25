import React, { forwardRef, useContext } from 'react';

import { type CheckboxProps } from './Checkbox.props';
import { RowCheckboxContext } from './Checkbox.context';
import { RowCheckbox } from './RowCheckbox';

type El = HTMLInputElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Checkbox';

export const Checkbox = forwardRef<El, CheckboxProps>((props, ref) => {
  const state = useContext(RowCheckboxContext);

  if (!state) {
    throw new Error(
      `\`${DISPLAY_NAME}\` must be used within \`CheckboxesDropdown.Item\``
    );
  }

  return <RowCheckbox {...props} ref={ref} state={state} />;
});

Checkbox.displayName = DISPLAY_NAME;
