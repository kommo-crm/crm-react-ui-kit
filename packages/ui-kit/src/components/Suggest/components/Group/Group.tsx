import React, {
  type CSSProperties,
  forwardRef,
  type MouseEvent,
  useContext,
  useId,
  useRef,
} from 'react';
import cx from 'classnames';

import { type CrmUiKitCSSProperties } from '@ui-kit/lib/theme';

import { GROUP_DISPLAY_NAME, LIST_DISPLAY_NAME } from '../../Suggest.parts';

import { GroupSlotContext } from './Group.context';
import { type GroupProps } from './Group.props';

import s from './SuggestGroup.module.css';

type L = HTMLLIElement;

export const SuggestGroup = forwardRef<L, GroupProps>((props, ref) => {
  const { title, backgroundColor, className, onClick, ...rest } = props;

  const slot = useContext(GroupSlotContext);
  const titleId = useId();
  const titleRef = useRef<HTMLDivElement>(null);

  if (!slot) {
    throw new Error(
      `\`${GROUP_DISPLAY_NAME}\` must be a direct child of \`${LIST_DISPLAY_NAME}\``
    );
  }

  const { index, groupsCount, options, onTitleClick } = slot;
  const isStack = slot.stickyTitles === 'stack';

  const titleStyle: CSSProperties & CrmUiKitCSSProperties = {
    backgroundColor,
    '--crm-ui-kit-option-group-index': String(index),
    '--crm-ui-kit-option-groups-count': String(groupsCount),
  };

  /**
   * The click is handled on the `li`, after the handler of the consumer:
   * it can prevent the scroll.
   */
  const handleClick = (event: MouseEvent<L>) => {
    onClick?.(event);

    if (
      !event.defaultPrevented &&
      event.target instanceof Node &&
      titleRef.current?.contains(event.target)
    ) {
      onTitleClick(event, index);
    }
  };

  /**
   * The options that are shown come from the slot, in place of `children`
   * in `rest`.
   */
  return (
    <GroupSlotContext.Provider value={null}>
      <li
        {...rest}
        ref={ref}
        role="presentation"
        className={cx(s.group, { [s.group_stack]: isStack }, className)}
        onClick={handleClick}
      >
        <div
          ref={titleRef}
          id={titleId}
          role="presentation"
          className={cx(s.title, isStack ? s.title_stack : s.title_single)}
          style={titleStyle}
          title={title}
        >
          <span className={s.title_text}>{title}</span>
        </div>
        <ul role="group" aria-labelledby={titleId} className={s.options}>
          {options}
        </ul>
      </li>
    </GroupSlotContext.Provider>
  );
});

SuggestGroup.displayName = GROUP_DISPLAY_NAME;
