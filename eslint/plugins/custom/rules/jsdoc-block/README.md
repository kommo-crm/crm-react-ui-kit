# custom/jsdoc-block

Every comment is a multi-line JSDoc block.

## Why

Comments look the same in the whole repository, and an explanation above a prop always gets into the prop docs: a `//` comment there is lost without a message. `jsdoc/convert-to-jsdoc-comments` does not cover it: it checks the comments above functions and fields of types, and not the ones inside a function or above a constant.

## What it reports

Bad:

```ts
// Safari does not focus a button on click.
/* Safari does not focus a button on click. */
/** Safari does not focus a button on click. */
```

Good:

```ts
/**
 * Safari does not focus a button on click.
 */
```

It also reports a `@uikit-v2` marker of another form than `// @uikit-v2 Issue: #N` or `/* @uikit-v2 Issue: #N */`. In JSDoc the marker would be published in the prop docs.

## What it skips

Comments that a tool reads, because the tool depends on their syntax: `eslint-disable`, `@ts-expect-error`, `istanbul ignore`, `@vite-ignore`, a license, a shebang. The list is in [`constants.ts`](./constants.ts). When a new tool brings a directive of its own, add it there.

## How to fix

`eslint --fix` rewrites a comment that stands on its own lines, and joins `//` lines that follow each other into one block. Two cases stay for the author:

- a comment next to code needs a new place;
- a comment next to a `@uikit-v2` marker can be a part of it.

## The rule next to it

`jsdoc/multiline-blocks` checks where the text of a JSDoc comment starts and ends.
