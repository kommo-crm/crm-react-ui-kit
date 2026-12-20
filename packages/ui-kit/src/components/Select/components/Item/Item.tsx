import React, { forwardRef, MouseEvent, useCallback, useContext } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { noop } from '@ui-kit/utils';

import { useSelectContext } from '../../Select.context';
import { getSelectItemTitle } from '../../Select.types';

import { ContentPresenceContext } from '../Content/Content.context';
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
    index: indexProp,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<SelectItemThemeType>(theme);

  const {
    value: selected,
    onChange = noop,
    onHoveredIndexChange,
    hoveredIndex,
  } = useSelectContext(DISPLAY_NAME);

  const { option, value } = item;

  const inContent = useContext(ContentPresenceContext);
  const visibleIndex = useContext(ItemIndexContext);
  const visibleId = useContext(ItemIdContext);
  const index = inContent ? (visibleIndex ?? indexProp) : indexProp;
  const optionId = inContent ? visibleId : null;

  const handleClick = useCallback(
    (e: MouseEvent) => {
      e.preventDefault();

      if (index !== undefined) {
        onHoveredIndexChange(index);
      }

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
