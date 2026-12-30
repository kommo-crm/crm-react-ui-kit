/**
 * Tool directives and build annotations depend on their original comment syntax.
 * The `@uikit-v2` marker stays out of JSDoc, which is published in the prop docs.
 */
export const COMMENT_DIRECTIVES = [
  /^(?:eslint(?:$|\s|-disable\b|-enable\b|-env\b)|(?:globals?|exported)\s)/,
  /^@ts-(?:check|nocheck|expect-error|ignore)\b/,
  /^(?:(?:istanbul|c8|v8)\s+ignore\b|prettier-ignore\b)/,
  /^\/\s*<(?:reference|amd-module|amd-dependency)\b/,
  /^[#@]\s*source(?:Mapping)?URL=/,
  /^(?:[#@]__(?:PURE|NO_SIDE_EFFECTS)__|webpack[A-Z]\w*\s*:|@vite-ignore\b)/,
  /^@(?:license|preserve)\b/,
  /^@uikit-v2 Issue: #\d+\s*$/,
];
