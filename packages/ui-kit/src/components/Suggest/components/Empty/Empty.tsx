import React, { forwardRef } from 'react';

import { EMPTY_DISPLAY_NAME } from '../../Suggest.parts';

import { StatusRow } from '../Status';

import { type EmptyProps } from './Empty.props';

type D = HTMLDivElement;

export const SuggestEmpty = forwardRef<D, EmptyProps>((props, ref) => (
  <StatusRow {...props} ref={ref} role="status" />
));

SuggestEmpty.displayName = EMPTY_DISPLAY_NAME;
