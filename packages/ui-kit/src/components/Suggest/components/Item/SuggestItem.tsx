import React, { forwardRef, memo, type MouseEvent, useContext } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import {
  GROUP_DISPLAY_NAME,
  ITEM_DISPLAY_NAME,
  LIST_DISPLAY_NAME,
} from '../../Suggest.parts';
import { findText } from '../../utils/findText';
import { getItemText } from '../../utils/getItemText';

import { ItemSlotContext } from './Item.context';
import { type ItemProps } from './Item.props';
import { type SuggestItemThemeType } from './Item.themes';

import s from './SuggestItem.module.css';

type L = HTMLLIElement;

const Item = forwardRef<L, ItemProps>((props, ref) => {
  const { theme, item, className, onClick, onMouseMove, ...rest } = props;

  const themeClassName = useThemeClassName<SuggestItemThemeType>(theme);

  const slot = useContext(ItemSlotContext);

  if (!slot) {
    throw new Error(
      `\`${ITEM_DISPLAY_NAME}\` must be a direct child of \`${LIST_DISPLAY_NAME}\` or \`${GROUP_DISPLAY_NAME}\``
    );
  }

  const { id, isActive, isSelected, highlight, onSelect, onHover } = slot;

  const handleClick = (event: MouseEvent<L>) => {
    onClick?.(event);

    if (!event.defaultPrevented) {
      onSelect();
    }
  };

  /**
   * The list that scrolls under a still pointer does not move it, so the option
   * chosen by the arrows stays highlighted.
   */
  const handleMouseMove = (event: MouseEvent<L>) => {
    onMouseMove?.(event);

    if (!event.defaultPrevented && !isActive) {
      onHover();
    }
  };

  const found =
    typeof item.option === 'string' ? findText(item.option, highlight) : null;

  /**
   * The option has no keys of its own: the focus stays in the field, which
   * handles them.
   */
  const optionProps = {
    id,
    'role': 'option',
    'aria-selected': isSelected,
    'onClick': handleClick,
    'onMouseMove': handleMouseMove,
  };

  return (
    <li
      title={getItemText(item)}
      {...rest}
      {...optionProps}
      ref={ref}
      className={cx(
        s.item,
        { [s.active]: isActive },
        themeClassName,
        className
      )}
    >
      {found ? (
        <>
          {found.before}
          <mark className={s.highlight}>{found.match}</mark>
          {found.after}
        </>
      ) : (
        item.option
      )}
    </li>
  );
});

Item.displayName = ITEM_DISPLAY_NAME;

/**
 * The consumer creates the elements of all options on each letter: an option
 * with the same `item` and the same place does not render again.
 */
export const SuggestItem = memo(Item);

SuggestItem.displayName = ITEM_DISPLAY_NAME;
