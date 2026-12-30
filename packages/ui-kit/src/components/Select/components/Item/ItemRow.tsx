import React, { forwardRef, MouseEvent, useCallback, useContext } from 'react';
import cx from 'classnames';

import { noop } from '@ui-kit/utils';

import { useSelectContext } from '../../Select.context';
import { getSelectItemTitle } from '../../Select.types';

import { ContentPresenceContext } from '../Content/Content.context';
import Option from '../Option/Option';

import { type ItemRowProps } from './Item.props';

import { ItemSlotContext } from './Item.context';

type L = HTMLLIElement;

/**
 * Selectable row of the list without a look of its own.
 */
export const ItemRow = forwardRef<L, ItemRowProps>((props, ref) => {
  const {
    item,
    children,
    className,
    partName,
    themeClassName,
    styles,
    title: titleProp,
    index: indexProp,
    ...rest
  } = props;

  const {
    value: selected,
    onChange = noop,
    onHoveredIndexChange,
    hoveredIndex,
  } = useSelectContext(partName);

  const { option, value } = item;

  const inContent = useContext(ContentPresenceContext);
  const slot = useContext(ItemSlotContext);
  const index = inContent
    ? (slot?.index ?? indexProp)
    : (indexProp ?? slot?.index);
  const optionId = inContent ? (slot?.id ?? null) : null;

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
        styles.row,
        {
          [styles.selected]: isSelected,
          [styles.hovered]: isHovered,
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

ItemRow.displayName = 'Select.ItemRow';
