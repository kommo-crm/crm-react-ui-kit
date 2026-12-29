import React from 'react';
import cx from 'classnames';

import { type DropdownListThemeType } from '@ui-kit/components/DropdownList';
import { Content } from '@ui-kit/components/Select/components/Content';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { type ListProps } from './List.props';

import s from './CheckboxesDropdownList.module.css';

const DISPLAY_NAME = 'CheckboxesDropdown.List';

/**
 * Theme of the Select panel that reads the keys of the dropdown theme.
 */
const listTheme: DropdownListThemeType = {
  '--crm-ui-kit-list-top': '0px',
  '--crm-ui-kit-list-left': '0px',
  '--crm-ui-kit-list-width':
    'calc(100% - 2 * var(--crm-ui-kit-checkboxes-dropdown-list-border-width))',
  '--crm-ui-kit-list-max-height':
    'calc(var(--crm-ui-kit-checkboxes-dropdown-list-max-height) - 2 * var(--crm-ui-kit-checkboxes-dropdown-list-border-width))',
  '--crm-ui-kit-list-padding-right': '0px',
  '--crm-ui-kit-list-margin-right': '0px',
  '--crm-ui-kit-list-border-width':
    'var(--crm-ui-kit-checkboxes-dropdown-list-border-width)',
  '--crm-ui-kit-list-border-style': 'solid',
  '--crm-ui-kit-list-border-color':
    'var(--crm-ui-kit-checkboxes-dropdown-list-border-color)',
  '--crm-ui-kit-list-border-radius':
    'var(--crm-ui-kit-checkboxes-dropdown-list-border-radius)',
  '--crm-ui-kit-list-background-color':
    'var(--crm-ui-kit-checkboxes-dropdown-list-background-color)',
  '--crm-ui-kit-list-color': 'var(--crm-ui-kit-checkboxes-dropdown-item-color)',
  '--crm-ui-kit-list-outline': 'none',
  '--crm-ui-kit-list-z-index':
    'var(--crm-ui-kit-checkboxes-dropdown-list-z-index)',
};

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
      theme={listTheme}
      container={container}
      className={cx(s.list, themeClassName, className)}
      optionsRef={null}
    >
      {children}
    </Content>
  );
};

List.displayName = DISPLAY_NAME;
