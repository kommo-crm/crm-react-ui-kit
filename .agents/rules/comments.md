---
paths:
  - 'packages/**/*.ts'
  - 'packages/**/*.tsx'
  - 'packages/**/*.css'
---

# Comments

A comment is for the person who changes this code next and sees only its current version. Most code needs none.

## When to write one

- Write a comment when the code cannot show the reason: a choice that looks wrong, a limit that forces it, a case that breaks without it.

  ```tsx
  /* Bad: repeats the code */
  /**
   * Clear all timers when entering content
   */
  clearTimers();

  /* Good: the reason is not visible */
  /**
   * Keeps the focus in the field: a blur would commit the draft.
   */
  event.preventDefault();
  ```

- Give every prop that the component declares a JSDoc: Storybook shows it to the consumer. A field of an internal type gets one only when its name and type leave something out, such as the unit, the order or what `null` means.
- Explain a thing once, where it is declared, and not again where it is used.

## What to write

- Describe the code as it is. The history of a change belongs in the commit message. To warn about a rejected solution, say what breaks with it: "`onBlur` does not work here: Safari does not focus a button on click".
- Put the reason itself into the comment, not a reference to a contract, a review or an agreement.
- In the JSDoc of a function or a hook, tell the caller what it does, what it returns and which side effects it has. An explanation of the inside goes above the line it explains.
- In the JSDoc of a type, describe this type only. The fields of a nested type describe themselves.
- Above an `if`, say when the code enters the branch and why.
- Start with one sentence that is enough on its own. Add details after an empty line, only if they are needed.
