import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import { getPlainText } from '@ui-kit/lib/react';

import { type PipelineProps } from './Pipeline.props';
import { type StagePillPipelineThemeType } from './Pipeline.themes';

import s from './StagePillPipeline.module.css';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'StagePill.Pipeline';

export const Pipeline = forwardRef<El, PipelineProps>((props, ref) => {
  const {
    theme,
    children,
    title = getPlainText(children),
    className,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<StagePillPipelineThemeType>(theme);

  return (
    <span
      {...rest}
      ref={ref}
      title={title}
      className={cx(s.stage_pill_pipeline, themeClassName, className)}
    >
      {children}
    </span>
  );
});

Pipeline.displayName = DISPLAY_NAME;
