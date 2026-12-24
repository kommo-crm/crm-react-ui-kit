# ForkGroup

Import `ForkGroup` and `ForkGroupPrimaryTheme` from `@kommo-crm/crm-react-ui-kit/ForkGroup`. The root is a vertical list of independent actions.

| Part        | Element              | Purpose                                                                                              |
| ----------- | -------------------- | ---------------------------------------------------------------------------------------------------- |
| ForkGroup   | ul                   | Applies the required theme to all items.                                                             |
| Item        | li containing button | Receives native button props, className and ref on the button. Set isDisabled to prevent activation. |
| Icon        | span                 | Optional decorative graphic in a fixed-size field.                                                   |
| Title       | span                 | Labels the action and can also contain a non-interactive badge.                                      |
| Description | span                 | Optional supporting text that wraps below the title.                                                 |

Put the parts of a card in the order Icon, Title, Description.

The theme is inherited through CSS. Root spacing applies to the list. The spacing between cards and between the items of Title is a margin, so change it with the theme variables: `gap` in a `className` adds to it. Item tokens control the card, border, typography and keyboard outline. Icon, Title and Description tokens control their respective parts.

Each element in Title and each run of text between elements is a separate item, and a gap separates the items. The badge stands right after the text and wraps to the start of the next line when it does not fit. Wrap formatted text in one element, otherwise the gap splits it:

```tsx
<ForkGroup.Title>
  <span>
    Plan <strong>Pro</strong>
  </span>
  <Badge theme={BadgeNeutralTheme}>Recommended</Badge>
</ForkGroup.Title>
```

Tab and Shift+Tab move between enabled buttons. Enter and Space activate the focused button. Pointer hover and active press highlight the border. Keyboard focus has a separate outline. Each button defaults to type="button". Handle navigation in its onClick handler. The group stores no selection.

## Decisions

- `isDisabled` sets the native `disabled` attribute: an unavailable action leaves the Tab order and ignores clicks, and a disabled `fieldset` disables the cards the same way.
- Touch feedback is tracked per card in JS: the highlight stays while any finger rests on the card and clears on the last `touchend` or `touchcancel`.
- Title adds the spacing above the parts that follow it, so a card without a Title or a Description keeps no empty space.
- Title wraps its text in a `span`: the spacing between them is a margin, because the older supported browsers have no `gap` in a flex container and plain text cannot have a margin.
- The selected border uses its own palette key, `--crm-ui-kit-palette-fork-group-selected-border-color`, so the dark theme follows the mockup without changing shared colours.
