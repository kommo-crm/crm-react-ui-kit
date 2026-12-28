# Reading the existing application

The result is `.contracts/<Name>/existing-app.md`. Only read that project: its files, branches and dependencies stay as they are. Write down the commit you read.

## Find the places

- By name: the component, its synonyms, its translations.
- By look: search the stylesheets for the height, the radius and the border from the design. Local copies often have a name you would not guess.
- For a component that the kit already has: by its import.

Compare the search with "find references" of the language server: each of them misses some places.

## Read each place

Write down, with `file:line`:

- the props and the values passed; for a value from data, its type and an example, such as a color with or without `#`;
- the states, and who changes them: the user, the data or both;
- the keyboard and the focus;
- styles that reach inside a kit component: a selector for its inner `button` or `svg`, a part of its class name, `!important`;
- lint rules of that project that limit how it may style a kit component.

Count the call sites and group them by variant.

Behaviour that depends on geometry, such as scrolling or the side of a popup, is checked in the running application or in a small copy of the code. Reading the code does not show its errors.

## Result

| Place | What it uses | Fits the contract | Missing | Risk |
| ----- | ------------ | ----------------- | ------- | ---- |

Below the table:

- **Defects of the existing version** that the kit should not repeat.
- **Two places for the first replacement**, and what each needs to be visible: a flag, test data, a role.

If nothing fits, say so and list where you looked.

Done when every place you found is in the table, and both places for the replacement open on the screen or say what they need.
