import React, { forwardRef, useContext, useId } from 'react';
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
    const { theme, title, className, ...rest } = props;

    const themeClassName = useThemeClassName<SelectGroupThemeType>(theme);
    const titleId = useId();
    const slot = useContext(GroupSlotContext);

    if (!slot) {
      throw new Error(
        `\`${GROUP_DISPLAY_NAME}\` must be a direct child of \`${OPTIONS_DISPLAY_NAME}\``
      );
    }

    const { index, options, isListbox, scrollToGroup } = slot;

    const titleStyle: CrmUiKitCSSProperties = {
      '--crm-ui-kit-option-group-index': String(index),
    };

    const listboxProps = isListbox
      ? { 'role': 'group', 'aria-labelledby': titleId }
      : {};

    /**
     * The options that are shown come from the slot, in place of `children`
     * in `rest`.
     */
    return (
      <GroupSlotContext.Provider value={null}>
        <li
          {...rest}
          {...listboxProps}
          ref={ref}
          className={cx(s.group, themeClassName, className)}
        >
          <div
            id={titleId}
            role="presentation"
            className={s.title}
            style={titleStyle}
            title={title}
            onMouseDown={handleTitleMouseDown}
            onClick={() => scrollToGroup(index)}
          >
            <span className={s.title_text}>{title}</span>
          </div>
          <ul
            className={s.options}
            {...(isListbox
              ? { role: 'presentation' }
              : { 'role': 'list', 'aria-labelledby': titleId })}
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
