# ColorPicker

Choose a six-digit RGB color from an anchored popup or embed the editing controls in an existing form.

```tsx
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import {
  ColorPicker,
  ColorPickerPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/ColorPicker';
import '@kommo-crm/crm-react-ui-kit/assets/ColorPicker.css';

<ColorPicker theme={ColorPickerPrimaryTheme} defaultValue="#404dd4">
  <ColorPicker.Trigger>
    <Button type="button" theme={ButtonPrimaryTheme}>
      Accent color
    </Button>
  </ColorPicker.Trigger>
  <ColorPicker.Content side="bottom" align="center">
    <ColorPicker.Controls />
  </ColorPicker.Content>
</ColorPicker>;
```

The root accepts `value` or `defaultValue` (initially white) and reports user edits through `onChange` as lowercase `#rrggbb`. Open state is independent: pass `isOpen` and `onOpenChange` to control it, or set `isDefaultOpen`. Both modes are selected at mount.

| Part     | Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Trigger  | Accepts one focusable child that forwards attributes, handlers and its ref. A button toggles the popup. Clicking an editable field opens it and keeps the field editable.                                                                                                                                                                                                                                                                                                                        |
| Content  | Portals the themed surface to the trigger's document. The arrow points toward the trigger and follows the actual side after a flip. Choose `top` or `bottom`, and `center` or `start`. Children can be any JSX and stack in a column in source order. The surface is a dialog named “Color picker”.                                                                                                                                                                                              |
| Controls | Renders the color area, the HEX field under it and the hue slider beside them; it takes no children. Drag the area horizontally to set saturation and vertically to set brightness. Drag the hue slider to set hue; a gray color keeps its hue. The HEX field, named “Hex color”, accepts six hexadecimal digits with an optional pasted hash: Enter or blur commits a valid draft, an invalid one restores the selected value. Browser autocomplete is off. Put other content next to Controls. |

For inline editing, place Controls directly inside the root. It shares the value and theme of the root.

Native buttons, including `<input type="button">`, toggle the popup on click, Enter or Space. Clicking an editable trigger keeps focus in that field. Alt+Down Arrow opens the popup and focuses the HEX editor. Enter in an editable trigger retains the form’s native behavior.

Escape inside the popup or in an editable trigger closes it. When it closes immediately, focus returns to its trigger. Inside a modal, Escape and a click on the backdrop close both the popup and the modal. Closing the popup by Escape or by the owner discards an uncommitted HEX draft. The owner manages focus after a deferred close. A click outside leaves focus at the target. Clicking the HEX editor preserves its normal border. Tabbing into it shows a focus outline. HEX input is the keyboard alternative to both pointer controls. To tell a click from a key, the module adds passive capture listeners for `pointerdown` and `keydown` to each document it renders in, as `:focus-visible` does; they never stop or cancel an event.

The theme sets surface and arrow colors together. Part-specific CSS variables control geometry, palette, fonts and markers.
