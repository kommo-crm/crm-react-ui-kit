import React, { memo } from 'react';

import { useDataListItem } from '../../DataList.context';
import { type DataListEntry } from '../../DataList.props';
import { Item } from '../Item/Item';
import { Term } from '../Term/Term';
import { Value } from '../Value/Value';
import { Hint } from '../Hint/Hint';

interface RowProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  entry: DataListEntry<any>;
}

const RowContent = ({ entry }: RowProps) => {
  const { id, hintId, errorId } = useDataListItem();

  const {
    source,
    renderTerm,
    renderValue,
    renderHint,
    isInvalid = false,
    isDisabled = false,
    isField = false,
    termWidth,
    termMinWidth,
    termMaxWidth,
  } = entry;

  const termContext = { id, source, isInvalid, isDisabled };
  const valueContext = { ...termContext, hintId, errorId };

  return (
    <>
      <Term
        htmlFor={isField ? id : undefined}
        width={termWidth}
        minWidth={termMinWidth}
        maxWidth={termMaxWidth}
      >
        {renderTerm?.(termContext)}
      </Term>
      <Value>
        {renderValue?.(valueContext)}
        {renderHint && <Hint>{renderHint(valueContext)}</Hint>}
      </Value>
    </>
  );
};

const areDepsEqual = (
  prev: readonly unknown[],
  next: readonly unknown[]
): boolean =>
  prev.length === next.length &&
  prev.every((value, index) => Object.is(value, next[index]));

/**
 * Render functions are not compared: the row is re-rendered only when
 * its flags, term sizes or `deps` change. Without `deps` it is always
 * re-rendered.
 */
const areEqual = (prev: RowProps, next: RowProps): boolean => {
  const a = prev.entry;
  const b = next.entry;

  if (!a.deps || !b.deps) {
    return false;
  }

  return (
    a.key === b.key &&
    Boolean(a.isInvalid) === Boolean(b.isInvalid) &&
    a.invalidDescription === b.invalidDescription &&
    Boolean(a.isDisabled) === Boolean(b.isDisabled) &&
    Boolean(a.isField) === Boolean(b.isField) &&
    Boolean(a.renderTerm) === Boolean(b.renderTerm) &&
    Boolean(a.renderValue) === Boolean(b.renderValue) &&
    Boolean(a.renderHint) === Boolean(b.renderHint) &&
    a.termWidth === b.termWidth &&
    a.termMinWidth === b.termMinWidth &&
    a.termMaxWidth === b.termMaxWidth &&
    areDepsEqual(a.deps, b.deps)
  );
};

export const Row = memo(
  ({ entry }: RowProps) => (
    <Item
      isDisabled={entry.isDisabled}
      isInvalid={entry.isInvalid}
      invalidDescription={entry.invalidDescription}
    >
      <RowContent entry={entry} />
    </Item>
  ),
  areEqual
);

Row.displayName = 'DataList.Row';
