import React, { forwardRef } from 'react';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { Option } from '../Option';

import { type SelectAllOptionProps } from './SelectAllOption.props';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'CheckboxesDropdown.SelectAllOption';

export const SelectAllOption = forwardRef<El, SelectAllOptionProps>(
  (props, ref) => {
    const { labels, ...rest } = props;

    const { selection } = useCheckboxesDropdownContext(DISPLAY_NAME);

    return (
      <Option {...rest} ref={ref}>
        {selection === 'none' ? labels.selectAll : labels.selectNone}
      </Option>
    );
  }
);

SelectAllOption.displayName = DISPLAY_NAME;
