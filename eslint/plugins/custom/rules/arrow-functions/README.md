# custom/arrow-functions

Functions in the sources of the UI kit are arrow functions.

## Why

The kit writes components, hooks and helpers in one way, and the choice between `function` and an arrow does not come up in a review. The rules of ESLint do not cover it: `func-style` accepts `const getWidth = function () {}` and reports generators, and `prefer-arrow-callback` checks only callbacks.

## What it reports

Bad:

```ts
function getWidth() {
  return 100;
}

const getHeight = function () {
  return 100;
};
```

Good:

```ts
const getWidth = () => 100;

const getHeight = () => 100;
```

## What it skips

An arrow cannot replace these, or the code gets worse with it:

- methods, getters and setters of classes and objects, and constructors;
- generators;
- the implementation of a function with overload signatures.

## How to fix

There is no autofix: an arrow has no `this` and no `arguments` of its own, and it cannot be called above its declaration. Check these three things when you rewrite a function.
