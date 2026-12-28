import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { Pipeline } from './components/Pipeline';
import { Stage } from './components/Stage';
import { type StagePillProps } from './StagePill.props';
import { type StagePillThemeType } from './StagePill.themes';

import s from './StagePill.module.css';

type El = HTMLSpanElement;

const StagePillRoot = forwardRef<El, StagePillProps>((props, ref) => {
  const { theme, className, children, ...rest } = props;

  const themeClassName = useThemeClassName<StagePillThemeType>(theme);

  return (
    <span
      {...rest}
      ref={ref}
      className={cx(s.stage_pill, themeClassName, className)}
    >
      <span className={s.stage_pill_content}>{children}</span>
    </span>
  );
});

StagePillRoot.displayName = 'StagePill';

/**
 * Pipeline stage together with the name of its pipeline.
 */
export const StagePill = Object.assign(StagePillRoot, {
  /**
   * Name of the pipeline.
   */
  Pipeline,
  /**
   * Name of the stage on the background of its color.
   */
  Stage,
});
