# PORTFOLIO PROJECT — CODEX DEVELOPMENT RULES

## 1. CORE PRINCIPLE

This project follows:

> MODIFY EXISTING IMPLEMENTATION BEFORE CREATING NEW IMPLEMENTATION.

Do not create duplicate CSS, duplicate components, duplicate animation systems,
or parallel versions of an existing feature unless the existing architecture
cannot reasonably support the requested change.

The goal is to evolve the existing implementation rather than continuously
append new implementations.

---

# 2. SOURCE OF TRUTH

Before changing anything:

1. Inspect the existing implementation.
2. Find the component responsible for the requested feature.
3. Find the CSS selectors used by that component.
4. Find related animation logic.
5. Find responsive rules.
6. Determine whether the requested behavior already partially exists.

Never assume the project is empty.

Existing implementation has priority over creating new implementation.

---

# 3. DO NOT BLINDLY APPEND CSS

Do NOT solve a styling problem by automatically adding CSS to the bottom
of globals.css.

Before adding a new selector:

- search for an existing selector that controls the same element
- inspect its desktop rules
- inspect its responsive rules
- inspect whether another selector overrides it
- determine whether the existing selector can be modified instead

Preferred:

```css
.profile-editorial-grid {
  ...
}
```

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
