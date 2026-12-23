# ForkGroup

Import `ForkGroup` and `ForkGroupPrimaryTheme` from `@kommo-crm/crm-react-ui-kit/ForkGroup`. The root is a vertical list of independent actions.

| Part        | Element              | Purpose                                                                                              |
| ----------- | -------------------- | ---------------------------------------------------------------------------------------------------- |
| ForkGroup   | ul                   | Applies the required theme to all items.                                                             |
| Item        | li containing button | Receives native button props, className and ref on the button. Set isDisabled to prevent activation. |
| Icon        | span                 | Optional decorative graphic in a fixed-size field.                                                   |
| Title       | span                 | Labels the action and can also contain a non-interactive badge.                                      |
| Description | span                 | Optional supporting text that wraps below the title.                                                 |

The theme is inherited through CSS. Root spacing applies to the list. Item tokens control the card, border, typography and keyboard outline. Icon, Title and Description tokens control their respective parts.

Each element in Title and each run of text between elements is a separate item. The badge aligns to the end of the line and wraps to the start of the next line when it does not fit. Wrap formatted text in one element:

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
- Touch feedback is tracked per card in JS: the highlight stays while any finger rests on the card and clears on the last `touchend` or `touchcancel`. A consumer `onTouchStart` that calls `preventDefault` turns it off for that touch.
- Title marks itself with `data-fork-group-title`: Description adds its top spacing only after a Title, so a card without a Title keeps no empty gap.
- The selected border uses its own palette key, `--crm-ui-kit-palette-fork-group-selected-border-color`, so the dark theme follows the mockup without changing shared colours.
