---
paths:
  - 'eslint/**'
  - 'eslint.config.mjs'
---

# Custom ESLint rules

`eslint.config.mjs` turns rules on, and the code of our own rules lives in `eslint/plugins/custom/rules/`, in TypeScript.

## Before you write a rule

- Look for a ready rule in ESLint and in the plugins of `package.json` first. The README of a new rule says why they do not fit.
- Write a rule for what the syntax shows for certain. What needs a judgement goes into `.agents/rules`, for the reviewer.
- Do not add a selector to `no-restricted-syntax` for a part of the files: the later block of the config replaces the whole list of the earlier one.

## Files

One rule is one folder, named as the rule is named in the config:

```text
rules/no-built-in-text/
├── index.ts            # only re-exports the rule
├── noBuiltInText.ts    # the rule: messages, what it visits, what it reports
├── README.md
├── constants.ts        # lists and patterns, if there are any
├── types.ts            # types that several files share, if there are any
└── lib/                # one function per file, named after the function
    └── getBuiltInTexts.ts
```

- The file of the rule reads as its description: which nodes it visits and when it reports. The checks themselves are functions in `lib/`.
- A list that people will extend, such as names of attributes or directives, is a constant and not a condition in the code.
- Code that two rules need moves to `eslint/plugins/custom/lib/`. A rule does not import from the folder of another rule.

## README

It is for a developer who got the error and for the one who changes the rule. Sections, in this order:

1. **Why**: what goes wrong without the rule.
2. **What it reports**: a bad and a good example.
3. **What it skips**: the exceptions, with the reason for each.
4. **How to fix**: what to do with the error, and what `--fix` does if the rule has it.
5. **What it does not see**: the cases that stay for the reviewer, if there are any.

Link to a list in the code instead of copying it. Change the README together with the behaviour of the rule.

## Message

Say what to do, not only what is wrong: "Take this text from the consumer, usually through `labels`".

## Turn the rule on

1. Add it to `eslint/plugins/custom/index.mjs`.
2. Turn it on in `eslint.config.mjs` as `custom/<name>`, with the `files` it is for.
3. Make it an error when the code already follows it. When older code breaks it, use `WARN_UNTIL_FIXED`; suppression files are not used here.

## Check the rule

- Try it on a file with every bad example of the README, every exception and code that only looks like a violation.
- Run it on the whole repository and read each report: a false one means that the rule is not ready.
- When you change the code of a rule and not its behaviour, compare the reports before and after. They have to be the same.
- `yarn lint:rules` checks the types and the style of the rules, and `yarn lint` runs it too.
