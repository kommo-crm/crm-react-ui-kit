# Structure of a component

The result is the "Structure" section of the contract: the parts, the files and the public names.

## One element or several parts

- One content, one element: a plain component with `children`. The sample is `Badge`.
- Two or more contents that the consumer fills separately: a compound component, one part for each. The samples are `ForkGroup` for static parts and `DatePicker` for a trigger with a popup.
- Something the consumer never fills, such as a check mark or an arrow, is drawn by the kit. It is an internal part: the contract names it, the package does not export it.

Take the tree from the kit, not from the layers of the design. The design sets the look.

## Questions for each part

1. Its name and the HTML element it renders.
2. What goes inside, and whether the part is required, how many there can be, and whether the order matters.
3. Which node receives `className`, `ref` and the rest props.
4. What it takes from the root: the state, the callbacks.
5. Its theme, or why it has none: see [component themes](../../../rules/component-themes.md). A part does not read the theme of the root.
6. Whether it is another kit component inside, and which of its props the consumer sees.

## Files

Every component has the same set:

```
packages/ui-kit/src/components/<Name>/
├─ index.ts
├─ <Name>.tsx
├─ <Name>.props.ts
├─ <Name>.themes.ts
├─ <Name>.module.css
├─ __tests__/      <Name>.test.tsx, <Name>.e2e-playground.tsx, <Name>.e2e.test.tsx
└─ __stories__/    <Name>.stories.tsx, <Name>.mdx, Themes.mdx
```

A compound component adds:

```
├─ <Name>.context.ts          when the parts share a state
├─ README.md
└─ components/<Part>/
   ├─ index.ts
   ├─ <Name><Part>.tsx
   ├─ <Part>.props.ts
   ├─ <Part>.themes.ts        when the part has a theme
   └─ <Name><Part>.module.css
```

The `.tsx` and the stylesheet of a part carry the name of the root, because the build puts all stylesheets into one folder. `DatePicker/components/Content` shows these names.

In the contract, list the folders of the parts and every file outside this set: a hook, a helper, an icon, a change in another component. The standard files need no list.

## Public names

List what the package exports: the component, the themes of the root and of the parts with their types, `CardPrimaryTheme`, `CardTitleTheme`, `CardTitleThemeType`, and the props types, `CardProps`, `CardTitleProps`. These names stay for the whole major version, so the user approves them together with the props.
