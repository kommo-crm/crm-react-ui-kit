import React, {
  forwardRef,
  type MouseEvent,
  useContext,
  useId,
  useRef,
} from 'react';
import cx from 'classnames';

import { GROUP_DISPLAY_NAME, LIST_DISPLAY_NAME } from '../../Suggest.parts';

import { GroupTitleSlotContext } from '../GroupTitle';

import { GroupSlotContext } from './Group.context';
import { type GroupProps } from './Group.props';

import s from './SuggestGroup.module.css';

type L = HTMLLIElement;

export const SuggestGroup = forwardRef<L, GroupProps>((props, ref) => {
  const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    className,
    onClick,
    ...rest
  } = props;

  const slot = useContext(GroupSlotContext);
  const ownTitleId = useId();
  const titleRef = useRef<HTMLDivElement>(null);

  if (!slot) {
    throw new Error(
      `\`${GROUP_DISPLAY_NAME}\` must be a direct child of \`${LIST_DISPLAY_NAME}\``
    );
  }

  const {
    title,
    titleIndex,
    titlesCount,
    stickyTitles,
    options,
    onTitleClick,
  } = slot;

  const titleId = title?.props.id ?? ownTitleId;
  const hasTitleName = title && !ariaLabel;

  /**
   * The click is handled on the `li`, after the handlers of the consumer:
   * they can prevent the scroll.
   */
  const handleClick = (event: MouseEvent<L>) => {
    onClick?.(event);

    if (
      !event.defaultPrevented &&
      event.target instanceof Node &&
      titleRef.current?.contains(event.target)
    ) {
      onTitleClick(event, titleIndex);
    }
  };

  /**
   * The title and the shown options come from the slot, in place of `children`
   * in `rest`.
   */
  return (
    <GroupSlotContext.Provider value={null}>
      <li
        {...rest}
        ref={ref}
        role="presentation"
        className={cx(
          s.group,
          stickyTitles === 'stack' && s.group_stack,
          className
        )}
        onClick={handleClick}
      >
        {title && (
          <GroupTitleSlotContext.Provider
            value={{
              id: titleId,
              titleRef,
              index: titleIndex,
              count: titlesCount,
              stickyTitles,
            }}
          >
            {title}
          </GroupTitleSlotContext.Provider>
        )}
        <ul
          role="group"
          aria-label={ariaLabel}
          aria-labelledby={
            ariaLabelledBy ?? (hasTitleName ? titleId : undefined)
          }
          className={s.options}
        >
          {options}
        </ul>
      </li>
    </GroupSlotContext.Provider>
  );
});

SuggestGroup.displayName = GROUP_DISPLAY_NAME;
