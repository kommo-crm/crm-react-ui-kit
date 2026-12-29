import React, { forwardRef, useContext, useId, useRef } from 'react';
import cx from 'classnames';

import { GROUP_DISPLAY_NAME, OPTIONS_DISPLAY_NAME } from '../../Select.parts';

import { GroupTitleSlotContext } from '../GroupTitle/GroupTitle.context';

import { GroupSlotContext } from './Group.context';
import { type SelectGroupProps } from './Group.props';

import s from './SelectGroup.module.css';

export const SelectGroup = forwardRef<HTMLLIElement, SelectGroupProps>(
  (props, ref) => {
    const { 'aria-label': ariaLabel, className, onClick, ...rest } = props;

    const generatedTitleId = useId();
    const titleRef = useRef<HTMLDivElement>(null);
    const slot = useContext(GroupSlotContext);

    if (!slot) {
      throw new Error(
        `\`${GROUP_DISPLAY_NAME}\` must be a direct child of \`${OPTIONS_DISPLAY_NAME}\``
      );
    }

    const { index, title, options, isListbox, stickyTitles, onTitleClick } =
      slot;

    const titleId = title?.props.id ?? generatedTitleId;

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

    const nameProps =
      ariaLabel === undefined && title
        ? { 'aria-labelledby': titleId }
        : { 'aria-label': ariaLabel };

    /**
     * The title and the options that are shown come from the slot, in place
     * of `children` in `rest`.
     */
    return (
      <GroupSlotContext.Provider value={null}>
        <li
          {...itemProps}
          ref={ref}
          className={cx(
            { [s.group_stack]: stickyTitles === 'stack' },
            className
          )}
        >
          {title ? (
            <GroupTitleSlotContext.Provider
              value={{
                id: titleId,
                titleRef,
                index: slot.titleIndex,
                count: slot.titlesCount,
                stickyTitles,
              }}
            >
              {title}
            </GroupTitleSlotContext.Provider>
          ) : (
            /**
             * `useGroupTitles` takes the first child of a group for its title
             * and measures the height of the titles by the first group.
             */
            <div
              aria-hidden
              className={s.no_title}
              style={{ height: slot.titleHeight }}
            />
          )}
          <ul
            {...nameProps}
            role={isListbox ? 'group' : 'list'}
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
