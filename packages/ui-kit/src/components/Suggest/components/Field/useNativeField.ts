import { useCallback, useLayoutEffect, useState } from 'react';

import { useSuggestContext } from '../../Suggest.context';
import { FIELD_DISPLAY_NAME } from '../../Suggest.parts';
import { type SuggestFieldElement } from '../../Suggest.types';

const isFieldElement = (element: HTMLElement): element is SuggestFieldElement =>
  element.tagName === 'INPUT' || element.tagName === 'TEXTAREA';

/**
 * Reads the element: the state follows it only in the next render.
 */
export const canEdit = (native: SuggestFieldElement) =>
  !native.matches(':disabled') && !native.readOnly;

/**
 * Returns the fieldsets that can turn the field off.
 */
const getFieldsets = (native: Element) => {
  const fieldsets: Element[] = [];
  let fieldset = native.closest('fieldset');

  while (fieldset) {
    fieldsets.push(fieldset);
    fieldset = fieldset.parentElement?.closest('fieldset') ?? null;
  }

  return fieldsets;
};

/**
 * Finds the native element of the field and follows whether the user can edit
 * it. The element knows it better than the props: a field of the consumer names
 * them in its own way, and a `fieldset` turns it off from outside.
 */
export const useNativeField = () => {
  const { inputRef } = useSuggestContext(FIELD_DISPLAY_NAME);

  const [native, setNative] = useState<SuggestFieldElement | null>(null);
  const [isEditable, setIsEditable] = useState(false);

  /**
   * `Slot` gives a new ref on each render, so the new props of the field are
   * read here too.
   */
  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (element && !isFieldElement(element)) {
        throw new Error(
          `The field in \`${FIELD_DISPLAY_NAME}\` must pass \`ref\` to an \`input\` or a \`textarea\``
        );
      }

      inputRef.current = element;
      setNative(element);
      setIsEditable(element !== null && canEdit(element));
    },
    [inputRef]
  );

  /**
   * The field can turn itself off without a render of `Suggest`.
   */
  useLayoutEffect(() => {
    if (!native) {
      return undefined;
    }

    const observer = new MutationObserver(() => setIsEditable(canEdit(native)));

    [native, ...getFieldsets(native)].forEach((element) =>
      observer.observe(element, { attributeFilter: ['disabled', 'readonly'] })
    );

    return () => observer.disconnect();
  }, [native]);

  /**
   * For the handlers: the consumer can turn the field on and focus it in one
   * commit, before the render with the new `isEditable`.
   */
  const checkEditable = useCallback(
    () => inputRef.current !== null && canEdit(inputRef.current),
    [inputRef]
  );

  return { ref, native, isEditable, checkEditable };
};
