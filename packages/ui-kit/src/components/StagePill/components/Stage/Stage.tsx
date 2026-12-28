import React, { forwardRef } from 'react';

import {
  ColorPill,
  ColorPillPrimarySmallTheme,
} from '@ui-kit/components/ColorPill';

import { type StageProps } from './Stage.props';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'StagePill.Stage';

export const Stage = forwardRef<El, StageProps>((props, ref) => {
  return <ColorPill {...props} ref={ref} theme={ColorPillPrimarySmallTheme} />;
});

Stage.displayName = DISPLAY_NAME;
