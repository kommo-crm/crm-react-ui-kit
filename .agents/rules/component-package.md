---
paths:
  - "packages/ui-kit/package.json"
  - "packages/ui-kit/vite.config.ts"
  - "packages/ui-kit/src/components/*/index.ts"
  - "packages/ui-kit/src/components/*/README.md"
---

# Package surface

- The newest component comes first in `exports`, in `typesVersions` and in the `./assets` exports.
- A CSS module has a name no other module has: the build puts all of them into one `assets` folder, so a second `List.css` becomes `List2.css`.
- `index.ts` exports the component, its props type, its theme type and its themes.
- The package version changes in a release, not in a component pull request.
- A compound component has a `README.md` with its anatomy and the reasons behind non-obvious decisions.
- A new runtime dependency is pinned to an exact version, as the existing ones are.
