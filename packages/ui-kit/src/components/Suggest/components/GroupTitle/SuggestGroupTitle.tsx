import React, {
  type CSSProperties,
  forwardRef,
  useContext,
  useMemo,
} from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type CrmUiKitCSSProperties } from '@ui-kit/lib/theme';
import { mergeRefs } from '@ui-kit/lib/utils';

import {
  GROUP_DISPLAY_NAME,
  GROUP_TITLE_DISPLAY_NAME,
} from '../../Suggest.parts';

import { GroupTitleSlotContext } from './GroupTitle.context';
import { type GroupTitleProps } from './GroupTitle.props';
import { type SuggestGroupTitleThemeType } from './GroupTitle.themes';

import s from './SuggestGroupTitle.module.css';

type D = HTMLDivElement;

export const SuggestGroupTitle = forwardRef<D, GroupTitleProps>(
  (props, ref) => {
    const {
      theme,
      backgroundColor,
      children,
      title = typeof children === 'string' ? children : undefined,
      className,
      style,
      ...rest
    } = props;

    const themeClassName = useThemeClassName<SuggestGroupTitleThemeType>(theme);

    const slot = useContext(GroupTitleSlotContext);
    const titleRef = slot?.titleRef;
    const refs = useMemo(() => mergeRefs(titleRef, ref), [titleRef, ref]);

    if (!slot) {
      throw new Error(
        `\`${GROUP_TITLE_DISPLAY_NAME}\` must be a direct child of \`${GROUP_DISPLAY_NAME}\``
      );
    }

    const titleStyle: CSSProperties & CrmUiKitCSSProperties = {
      backgroundColor,
      ...style,
      '--crm-ui-kit-option-group-index': String(slot.index),
      '--crm-ui-kit-option-groups-count': String(slot.count),
    };

    return (
      <div
        {...rest}
        ref={refs}
        id={slot.id}
        role="presentation"
        className={cx(
          s.title,
          slot.stickyTitles === 'stack' ? s.title_stack : s.title_single,
          themeClassName,
          className
        )}
        style={titleStyle}
        title={title}
      >
        <span className={s.title_text}>{children}</span>
      </div>
    );
  }
);

SuggestGroupTitle.displayName = GROUP_TITLE_DISPLAY_NAME;
