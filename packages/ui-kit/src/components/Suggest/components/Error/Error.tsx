import React, { forwardRef } from 'react';

import { ERROR_DISPLAY_NAME } from '../../Suggest.parts';

import { StatusRow } from '../Status';

import { type ErrorProps } from './Error.props';

type D = HTMLDivElement;

export const SuggestError = forwardRef<D, ErrorProps>((props, ref) => (
  <StatusRow {...props} ref={ref} role="alert" isError />
));

SuggestError.displayName = ERROR_DISPLAY_NAME;
