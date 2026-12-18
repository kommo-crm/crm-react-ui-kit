import React, { forwardRef, MouseEvent, useCallback, useContext } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { noop, omit } from '@ui-kit/utils';

import { useSelectContext } from '../../Select.context';
import { getSelectItemTitle } from '../../Select.types';

import Option from '../Option/Option';

import { ItemProps } from './Item.props';

import { ItemIdContext, ItemIndexContext } from './Item.context';

import { SelectItemThemeType } from './Item.theme';

import s from './Item.module.css';

const DISPLAY_NAME = 'Select.Item';

type L = HTMLLIElement;

export const Item = forwardRef<L, ItemProps>((props, ref) => {
  const {
    item,
    children,
    className,
    theme,
    title: titleProp,
    ...restProps
  } = props;

  /**
   * The position among the shown options comes from the options part:
   * the prop `index` is not read and does not reach the `li`.
   */
  const rest = omit(restProps, ['index']);

  const themeClassName = useThemeClassName<SelectItemThemeType>(theme);

  const {
    value: selected,
    onChange = noop,
    onHoveredIndexChange,
    hoveredIndex,
  } = useSelectContext(DISPLAY_NAME);

  const { option, value } = item;

  const index = useContext(ItemIndexContext) ?? -1;
  const optionId = useContext(ItemIdContext);

  const handleClick = useCallback(
    (e: MouseEvent) => {
      e.preventDefault();

      onHoveredIndexChange(index);

      onChange(item);
    },
    [onChange, item, index, onHoveredIndexChange]
  );

  const isSelected = selected?.value === value;
  const isHovered = hoveredIndex === index;

  /**
   *  Default-rendered <li> shows the native tooltip for the (possibly truncated)
   *  option. When `children` is provided, the consumer is in charge of composing
   *  their own tooltip (they can still pass `title` to <Select.Item> directly).
   */
  const title = titleProp ?? (children ? undefined : getSelectItemTitle(item));

  return (
    <li
      {...rest}
      ref={ref}
      title={title}
      className={cx(
        s.item,
        {
          [s.selected]: isSelected,
          [s.hovered]: isHovered,
        },
        className,
        themeClassName
      )}
      {...(optionId === null
        ? {}
        : { 'id': optionId, 'role': 'option', 'aria-selected': isSelected })}
      onClick={handleClick}
    >
      {children ? children : <Option>{option}</Option>}
    </li>
  );
});

Item.displayName = DISPLAY_NAME;
