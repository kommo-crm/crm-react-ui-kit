import { useId } from 'react';

import { useRegisteredPart } from '@ui-kit/hooks/useRegisteredPart';

/**
 * Tells the modal the id of its part while the part is mounted, so the ARIA
 * attributes never point to a missing element.
 */
export const useRegisteredId = (
  customId: string | undefined,
  onIdChange: (id: string | undefined) => void
) => {
  const generatedId = useId();

  const id = customId ?? generatedId;

  useRegisteredPart(id, onIdChange);

  return id;
};
