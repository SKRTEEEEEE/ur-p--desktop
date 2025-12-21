# Static Analysis

All static analysis tools configured in this app and how to use them.

## Quick Reference

| Tool       | Purpose                  | Command                  | In check:all |
| ---------- | ------------------------ | ------------------------ | ------------ |
| TypeScript | Type checking            | `npm run typecheck`      | Yes          |
| ESLint     | Syntax, style, TS rules  | `npm run lint`           | Yes          |
| Prettier   | Code formatting          | `npm run format:check`   | Yes          |
| ast-grep   | Architecture patterns    | `npm run ast:lint`       | Yes          |
| SWC        | Fast compilation         | Build-time               | Yes          |
| cargo fmt  | Rust formatting          | `npm run rust:fmt:check` | Yes          |
| clippy     | Rust linting             | `npm run rust:clippy`    | Yes          |
| Vitest     | Frontend tests           | `npm run test:run`       | Yes          |
| cargo test | Rust tests               | `npm run rust:test`      | Yes          |
| knip       | Unused code detection    | `npm run knip`           | No           |
| jscpd      | Duplicate code detection | `npm run jscpd`          | No           |

## Running All Checks

```bash
npm run check:all    # Must pass before commits
npm run fix:all      # Auto-fix what can be fixed
```

## Tool Details

### ESLint

Handles syntax, style, and TypeScript-specific rules.

```bash
npm run lint        # Check for issues
npm run lint:fix    # Auto-fix issues
```

Configuration in `eslint.config.js`.

### Prettier

Consistent code formatting.

```bash
npm run format:check   # Check formatting
npm run format         # Fix formatting
```

Configuration in `prettier.config.js`.

### ast-grep

Enforces architectural patterns ESLint can't detect. Catches violations like Zustand destructuring and hooks in wrong directories.

```bash
npm run ast:lint    # Scan for violations
npm run ast:fix     # Auto-fix where possible
```

**Key rules:**

- No Zustand destructuring (causes render cascades)
- Hooks must be in `hooks/` directory
- No store subscriptions in `lib/`

See [writing-ast-grep-rules.md](./writing-ast-grep-rules.md) for creating new rules.

### SWC

Fast compilation via `@vitejs/plugin-react-swc`. Unlike Babel-based setups, SWC provides significantly faster build times.

For performance optimization, use memoization hooks manually when needed:

- `useMemo` for expensive computed values
- `useCallback` for stable function references
- `React.memo` for components with stable props

**Note:** The `getState()` pattern is still critical - it avoids store subscriptions entirely. See [state-management.md](./state-management.md).

#### React Compiler - OG version / ELIMINATED

OG version handles memoization automatically at build time. So, you do not need to manually add useMemo, useCallback, etc..

### Rust Tooling

```bash
npm run rust:fmt:check   # Check formatting
npm run rust:fmt         # Fix formatting
npm run rust:clippy      # Lint with clippy
npm run rust:clippy:fix  # Auto-fix clippy warnings
npm run rust:test        # Run Rust tests
```

### knip (Periodic Cleanup)

Detects unused exports, dependencies, and files. Not in `check:all` - use periodically.

```bash
npm run knip
```

### jscpd (Periodic Cleanup)

Detects duplicated code blocks. Not in `check:all` - use periodically.

```bash
npm run jscpd
```

Use the `/cleanup` command for guided analysis and cleanup of both knip and jscpd findings.

## CI Integration

`check:all` runs in CI. Ensure it passes locally before pushing:

```bash
npm run check:all
```

## Adding New Rules

**ESLint:** Add rules to `eslint.config.js`

**ast-grep:** Create YAML files in `.ast-grep/rules/`. See [writing-ast-grep-rules.md](./writing-ast-grep-rules.md).

**Prettier:** Modify `prettier.config.js`
