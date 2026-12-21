export default {
  /* Used in sidebar */
  'Docs': 'Docs',
  'Usage': 'Usage',
  'Themes': 'Themes',
  'Typography': 'Typography',
  'Components': 'Components',
  'Layout': 'Layout',
  'Default': 'Default',
  'Sizes': 'Sizes',
  'Ellipsis': 'Ellipsis',
  'Loading': 'Loading',
  'Icons': 'Icons',
  'Refs': 'Refs',
  'Uncontrolled': 'Uncontrolled',
  'Checked Styles': 'Checked Styles',
  'States': 'States',
  'Vertical': 'Vertical',
  'Multi Select': 'Multi Select',
  'Invalid Placement': 'Invalid Placement',
  'Group': 'Group',
  'With Description': 'With Description',
  'With Icons': 'With Icons',
  'Centered': 'Centered',
  'Custom Themes': 'Custom Themes',
  'Autosize': 'Autosize',
  'Directions': 'Directions',
  'Modes': 'Modes',
  'Vertical Menu': 'Vertical Menu',
  'Type': 'Type',

  /* Used in docs */
  'Design tokens': 'Design tokens',
  'Numeric values': 'Numeric values',
  'Name': 'Name',
  'Value': 'Value',
  'Props': 'Props',
  'Parameters': 'Parameters',
  'Component logic': 'Component logic',
  'Page markup': 'Page markup',
  'Theme details': 'Theme details',

  /* Components */

  /* Text */
  'Plain text': 'Plain text',
  'Long text that will be truncated.': 'Long text that will be truncated.',

  /* Button */
  'Go to Dashboard': 'Go to Dashboard',
  'Success Ref': 'Success Ref',
  'Invalid Ref': 'Invalid Ref',
  'Data Attributes (Public API)': 'Data attributes (public API)',
  'button-data-highlighted-description':
    'The button uses the `data-highlighted` attribute as a public API to control its highlighted state externally. When this attribute is added to the `<button>` element, the button will display in its **hover state** (applying the `--crm-ui-kit-button-hover-*` theme variables), even if the cursor is not hovering over it.',
  'button-data-highlighted-usage':
    'This is useful when the button is part of a composite component (e.g., a dropdown trigger) and needs to remain visually highlighted while its associated panel is open.',

  /* Checkbox */
  'Mark': 'Mark',
  'Indeterminate': 'Indeterminate',
  'Disabled': 'Disabled',
  'Invalid': 'Invalid',
  'Check': 'Check',

  /* CheckboxGroup */
  'Select All': 'Select All',
  'Left': 'Left',
  'Top': 'Top',
  'Right': 'Right',

  /* FilterTabs */
  'One': 'One',
  'Two': 'Two',
  'Three': 'Three',
  'Four': 'Four',

  /* Label */
  'How can our partners help you?': 'How can our partners help you?',
  'Tell us about yourself': 'Tell us about yourself',
  'Provide more information': 'Provide more information',
  'Label text': 'Label text',
  'Minimize chat apps within a single button':
    'Minimize chat apps within a single button',

  /* Select */
  'Really very long option':
    'Really very loooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooong option',
  'Custom items with icons': 'Custom items with icons',
  'With preselected item': 'With preselected item',
  'With Placeholder': 'With Placeholder',
  'Option': 'Option',
  'Select an option': 'Select an option',
  'select-docs-parts': 'Select part props',
  'select-docs-prop': 'Prop',
  'select-docs-required': 'Required',
  'select-docs-description': 'Description',
  'select-docs-class-name': 'CSS class applied to the rendered element.',
  'select-docs-ref': 'Ref to the rendered DOM element.',
  'select-docs-root-theme':
    'Theme for the Select wrapper. Use `SelectRootTheme`.',
  'select-docs-root-children': 'The button and dropdown parts.',
  'select-docs-root-value': 'Selected item in controlled mode.',
  'select-docs-root-default-value':
    'Initially selected item in uncontrolled mode.',
  'select-docs-root-change': 'Called with the selected item.',
  'select-docs-root-open': 'Controls whether the dropdown is open.',
  'select-docs-root-default-open':
    'Opens the dropdown on mount in uncontrolled mode.',
  'select-docs-root-open-change':
    'Called when an uncontrolled dropdown opens or is dismissed.',
  'select-docs-root-disabled': 'Disables the Select.',
  'select-docs-root-invalid': 'Applies the invalid appearance to the trigger.',
  'select-docs-button-theme':
    'Trigger theme. Use `SelectButtonLightTheme` or `SelectButtonDarkTheme`.',
  'select-docs-button-children':
    'Button content, such as `Select.Value` and `Select.Arrow`.',
  'select-docs-button-title':
    "Native tooltip. Defaults to the selected item's title or text.",
  'select-docs-button-disabled':
    'Overrides the disabled state inherited from Select.',
  'select-docs-button-invalid':
    'Overrides the invalid state inherited from Select.',
  'select-docs-button-toggle':
    'Custom action for button activation. Replaces the built-in dropdown toggle.',
  'select-docs-value-placeholder': 'Text shown before an item is selected.',
  'select-docs-value-children':
    'Custom content in place of the selected label or placeholder.',
  'select-docs-value-name':
    'Name of the hidden form input that holds the selected value.',
  'select-docs-arrow-theme':
    'Theme for the arrow wrapper. Use `SelectArrowTheme`.',
  'select-docs-arrow-children':
    'Custom arrow icon. The kit arrow is rendered by default.',
  'select-docs-icon-theme':
    'Theme for the icon wrapper. Use `SelectIconTheme`.',
  'select-docs-icon-children': 'Icon or other content inside the wrapper.',
  'select-docs-list-theme': 'Theme for the dropdown. Use `SelectListTheme`.',
  'select-docs-list-children':
    'Direct `Select.Item` children, or `Select.Search` followed by `Select.Options` for a searchable list.',
  'select-docs-list-container':
    'Portal destination. By default the dropdown renders inside Select.',
  'select-docs-list-class-name':
    'CSS class on the dropdown. With `Select.Options`, it styles the outer panel.',
  'select-docs-list-ref':
    "Ref to the list's `<ul>`. In a composed list this is the element rendered by `Select.Options`.",
  'select-docs-options-children':
    'Items in the scrollable list. Place any `Select.LoadingMore` row after the items.',
  'select-docs-options-id':
    'ID of the options list. The search input uses it in `aria-controls`.',
  'select-docs-options-load-more':
    'Called at the end of the scrollable list to request the next page.',
  'select-docs-item-theme': 'Theme for the item. Use `SelectItemTheme`.',
  'select-docs-item-index':
    'Item position for a plain list. `Select.Options` calculates its own visible indices.',
  'select-docs-item-children': 'Custom content for the option row.',
  'select-docs-item-title':
    "Native tooltip. With the default content, it uses the item's title or text.",
  'select-docs-item-value':
    "The option's `value`, display content in `option`, and optional `title`. A React element in `option` requires `title`.",
  'select-docs-empty-value-item':
    'Selectable empty value. Place it inside `Select.Options`. It is shown while the applied search query is empty.',
  'select-docs-option-children':
    'Option label. Long text is truncated with an ellipsis.',
  'select-docs-option-title': 'Text for the native tooltip.',
  'select-docs-search-theme':
    'Theme for the search field. Use `SelectSearchTheme`.',
  'select-docs-search-children': 'Search input, icon and clear button.',
  'select-docs-search-value':
    'Search query in controlled mode. The uncontrolled field opens empty.',
  'select-docs-search-change':
    'Called when the query changes, including when it is cleared.',
  'select-docs-search-filter':
    'Receives the trimmed query and returns an item predicate. The default matches words in the option label. Use `null` for server filtering.',
  'select-docs-search-apply':
    'Called with the trimmed query when applied, usually after 150 ms. Use it to fetch server results.',
  'select-docs-input-label':
    'Accessible name for the search input when it has no visible label.',
  'select-docs-input-placeholder':
    'Hint shown while the search input is empty.',
  'select-docs-input-autocomplete': 'Native autocomplete setting.',
  'select-docs-search-icon-children':
    'Custom icon in place of the default magnifier.',
  'select-docs-search-clear-children':
    'Custom icon in place of the default cross.',
  'select-docs-search-clear-click':
    'Called before the query is cleared. Call `preventDefault()` to keep the query.',
  'select-docs-status-theme':
    'Theme for the status row. Use `SelectStatusTheme`.',
  'select-docs-loading-children':
    'Content shown while the initial results load. Defaults to the kit spinner.',
  'select-docs-error-children':
    'Content shown when loading fails. It can include a retry action.',
  'select-docs-empty-children':
    'Message shown when there are no visible options.',
  'select-docs-loading-more-children':
    'Content shown after the options while loading the next page. Defaults to the kit spinner.',
  'select-docs-html-attributes':
    'Native HTML attributes are available on the button, options list, items, option labels, search field and its parts, and status rows.',

  /* Switcher */
  'Checked': 'Checked',
  'Click me': 'Click me',

  /* TextArea */
  'Required field': 'Required field',

  /* ContextMenu */
  'contextmenu-data-attrs-intro':
    'The ContextMenu exposes several `data-*` attributes on its rendered DOM elements. These attributes act as a public API, allowing external code to use them for styling, testing, and integrating with other components.',
  'contextmenu-trigger-highlighted-presence':
    'When the menu is **open** or the trigger is **hovered**',
  'contextmenu-trigger-highlighted-desc':
    "Indicates that the trigger is in an active state, which is useful for keeping it visually highlighted while the menu is open. When a `Button` is used as a child with the `asChild` prop, the button's own `:hover or [data-highlighted]` styles apply automatically.",
  'contextmenu-presence-always': '**Always**',
  'contextmenu-item-data-item-desc':
    'Marker attribute present on every menu item. It is used internally for keyboard navigation and auto-positioning logic. It can also be used in tests and selectors to target specific menu items.',
  'contextmenu-presence-focused-or-submenu':
    'When the item is **focused/hovered** or its **submenu is open**',
  'contextmenu-item-highlighted-desc':
    'Standard Radix highlight attribute. Indicates that the item is currently active — triggered by mouse hover, keyboard focus, or by an open child submenu (`SubRoot`).',
  'contextmenu-presence-non-selectable': 'When `isSelectable={false}`',
  'contextmenu-item-non-selectable-desc':
    'Present on non-selectable items. These items are excluded from the keyboard navigation cycle and auto-positioning calculations, and they do not close the menu when clicked.',
  'contextmenu-checkbox-data-item-desc':
    'Same marker as `Item`. Present on every checkbox item for keyboard navigation and positioning.',
  'contextmenu-checkbox-highlighted-desc':
    'Same behavior as `Item`. Active when highlighted or when a child `SubRoot` is open inside this checkbox item.',
  'contextmenu-radio-data-item-desc':
    'Same marker as `Item`. Present on every radio item for keyboard navigation and positioning.',
  'contextmenu-radio-highlighted-desc':
    'Same behavior as `Item`. Active when highlighted or when a child `SubRoot` is open inside this radio item.',
  'contextmenu-subtrigger-data-item-desc':
    'Marker attribute, same as `Item`. Allows SubTrigger to participate in the keyboard navigation cycle.',
  'contextmenu-subtrigger-highlighted-presence':
    'When the **sub is open** or the item is **highlighted**',
  'contextmenu-subtrigger-highlighted-desc':
    'Keeps the trigger visually active while its submenu is open, or when it is hovered over or focused.',
  'contextmenu-subtrigger-submenu-trigger-desc':
    'Internal marker identifying this element as a submenu trigger. Used by `ItemRightSlot` and `useSubMenu` to detect nested submenus.',
  'contextmenu-subroot-highlighted-presence':
    'When the **SubRoot is open** or item is **highlighted**',
  'contextmenu-subroot-highlighted-desc':
    'Keeps the trigger visually active while its SubRoot menu is shown.',
  'contextmenu-subroot-submenu-trigger-desc':
    'Same marker as `SubTrigger`. Identifies this element as a submenu trigger for internal detection by `ItemRightSlot` and `useSubMenu`.',
  'contextmenu-content-menu-level-value':
    'Number (`1` for root, `2+` for nested)',
  'contextmenu-content-menu-level-desc':
    'Indicates the nesting depth of the menu. Root content is level `1`, each `SubContent` or `SubRoot.Content` increments by one. Used internally for focus-loss detection to determine which menus are open.',
  'Profile': 'Profile',
  'User ID': 'User ID',
  'Settings': 'Settings',
  'Theme': 'Theme',
  'Light': 'Light',
  'Dark': 'Dark',
  'Lead': 'Lead',
  'Edit': 'Edit',
  'Delete': 'Delete',
  'Export to PDF': 'Export to PDF',
  'Enable notifications': 'Enable notifications',
  'Hover me': 'Hover me',

  /* Separator */
  '...LightTheme for light background': '...LightTheme for light background',
  '...DarkTheme for dark background': '...DarkTheme for dark background',

  /* List */
  'Bulleted': 'Bulleted',
  'Numbered': 'Numbered',
  'List level': 'List level',
  'Bulleted List level': 'Bulleted List level',
  'Numbered List level': 'Numbered List level',
  'Theming with Text component': 'Theming with Text component',
  'List theming description':
    '`List` inherits theme tokens from its parent `Text` component. Pass `theme` to `Text` — the `List` inside picks it up automatically without needing its own `theme` prop.',

  /* Tabs */
  'General': 'General',
  'Team': 'Team',
  'Automation': 'Automation',
  'Tabs general content':
    'Workspace name, language, time zone, and date format. These settings apply to all users in the workspace.',
  'Tabs team content':
    'Manage users, groups, and access permissions. Invite teammates and control what they can see and edit.',
  'Tabs automation content':
    'Triggers and bots that automatically move leads and create tasks.',

  'Search': 'Search',
  'Bot': 'Bot',
  'Currency': 'Currency',
  "Couldn't load data.": "Couldn't load data.",
  'No bot selected': 'No bot selected',
  'No options found': 'No options found',
  'Try again': 'Try again',
  'Long currency query': 'Currency used for international transfers',

  /* ScrollArea */
  'Long text': 'Long Text',
};
