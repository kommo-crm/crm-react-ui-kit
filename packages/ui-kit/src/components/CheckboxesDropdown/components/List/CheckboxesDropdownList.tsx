import React from 'react';
import cx from 'classnames';

import { Content } from '@ui-kit/components/Select/components/Content';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';
import { CheckboxesDropdownListTheme } from '../../CheckboxesDropdown.themes';

import { type ListProps } from './List.props';

import s from './CheckboxesDropdownList.module.css';

const DISPLAY_NAME = 'CheckboxesDropdown.List';

export const List = (props: ListProps) => {
  const { children, container, className } = props;

  const { themeClassName } = useCheckboxesDropdownContext(DISPLAY_NAME);

  /**
   * The Select panel draws the parts while it is open, and with a search
   * field it gets the geometry of the Select search panel: the dropdown
   * places it over its own control instead. Relies on the internal Select
   * panel, whose `optionsRef` is required: the dropdown gives no ref to the
   * options. If the props of the panel change, the dropdown stops compiling.
   */
  return (
    <Content
      theme={CheckboxesDropdownListTheme}
      container={container}
      className={cx(s.list, themeClassName, className)}
      optionsRef={null}
    >
      {children}
    </Content>
  );
};

List.displayName = DISPLAY_NAME;
