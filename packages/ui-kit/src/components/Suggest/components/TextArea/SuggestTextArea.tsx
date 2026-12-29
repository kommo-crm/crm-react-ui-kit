import React, { forwardRef } from 'react';
import { createPortal } from 'react-dom';
import cx from 'classnames';

import { TextArea } from '@ui-kit/components/TextArea';

import { useSuggestContext } from '../../Suggest.context';
import { TEXT_AREA_DISPLAY_NAME } from '../../Suggest.parts';

import { useFieldPart } from '../Field';

import { type SuggestTextAreaProps } from './TextArea.props';

import s from './SuggestTextArea.module.css';

type T = HTMLTextAreaElement;

export const SuggestTextArea = forwardRef<T, SuggestTextAreaProps>(
  (props, ref) => {
    const { isPlaceholderVisibleOnFocus = true, className, ...rest } = props;

    const { refs, frame, spinner } = useFieldPart(TEXT_AREA_DISPLAY_NAME, ref);
    const { themeClassName } = useSuggestContext(TEXT_AREA_DISPLAY_NAME);

    /**
     * `TextArea` has no place for an icon, so the spinner goes into its frame
     * through a portal.
     */
    return (
      <>
        <TextArea
          {...rest}
          ref={refs}
          isPlaceholderVisibleOnFocus={isPlaceholderVisibleOnFocus}
          className={cx(s.textarea, themeClassName, className)}
        />
        {frame &&
          spinner &&
          createPortal(<span className={s.spinner}>{spinner}</span>, frame)}
      </>
    );
  }
);

SuggestTextArea.displayName = TEXT_AREA_DISPLAY_NAME;
