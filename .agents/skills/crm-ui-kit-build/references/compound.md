# Code of a compound component

The contract already has the parts, the files and the names. This page is about the code. The sample of the parts is `K/ForkGroup`, but it is released with one theme on the root: take the themes from `K/Accordion` and `K/Select`. `K/DatePicker` adds a context and a popup. The file names in `ForkGroup` are older than the rule: take them from the contract.

## Root

Attach the parts with `Object.assign`: TypeScript infers the type, so no cast is needed.

```tsx
const CardRoot = forwardRef<HTMLElement, CardProps>(
  ({ theme, className, ...rest }, ref) => {
    const themeClassName = useThemeClassName(theme);

    return (
      <article
        {...rest}
        ref={ref}
        className={cx(s.card, themeClassName, className)}
      />
    );
  }
);

CardRoot.displayName = 'Card';

export const Card = Object.assign(CardRoot, {
  /**
   * The heading of the card.
   */
  Title,
});
```

`index.ts` exports the props of a part under the name of the root: `export type { TitleProps as CardTitleProps } from './components/Title';`.

## Theme

Each part calls `useThemeClassName(theme)` and sets the class on its own element, like the root above. The theme class does not go through the context. A part also gets the variables of the parts around it through CSS inheritance: check that its stylesheet reads only the variables of its own theme, otherwise it loses them in another place of the tree.

A part that renders another kit component passes its `theme` on, as `Select.List` does. When the kit draws that component inside a part, such as a spinner, give it a theme whose values are the variables of the part: `'var(--crm-ui-kit-card-action-color)'`.

## Context

- Create it with `createComponentContext`. A part outside its root then throws an error with both names.
- `Provider` compares each prop by reference: give it stable functions, or every part renders again.
- Point `aria-labelledby` and `aria-controls` only to a part that is in the DOM now. An optional part registers its `id` when it mounts and removes it when it unmounts.

## Tests and docs

- Call `itFollowsComponentContract` for the root and for each part, with the root as `wrapper` when the part reads the context.
- Test a part outside its root, an optional part that is missing, and two components side by side on one page.
- In the `.mdx`, list the props of each part under a heading `Card.Title`.
- In the README, keep the reasons from the contract that a reader of the code would ask about, in a "Decisions" section.
