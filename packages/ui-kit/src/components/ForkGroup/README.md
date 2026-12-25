# ForkGroup

Import `ForkGroup` and `ForkGroupPrimaryTheme` from `@kommo-crm/crm-react-ui-kit/ForkGroup`. The root is a vertical list of independent actions.

| Part        | Element              | Purpose                                                                                              |
| ----------- | -------------------- | ---------------------------------------------------------------------------------------------------- |
| ForkGroup   | ul                   | Applies the required theme to all items.                                                             |
| Item        | li containing button | Receives native button props, className and ref on the button. Set isDisabled to prevent activation. |
| Icon        | span                 | Optional decorative graphic in a fixed-size field.                                                   |
| Title       | span                 | Labels the action. Accepts text and non-interactive elements.                                        |
| Description | span                 | Optional supporting text that wraps below the title.                                                 |

Put the parts of a card in the order Icon, Title, Description.

The theme is inherited through CSS. Root spacing applies to the list. Item tokens control the card, border, typography and keyboard outline. Icon, Title and Description tokens control their respective parts.

Text and elements in Title flow inline, and the consumer sets the spacing between them. For example, a badge 8px after the text:

```tsx
<ForkGroup.Title>
  <span style={{ marginRight: 8 }}>Schedule a reminder</span>
  <Badge theme={BadgeNeutralTheme}>Recommended</Badge>
</ForkGroup.Title>
```

Tab and Shift+Tab move between enabled buttons. Enter and Space activate the focused button. Pointer hover and active press highlight the border. Keyboard focus has a separate outline. Each button defaults to type="button". Handle navigation in its onClick handler. The group stores no selection.

## Decisions

- `isDisabled` sets the native `disabled` attribute: an unavailable action leaves the Tab order and ignores clicks, and a disabled `fieldset` disables the cards the same way.
- Touch feedback is tracked per card in JS: the highlight stays while any finger rests on the card and clears on the last `touchend` or `touchcancel`.
- Title adds the spacing above the parts that follow it, so a card without a Title or a Description keeps no empty space.
- The border on hover and press uses its own palette key, `--crm-ui-kit-palette-fork-group-hover-border-color`, so the dark theme follows the mockup without changing shared colours.
