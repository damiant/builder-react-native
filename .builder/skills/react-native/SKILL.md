---
name: react-native
description: >
  Build and run a React Native (Expo) project on iOS simulator, Android emulator,
  or web. Use when the user asks to build, compile, run, launch, start, or preview
  the React Native or Expo app, or mentions expo, metro, simulator, emulator, even if they don't explicitly say "react-native".
---

## Start the Dev Server

```bash
npx expo start
```

This opens the Expo CLI menu. From there, press:

- `i` — open in iOS simulator
- `a` — open in Android emulator
- `w` — open in web browser

## Run on a Specific Platform Directly

```bash
npx expo start --ios
npx expo start --android
npx expo start --web
```

## Build a Production Bundle (EAS / local)

For a local export (static bundle):

```bash
npx expo export
```

For a full native build via EAS (requires Expo account):

```bash
npx eas build --platform ios
npx eas build --platform android
```

## Cloud Environment Limitations

This project runs in a Builder.io cloud sandbox. The sandbox **cannot launch native iOS or Android simulators** — those require a local machine with Xcode or Android Studio. When the user asks to run on iOS or Android:

1. **Do not attempt** `npx expo start --ios` or `npx expo start --android` in the cloud — there is no simulator to connect to.
2. **Clearly tell the user** that native simulator/emulator runs must be done locally.
3. **Give them the exact command** to run in their local terminal:
   - iOS: `npx expo start --ios`
   - Android: `npx expo start --android`
4. **Offer web as an alternative** if they want to preview in the cloud: `npx expo start --web` (this works in the cloud dev server).

For web preview in the cloud, use the DevServerRestart tool to start the server, then the preview iframe will show the app at the configured port.

## Gotchas

- The project uses Expo Router (`expo-router/entry` as main). Don't invoke `react-native run-ios` or `react-native run-android` directly — use `npx expo start` instead.
- If Metro bundler fails to start, clear the cache: `npx expo start --clear`
- iOS simulator requires Xcode and the iOS Simulator app installed locally — not available in the cloud sandbox.
- Android emulator requires Android Studio and a running AVD locally — not available in the cloud sandbox.
- Backgrounding processes with `&` is blocked by ACL policy in the cloud environment.
- Write all commands on a single line — no backslash line continuations.
