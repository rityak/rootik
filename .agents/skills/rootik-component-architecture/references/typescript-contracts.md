# Strict TypeScript contracts

The repository already enables `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax` and `isolatedModules`. Work with these settings; do not rewrite targets or enable unrelated flags as part of a component fix.

## Model real states

- Use `unknown` plus runtime narrowing for untrusted values. No `any`, broad `Function`, or assertion whose only purpose is silencing the compiler. `@ts-ignore`/`@ts-expect-error` requires a concrete justification and normally does not belong in shipped code.
- Use discriminated unions for mutually exclusive internal states such as loading/success/error or schema field kinds. Exhaustive switches can prove handling with `never`. Do not convert stable optional HTML/component props into a union merely to imitate an API-response example.
- Use `satisfies` to validate object literals while preserving their inferred keys/literals. Use `as const` where exact literal/read-only data is intended, not as a general substitute for a useful mutable local type.
- A type predicate must actually check the properties it promises. For parsed JSON/OKLCH/schema data, validate bounds and shape rather than asserting the expected interface.
- Use `import type` for type-only imports and named exports. Preserve `readonly` immutable inputs where the component does not own mutation.

## Preserve useful inference

- Generics should connect real inputs and outputs, as in table columns/rows and immutable list items. Avoid type parameters that appear only once or make common JSX usage harder without improving safety.
- `NoInfer<T>` is useful when a fallback/default must not widen the type inferred from primary data. Do not add it speculatively to every generic prop.
- Template literal types can model a genuine closed string grammar. Do not encode arbitrary application IDs, CSS values or translated strings into an impractical type-level parser.
- Branded IDs are appropriate only for a domain boundary that needs nominal separation. Rootik's stable string IDs are intentionally ergonomic; do not force consumers to cast every row/tree ID into a new brand.
- Handle indexed access as possibly undefined. Prefer an explicit guard/fallback over `!`; do not hide invalid duplicate/missing IDs behind a default that selects a different item.

## Declarations and cleanup

- Public prop types extend the appropriate native attributes without collisions, include React 19 `ref` where supported, and expose only intentional helper types. Verify emitted declarations for generic/default-value and optional-prop behavior.
- `Record` with a bounded key union can improve mapped configuration types; a broad `Record<string, ...>` is not safer than a precise interface for a fixed contract.
- `enum` is unnecessary for existing string unions/const maps. Do not migrate a stable public union solely for stylistic uniformity.
- React effect cleanup remains an explicit returned cleanup function. Do not introduce `using`/`Symbol.dispose` resource machinery for DOM listeners, observers or timers; use ordinary deterministic cleanup that matches the existing codebase.
