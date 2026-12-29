import React, { type ReactNode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';

import { InputLightTheme } from '@ui-kit/components/Input';

import {
  Suggest,
  type SuggestFieldProps,
  SuggestFieldTheme,
  type SuggestItem,
  SuggestItemTheme,
  type SuggestListProps,
  SuggestListTheme,
  type SuggestProps,
} from '@ui-kit/components/Suggest';

export const NORTHWIND: SuggestItem = { value: 1, option: 'Northwind Traders' };
export const BLUE_HARBOR: SuggestItem = { value: 2, option: 'Blue Harbor' };
export const NOVA: SuggestItem = { value: 3, option: 'Nova Logistics' };
export const HARBOR: SuggestItem = { value: 4, option: 'Harbor & Sons' };

export const ITEMS = [NORTHWIND, BLUE_HARBOR, NOVA, HARBOR];

export const renderItems = (items: SuggestItem[]) =>
  items.map((item) => (
    <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
  ));

export interface TreeProps {
  /**
   * Props of the root.
   */
  root?: Partial<SuggestProps>;
  /**
   * Props of `Suggest.Field`.
   */
  search?: Partial<SuggestFieldProps>;
  /**
   * Props of the field inside it.
   */
  field?: Partial<React.ComponentProps<typeof Suggest.Input>>;
  /**
   * Props of the list.
   */
  list?: Partial<SuggestListProps>;
  /**
   * Content of the list.
   */
  children?: ReactNode;
}

export const Tree = ({ root, search, field, list, children }: TreeProps) => (
  <Suggest {...(root as SuggestProps)}>
    <Suggest.Field
      {...({ theme: SuggestFieldTheme, ...search } as SuggestFieldProps)}
    >
      <Suggest.Input
        theme={InputLightTheme}
        aria-label="Company"
        placeholder="Company"
        {...field}
      />
    </Suggest.Field>
    <Suggest.List theme={SuggestListTheme} data-testid="panel" {...list}>
      {children ?? renderItems(ITEMS)}
    </Suggest.List>
  </Suggest>
);

export const renderSuggest = (props: TreeProps = {}) => {
  const onChange = jest.fn();
  const onTextChange = jest.fn();
  const getTree = ({ root, search, ...rest }: TreeProps) => (
    <>
      <Tree
        {...rest}
        root={{ onChange, ...root }}
        search={
          { onChange: onTextChange, ...search } as Partial<SuggestFieldProps>
        }
      />
      <button type="button">Next</button>
    </>
  );
  const view = render(getTree(props));

  return {
    onChange,
    onTextChange,
    update: (next: TreeProps) => view.rerender(getTree(next)),
  };
};

export const getField = () => screen.getByRole<HTMLInputElement>('combobox');

export const queryPanel = () => screen.queryByTestId('panel');

export const getOptions = () =>
  screen.queryAllByRole('option').map(({ textContent }) => textContent);

/**
 * Text of the option that the field points to.
 */
export const getHighlighted = () => {
  const id = getField().getAttribute('aria-activedescendant');

  return id ? document.getElementById(id)?.textContent : undefined;
};

export const getCompletionNode = () =>
  document.querySelector('span[aria-hidden="true"]');

export const getCompletion = () =>
  getCompletionNode()?.lastChild?.lastChild?.textContent;

export const querySpinner = () => document.querySelector('.spinner');

export const getFieldRoot = () => getField().closest('.field');

export const waitForFrame = () =>
  act(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      })
  );

/**
 * Selects the text with the mouse and releases the button outside the field.
 * `Input` focuses itself in the frame after a press.
 */
export const dragOutOfField = async () => {
  fireEvent.pointerDown(getField());
  fireEvent.mouseDown(getField());
  await waitForFrame();
  fireEvent.mouseUp(document.body);
  fireEvent.click(document.body, { detail: 1 });
};

/**
 * Without a target notifies all the observers that observe anything.
 */
export const notifyResize = (target?: Element | null) => {
  const { calls, results } = jest.mocked(ResizeObserver).mock;

  calls.forEach(([notify], index) => {
    const observer: jest.Mocked<ResizeObserver> = results[index].value;

    if (
      observer.observe.mock.calls.some(
        ([element]) => !target || element === target
      )
    ) {
      notify([], observer);
    }
  });
};

/**
 * jsdom has neither a layout nor `DOMRect`.
 */
export const createRect = (
  top: number,
  height: number,
  width = 300,
  left = 0
): DOMRect => ({
  x: left,
  y: top,
  top,
  left,
  right: left + width,
  bottom: top + height,
  width,
  height,
  toJSON: () => null,
});
