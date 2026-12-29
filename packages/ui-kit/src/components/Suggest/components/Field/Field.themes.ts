type SuggestFieldThemeKey = '--crm-ui-kit-suggest-field-autocomplete-color';

export type SuggestFieldThemeType = {
  [K in SuggestFieldThemeKey]: string;
};

export const SuggestFieldTheme: SuggestFieldThemeType = {
  '--crm-ui-kit-suggest-field-autocomplete-color':
    'var(--crm-ui-kit-palette-placeholder-primary)',
};
