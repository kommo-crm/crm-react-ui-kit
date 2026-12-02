import React from 'react';

import { type DataListTag } from './DataList.context';
import { type DataListTheme } from './DataList.themes';
import { type ItemProps } from './components/Item/Item.props';
import { type TermProps } from './components/Term/Term.props';
import { type ValueProps } from './components/Value/Value.props';
import { type HintProps } from './components/Hint/Hint.props';

/**
 * CSS size. A number is treated as pixels, a string is used as is.
 */
export type DataListSize = number | string;

export interface DataListTermContext<TSource = unknown> {
  /**
   * Id of the control. Matches `htmlFor` of the term when `isField` is set.
   */
  id: string;
  /**
   * `source` of the entry.
   */
  source: TSource | undefined;
  /**
   * `isInvalid` of the entry.
   */
  isInvalid: boolean;
  /**
   * `isDisabled` of the entry.
   */
  isDisabled: boolean;
}

export interface DataListValueContext<TSource = unknown>
  extends DataListTermContext<TSource> {
  /**
   * Id of the hint container.
   *
   * Pass it to the control as `aria-describedby`.
   */
  hintId: string;
  /**
   * Id of the invalid tooltip.
   *
   * Pass it to the control as `aria-errormessage`.
   */
  errorId: string;
}

export interface DataListEntry<TSource = unknown> {
  /**
   * Unique key of the entry.
   */
  key: string | number;
  /**
   * Arbitrary payload, passed to the render functions as is.
   */
  source?: TSource;
  /**
   * Renders the term (label).
   */
  renderTerm?: (context: DataListTermContext<TSource>) => React.ReactNode;
  /**
   * Renders the value (usually a control).
   */
  renderValue?: (context: DataListValueContext<TSource>) => React.ReactNode;
  /**
   * Renders the hint under the value.
   *
   * The validation error is not rendered here, use `invalidDescription`.
   * The hint container is rendered only when this method is passed.
   */
  renderHint?: (context: DataListValueContext<TSource>) => React.ReactNode;
  /**
   * Is the entry invalid. Passed to the render functions.
   *
   * @default false
   */
  isInvalid?: boolean;
  /**
   * Error text. Shown in the tooltip next to the control
   * when `isInvalid` is set.
   */
  invalidDescription?: string;
  /**
   * Shows the error tooltip with `invalidDescription` next to the control
   * of the entry.
   *
   * Overrides `shouldShowErrorTooltip` of the list.
   * Enable it if the control has no own tooltip.
   *
   */
  shouldShowErrorTooltip?: boolean;
  /**
   * Is the entry disabled. Dims the term and the hint, the control
   * should be disabled by the consumer.
   *
   * @default false
   */
  isDisabled?: boolean;
  /**
   * Renders the term as `<label htmlFor={id}>`.
   *
   * @default false
   */
  isField?: boolean;
  /**
   * Values the row depends on.
   *
   * The row is re-rendered only when they (shallowly) change.
   * If omitted, the row is re-rendered on every render of the list.
   */
  deps?: readonly unknown[];
}

export interface DataListProps<TSource = unknown>
  extends React.HTMLAttributes<HTMLElement> {
  /**
   * Object with CSS theme properties.
   */
  theme: DataListTheme;
  /**
   * Root tag family.
   *
   * `dl` renders `dl` / `dt` / `dd` (a list of terms and values),
   * `div` renders plain `div`s (use it for forms). In the `div` mode the
   * `dl` / `dt` / `dd` semantics is lost: terms and values have no roles.
   *
   * @default 'dl'
   */
  as?: DataListTag;
  /**
   * Shows the error tooltip with `invalidDescription` next to the control
   * of an invalid item.
   *
   * Enable it if the control has no own tooltip.
   *
   * The tooltip is positioned absolutely inside `DataList.Value` (to the
   * right of it), so it is clipped by an ancestor with `overflow: hidden`
   * and can go out of the viewport near the right edge.
   *
   * @default false
   */
  shouldShowErrorTooltip?: boolean;
  /**
   * Width of the term column, a number is treated as pixels.
   *
   * @default '38%'
   */
  termWidth?: DataListSize;
  /**
   * Entries rendered with the render functions.
   * Rendered before `children`.
   */
  data?: DataListEntry<TSource>[];
}

export interface DataListType {
  <TSource = unknown>(
    props: DataListProps<TSource> & React.RefAttributes<HTMLElement>
  ): React.ReactElement | null;
  displayName?: string;
  /**
   * The same component, for the pure compound usage.
   */
  Root: DataListType;
  /**
   * Row of the list: `Term` + `Value`.
   */
  Item: React.ForwardRefExoticComponent<
    ItemProps & React.RefAttributes<HTMLDivElement>
  >;
  /**
   * Term (label) of the row.
   */
  Term: React.ForwardRefExoticComponent<
    TermProps & React.RefAttributes<HTMLElement>
  >;
  /**
   * Value of the row, put the control and `Hint` here.
   */
  Value: React.ForwardRefExoticComponent<
    ValueProps & React.RefAttributes<HTMLElement>
  >;
  /**
   * Hint under the control. Put it inside `Value`.
   */
  Hint: React.ForwardRefExoticComponent<
    HintProps & React.RefAttributes<HTMLDivElement>
  >;
}
