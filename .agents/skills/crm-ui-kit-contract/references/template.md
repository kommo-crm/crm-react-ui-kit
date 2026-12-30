# Contract template

Copy the sections in this order. Remove a section that has nothing to say, except "Not included" and "Open questions": write "none" there.

For a change to an existing component, add **Scope and compatibility** as the first section: what changes in the look, the API and the theme variables, how many call sites it touches, and what stays the same. A change that breaks a released component is an open question. If the user postpones it to the next major version, record it with [`crm-ui-kit-v2-proposal`](../../crm-ui-kit-v2-proposal/SKILL.md). A new part of an older component follows the structure of that component.

The examples below describe an abstract `Card`.

---

## Purpose

One paragraph: what the component is for and where it is used.

## Kind

A component of its own, a component on top of an existing one, or a theme. The closest kit components and what they lack.

## Structure

The parts, with the element of each:

```
Card              article: border, padding, hover
├─ Card.Title     h3: one line, cut with an ellipsis
├─ Card.Action    button
└─ check mark     drawn by the kit when the card is selected
```

| Part          | Inside               | How many      | Receives `className`, `ref` and the rest | Takes from the root | Theme              |
| ------------- | -------------------- | ------------- | ---------------------------------------- | ------------------- | ------------------ |
| `Card`        | The parts, any order | -             | `article`                                | -                   | `CardPrimaryTheme` |
| `Card.Title`  | Text                 | One, required | `h3`                                     | -                   | `CardTitleTheme`   |
| `Card.Action` | Text                 | None or one   | `button`                                 | `isSelected`        | `CardActionTheme`  |

The folders of the parts and the files outside the standard set:

```
Card/
├─ Card.context.ts
└─ components/
   ├─ Title/
   └─ Action/
```

Public names: `Card`, `CardPrimaryTheme`, `CardThemeType`, `CardProps`, `CardTitleTheme`, `CardTitleThemeType`, `CardTitleProps`, `CardActionTheme`, `CardActionThemeType`, `CardActionProps`.

## Props

First, an example the consumer would write:

```tsx
<Card theme={CardPrimaryTheme} isSelected={isSelected}>
  <Card.Title theme={CardTitleTheme}>Monthly report</Card.Title>
  <Card.Action theme={CardActionTheme} onClick={open}>
    Open
  </Card.Action>
</Card>
```

Then one interface for each part. Native attributes go into `extends`:

```ts
interface CardProps extends React.ComponentPropsWithoutRef<'article'> {
  /**
   * Object with CSS properties of the theme.
   */
  theme: CardThemeType;
  /**
   * Highlights the card as chosen.
   *
   * @default false
   */
  isSelected?: boolean;
}
```

Below the interface, say what the type does not show, such as what an empty value does.

## Themes and variables

A table for each theme, the root first. In "Source", here and in "States", write the name of the layer as a link that opens this layer in the design. In Figma it is "Copy link to selection":

```md
[Card / Hover](https://www.figma.com/design/<file key>/<file name>?node-id=12-350)
```

| Variable                    | `CardPrimaryTheme` | Source                   |
| --------------------------- | ------------------ | ------------------------ |
| `--crm-ui-kit-card-padding` | `16px`             | Link to `Card / Default` |

| Variable                        | `CardTitleTheme`                         | Source                 |
| ------------------------------- | ---------------------------------------- | ---------------------- |
| `--crm-ui-kit-card-title-color` | `var(--crm-ui-kit-palette-text-primary)` | Link to `Card / Title` |

New palette variables go into a second table, with the default and the alternative value.

## States

| State         | What changes     | Source                        |
| ------------- | ---------------- | ----------------------------- |
| Hover         | The border color | Link to `Card / Hover`        |
| Focus-visible | An outline       | Decided without the design, 1 |

## Behaviour

The roles and the names for assistive technologies, the keys, and who owns the state. Describe what happens, not the CSS that does it: "the title shrinks in a narrow row".

## Scenarios

| Action                          | Expected result                          | Check |
| ------------------------------- | ---------------------------------------- | ----- |
| Click on the action, Enter      | `onClick` runs once                      | unit  |
| A long word in the title, 200px | The title is cut, the action stays whole | e2e   |

A layer in a scenario is a real one: a component of the kit or a named library.

## Decided without the design

A numbered list of what the design does not show and what was chosen: "1. Focus-visible: the same outline as in `Button`."

## Not included

What the component does not do, and who does it instead.

## Open questions

Each one has an example, the options and your own answer. An idea that nobody asked for is also a question here, and stays out of the sections above until the user agrees.
