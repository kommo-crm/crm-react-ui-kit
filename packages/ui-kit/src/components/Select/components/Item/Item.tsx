import React, { forwardRef } from 'react';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { ItemProps } from './Item.props';

import { SelectItemThemeType } from './Item.theme';

import { ItemRow } from './ItemRow';

import s from './Item.module.css';

const DISPLAY_NAME = 'Select.Item';

const ROW_STYLES = { row: s.item, selected: s.selected, hovered: s.hovered };

type L = HTMLLIElement;

export const Item = forwardRef<L, ItemProps>((props, ref) => {
  const { theme, ...rest } = props;

  const themeClassName = useThemeClassName<SelectItemThemeType>(theme);

  return (
    <ItemRow
      {...rest}
      ref={ref}
      partName={DISPLAY_NAME}
      themeClassName={themeClassName}
      styles={ROW_STYLES}
    />
  );
});

Item.displayName = DISPLAY_NAME;
