import React, { forwardRef } from 'react';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type SelectEmptyValueItemThemeType } from './EmptyValueItem.theme';

import { type EmptyValueItemProps } from './Item.props';

import { ItemRow } from './ItemRow';

import s from './EmptyValueItem.module.css';

const DISPLAY_NAME = 'Select.EmptyValueItem';

const ROW_STYLES = {
  row: s.empty_value_item,
  selected: s.selected,
  hovered: s.hovered,
};

/**
 * Selectable empty value with grey text. Select.Options omits this direct
 * child while the query is not empty, so it is excluded from filtering,
 * navigation and result counts.
 */
export const EmptyValueItem = forwardRef<HTMLLIElement, EmptyValueItemProps>(
  (props, ref) => {
    const { theme, ...rest } = props;

    const themeClassName =
      useThemeClassName<SelectEmptyValueItemThemeType>(theme);

    return (
      <ItemRow
        {...rest}
        ref={ref}
        partName={DISPLAY_NAME}
        themeClassName={themeClassName}
        styles={ROW_STYLES}
      />
    );
  }
);

EmptyValueItem.displayName = DISPLAY_NAME;
