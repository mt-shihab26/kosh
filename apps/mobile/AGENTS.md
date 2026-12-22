This is the kosh mobile app: Expo SDK 58, React Native 0.88, React 19.3, TypeScript (strict), Expo Router. It runs on iOS, Android, and the web. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed: do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Check the `expo` version in `package.json` (currently `~58`).
2. Read the matching versioned docs: https://docs.expo.dev/versions/v58.0.0/
3. For anything else, read https://docs.expo.dev/llms.txt, an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the page you need; never answer from memory.

## Commands

This project uses Bun (versions pinned in the repo root `mise.toml`). Use `bun` and `bunx`, never `npm`/`npx`/`yarn`/`pnpm`.

```bash
bun install                 # install dependencies
bun run dev                 # start the dev server (expo start)
bun run lint                # lint (expo lint)
bunx tsc --noEmit           # typecheck
bunx expo install <package> # ALWAYS use to add packages, it resolves SDK-compatible versions
bunx expo install --fix     # fix incompatible package versions
bunx expo-doctor            # diagnose dependency and config issues
```

Run lint and typecheck before declaring any task done.

## Project layout

- `src/app/`: Expo Router routes only. Every file is a screen; `_layout.tsx` files define navigators. The root layout is `src/app/_layout.tsx` (a `Stack`).
- Non-route code (components, hooks, utils) lives in `src/` outside `src/app/`.
- `assets/`: app icons and splash image, all referenced from `app.json`. `assets/expo.icon/` is the iOS icon.
- Path aliases (`tsconfig.json`): `@/*` → `src/*`, `@/assets/*` → `assets/*`. Use them instead of deep relative imports.
- `app.json` enables `typedRoutes` and `reactCompiler`, and web uses `output: "server"`.

## Code style

- Components are arrow functions assigned to a `const`. Route files end with `export default <Name>;`.
- Styles go in a `StyleSheet.create` block at the bottom of the file.
- 4-space indent, double quotes, semicolons (see the repo root `.editorconfig`).
- Prefix type names with `T` (`TTransaction`). No JSDoc or inline comments.
- With the React Compiler on, don't add `useMemo`/`useCallback`/`memo` by hand.

## Navigation & routing

- Use Expo Router for all navigation. Import `Link`, `router`, `Stack`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Libraries

Prefer the Expo modules already installed before adding anything: `expo-image` for images, `expo-symbols` for icons, `@expo/ui` for native UI controls, `expo-glass-effect`, `react-native-reanimated` and `react-native-gesture-handler` for animation and gestures, and `react-native-safe-area-context` for insets. Check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/v58.0.0/

## Building with EAS

Use EAS to build, sign, and submit in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`). Run it as `bunx eas-cli <command>` wherever docs say `eas`.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- `ios/` and `android/` are generated (Continuous Native Generation) and gitignored. Never create or edit them by hand; configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `bunx expo run:ios|android` locally, or `bunx eas-cli build --profile development`.
