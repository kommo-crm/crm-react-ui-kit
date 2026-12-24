import React, {
  Children,
  Fragment,
  isValidElement,
  type PropsWithChildren,
  type ReactNode,
} from 'react';

/**
 * Replaces fragments with their content. `Children.map` joins the keys of the
 * nested levels, so every element keeps a unique and stable key.
 */
const flattenFragments = (children: ReactNode): ReactNode[] =>
  Children.map(children, (child) =>
    isValidElement<PropsWithChildren>(child) && child.type === Fragment
      ? flattenFragments(child.props.children)
      : child
  ) ?? [];

const isText = (child: ReactNode) =>
  typeof child === 'string' ||
  typeof child === 'number' ||
  (isValidElement(child) && child.type === 'br');

/**
 * A flex container does not render text of plain spaces. A non-breaking space
 * is visible content.
 */
const isBlank = (child: ReactNode) =>
  typeof child === 'string' && !/[^ \t\r\n]/.test(child);

/**
 * Wraps every run of text between elements in a `span`, because plain text
 * cannot have a margin. Elements stay as they are: a component that renders
 * nothing takes no space and keeps its state when the text next to it changes.
 */
export const wrapText = (children: ReactNode) => {
  const items: ReactNode[] = [];
  let run: ReactNode[] = [];

  const addRun = () => {
    if (run.every(isBlank)) {
      items.push(...run);
    } else {
      items.push(<span key={`text-${items.length}`}>{run}</span>);
    }

    run = [];
  };

  flattenFragments(children).forEach((child) => {
    if (isText(child)) {
      run.push(child);

      return;
    }

    addRun();
    items.push(child);
  });
  addRun();

  return items;
};
