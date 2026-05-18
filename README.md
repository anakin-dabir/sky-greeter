# Sky Greeter Monorepo

This is a monorepo managed with [pnpm](https://pnpm.io/) and [Turborepo](https://turbo.build/), containing all apps and packages for the Sky Greeter project.

---

## 🏗️ Project Structure
 
```
.
├── apps/
│   └── landing-page/      # Vite + React landing page app
├── packages/
│   └── ui/                # Shared UI components (placeholder)
├── pnpm-workspace.yaml    # pnpm workspace config
├── turbo.json             # Turborepo pipeline config
├── package.json           # Monorepo root scripts & dev dependencies
├── LICENSE
└── README.md
```

---

## 🚀 Getting Started

1. **Install dependencies (from the repo root):**
   ```bash
   pnpm install
   ```

2. **Run all apps in development mode:**
   ```bash
   pnpm dev
   ```
   This uses Turborepo to run `dev` scripts in all workspaces.

3. **Build all apps/packages:**
   ```bash
   pnpm build
   ```

4. **Lint all code:**
   ```bash
   pnpm lint
   ```

---

## 🧩 Workflow

- **Apps** go in [`apps/`](apps/) (e.g., [`apps/landing-page`](apps/landing-page/README.md)).
- **Packages** go in [`packages/`](packages/) (e.g., [`packages/ui`](packages/ui/)).
- Shared code should be placed in packages and imported into apps.
- Use `pnpm` for dependency management and Turborepo for running scripts across workspaces.

---

## 📦 Adding New Apps or Packages

1. Create a new folder in `apps/` or `packages/`.
2. Add a `package.json` and source files.
3. Update `pnpm-workspace.yaml` if needed (wildcards are already set).

---

## 📝 License

MIT — see [LICENSE](LICENSE).

---

## 📚 References

- [pnpm workspaces](https://pnpm.io/workspaces)
- [Turborepo](https://turbo.build/)
- [Vite](https://vitejs.dev/)
- [React](https://react.dev/)

---

## 👀 See Also

- [apps/landing-page/README.md](apps/landing-page/README.md) — for landing page details
