import React, {
  type ForwardedRef,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';

import { Spinner, SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';

import { mergeRefs } from '@ui-kit/lib/utils';

import { type SuggestFieldElement } from '../../Suggest.types';

import { useFieldContext } from './Field.context';

/**
 * Connects a field of the kit to `Suggest.Field`: tells its frame and gives
 * the spinner.
 */
export const useFieldPart = <Element extends SuggestFieldElement>(
  partName: string,
  ref: ForwardedRef<Element>
) => {
  const { isSpinnerShown, frame, setFrame, setAfter } =
    useFieldContext(partName);

  const nativeRef = useRef<Element>(null);
  const refs = useMemo(() => mergeRefs(nativeRef, ref), [ref]);

  /**
   * The fields of the kit render the native element right inside the frame,
   * without the text of an error: the list stands under the frame.
   */
  useLayoutEffect(() => {
    setFrame(nativeRef.current?.parentElement ?? null);

    return () => setFrame(null);
  }, [setFrame]);

  return {
    refs,
    frame,
    setAfter,
    spinner: isSpinnerShown ? <Spinner theme={SpinnerPrimaryTheme} /> : null,
  };
};
