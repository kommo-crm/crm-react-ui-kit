# custom/no-built-in-text

A component does not contain a text of its own.

## Why

The kit has no translations. A text written in a component stays in English in an application in any other language, and a name for a screen reader stays unnoticed, because nobody sees it on the screen.

## What it reports

A text with at least two letters in a row, in three places:

- the markup: `<span>Close</span>`, `<span>{'Close'}</span>`;
- an attribute that a person sees or a screen reader reads: `aria-label`, `placeholder`, `title` and the others in [`constants.ts`](./constants.ts);
- the default of such a prop: `({ 'aria-label': label = 'Close' })`.

It looks for the text in both branches of a ternary, on both sides of `||`, `&&`, `??` and `+`, and inside a template.

Bad:

```tsx
<input aria-label="Color code" />
```

Good:

```tsx
<input aria-label={labels.input} />
```

## What it skips

- Symbols, numbers and single letters: `%`, `100`, `x`.
- A string that is compared and not shown: `typeof children === 'string' ? … : …`.
- The content of `<style>`.

`eslint.config.mjs` leaves out tests and stories: they stand for the application and pass the texts.

## How to fix

Take the text from the consumer and make the prop required: `labels` for the texts inside the component, `aria-label` for the name of the element that receives the rest props. A default in English hides the same problem.

## What it does not see

The rule reads one expression and does not follow a variable, so a text that comes through a constant or a function passes. The reviewer looks for these.
