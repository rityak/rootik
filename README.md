# Rootik

Dark-first React UI toolkit (**2.x**): Vite library build, TypeScript, plain CSS, zero runtime dependencies besides React.

## Requirements

- [Bun](https://bun.sh) (`packageManager` in `package.json`)
- Node 24+ (CI)

## Scripts

| Command | Description |
| --- | --- |
| `bun install` | Install dependencies |
| `bun run clean` | Remove `dist/`, Ladle build, test artifacts, `*.tgz` |
| `bun run dev` | Ladle on [http://localhost:61000](http://localhost:61000) |
| `bun run build` | `dist/` for npm |
| `bun run check` | Typecheck, Biome, build, dist layout check |

## Consumer

```tsx
import "rootik/styles.css";
```

## Publish

1. `npm version patch|minor|major` → tag `v2.x.x` must match `package.json`.
2. `git push --follow-tags`
3. GitHub Release → [publish workflow](.github/workflows/publish.yml) (npm Trusted Publishing).

## Repository layout

| Path | In git | Purpose |
| --- | --- | --- |
| `src/` | yes | Library source, stories under `src/stories/` (dev only) |
| `scripts/` | yes | `check-dist.ts`, `clean.ts` — no runtime in the package |
| `.ladle/` | yes | Ladle config + preview styles; build output → `.ladle/build/` (ignored) |
| `.github/workflows/` | yes | CI and npm publish |
| `dist/` | no | `bun run build` — published to npm |
| `node_modules/` | no | dependencies |

Everything else at the repo root is config (`package.json`, `tsconfig*.json`, `vite*.config.ts`, `biome.json`).

## Branch

Rewrite work lives on **`reload`** until merged to `main`. Release line: **2.0.0**.