---
paths:
  - "packages/ui-kit/package.json"
  - "packages/ui-kit/vite.config.ts"
  - "packages/ui-kit/src/components/*/index.ts"
  - "packages/ui-kit/src/components/*/README.md"
---

# Package surface

- A public component is listed in `exports`, in `typesVersions` and, when it has styles, in the `./assets/<Name>.css` exports. The order is the same in all three, the newest component first.
- A component used only inside the library stays out of `exports`.
- `index.ts` exports the component, its props type, its theme type and its themes.
- The name of a CSS module is unique across the library: styles are emitted to `assets/[name].css`.
- The package version changes in a release, not in a component pull request.
- A compound component has a `README.md` with its anatomy and the reasons behind non-obvious decisions.
- A new runtime dependency is pinned to an exact version, as the existing ones are.
