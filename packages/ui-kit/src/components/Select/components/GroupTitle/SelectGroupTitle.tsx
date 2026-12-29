import React, { forwardRef, useContext, useMemo } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type CrmUiKitCSSProperties } from '@ui-kit/lib/theme';
import { mergeRefs } from '@ui-kit/lib/utils';

import {
  GROUP_DISPLAY_NAME,
  GROUP_TITLE_DISPLAY_NAME,
} from '../../Select.parts';

import { GroupTitleSlotContext } from './GroupTitle.context';
import { type SelectGroupTitleProps } from './GroupTitle.props';
import { type SelectGroupTitleThemeType } from './GroupTitle.theme';

import s from './SelectGroupTitle.module.css';

type D = HTMLDivElement;

export const SelectGroupTitle = forwardRef<D, SelectGroupTitleProps>(
  (props, ref) => {
    const {
      theme,
      children,
      className,
      style,
      title = typeof children === 'string' ? children : undefined,
      onMouseDown,
      ...rest
    } = props;

    const themeClassName = useThemeClassName<SelectGroupTitleThemeType>(theme);
    const slot = useContext(GroupTitleSlotContext);
    const titleRef = slot?.titleRef;
    const refs = useMemo(() => mergeRefs(titleRef, ref), [titleRef, ref]);

    if (!slot) {
      throw new Error(
        `\`${GROUP_TITLE_DISPLAY_NAME}\` must be the only title among the direct children of \`${GROUP_DISPLAY_NAME}\``
      );
    }

    const isStack = slot.stickyTitles === 'stack';

    const placeStyle: CrmUiKitCSSProperties = {
      '--crm-ui-kit-option-group-index': String(slot.index),
      '--crm-ui-kit-option-groups-count': String(slot.count),
    };

    /**
     * Keeps the focus where it is: a click on the title only scrolls the list.
     */
    const handleMouseDown = (event: React.MouseEvent<D>) => {
      onMouseDown?.(event);
      event.preventDefault();
    };

    return (
      <div
        {...rest}
        ref={refs}
        id={slot.id}
        role="presentation"
        className={cx(
          s.title,
          isStack ? s.title_stack : s.title_single,
          themeClassName,
          className
        )}
        style={isStack ? { ...style, ...placeStyle } : style}
        title={title}
        onMouseDown={handleMouseDown}
      >
        <span className={s.title_text}>{children}</span>
      </div>
    );
  }
);

SelectGroupTitle.displayName = GROUP_TITLE_DISPLAY_NAME;
