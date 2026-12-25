import React, { forwardRef } from 'react';
import cx from 'classnames';

import { getPlainText } from '@ui-kit/lib/react';

import { type PipelineProps } from './Pipeline.props';

import s from './StagePillPipeline.module.css';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'StagePill.Pipeline';

export const Pipeline = forwardRef<El, PipelineProps>((props, ref) => {
  const {
    children,
    title = getPlainText(children),
    className,
    ...rest
  } = props;

  return (
    <span
      {...rest}
      ref={ref}
      title={title}
      className={cx(s.stage_pill_pipeline, className)}
    >
      {children}
    </span>
  );
});

Pipeline.displayName = DISPLAY_NAME;
