import React, { forwardRef, useContext, useId, useRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type CrmUiKitCSSProperties } from '@ui-kit/lib/theme';

import { GROUP_DISPLAY_NAME, OPTIONS_DISPLAY_NAME } from '../../Select.parts';

import { GroupSlotContext } from './Group.context';
import { type SelectGroupProps } from './Group.props';
import { type SelectGroupThemeType } from './Group.theme';

import s from './SelectGroup.module.css';

/**
 * Keeps the focus where it is: a click on the title only scrolls the list.
 */
const handleTitleMouseDown = (event: React.MouseEvent) => {
  event.preventDefault();
};

export const SelectGroup = forwardRef<HTMLLIElement, SelectGroupProps>(
  (props, ref) => {
    const { theme, title, className, onClick, ...rest } = props;

    const themeClassName = useThemeClassName<SelectGroupThemeType>(theme);
    const titleId = useId();
    const titleRef = useRef<HTMLDivElement>(null);
    const slot = useContext(GroupSlotContext);

    if (!slot) {
      throw new Error(
        `\`${GROUP_DISPLAY_NAME}\` must be a direct child of \`${OPTIONS_DISPLAY_NAME}\``
      );
    }

    const { index, options, isListbox, groupsCount, onTitleClick } = slot;
    const isStack = slot.stickyTitles === 'stack';

    const titleStyle: CrmUiKitCSSProperties = {
      '--crm-ui-kit-option-group-index': String(index),
      '--crm-ui-kit-option-groups-count': String(groupsCount),
    };

    /**
     * The click is handled on the `li`, after the handler of the consumer:
     * it can prevent the scroll.
     */
    const handleClick = (event: React.MouseEvent<HTMLLIElement>) => {
      onClick?.(event);

      if (
        !event.defaultPrevented &&
        titleRef.current?.contains(event.target as Node)
      ) {
        onTitleClick(event, index);
      }
    };

    const itemProps: React.ComponentPropsWithoutRef<'li'> = {
      ...rest,
      ...(isListbox ? { role: 'presentation' } : {}),
      onClick: handleClick,
    };

    /**
     * The options that are shown come from the slot, in place of `children`
     * in `rest`.
     */
    return (
      <GroupSlotContext.Provider value={null}>
        <li
          {...itemProps}
          ref={ref}
          className={cx(
            { [s.group_stack]: isStack },
            themeClassName,
            className
          )}
        >
          <div
            ref={titleRef}
            id={titleId}
            role="presentation"
            className={cx(s.title, isStack ? s.title_stack : s.title_single)}
            style={isStack ? titleStyle : undefined}
            title={title}
            onMouseDown={handleTitleMouseDown}
          >
            <span className={s.title_text}>{title}</span>
          </div>
          <ul
            role={isListbox ? 'group' : 'list'}
            aria-labelledby={titleId}
            className={s.options}
          >
            {options}
          </ul>
          {slot.rest}
        </li>
      </GroupSlotContext.Provider>
    );
  }
);

SelectGroup.displayName = GROUP_DISPLAY_NAME;
