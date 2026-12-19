# demo-kit

Corner hints for ThreeRT's own demos (EdinburghRT, StrasbourgRT, …):

- **Controls legend** in the lower left. It stays on screen while you play and follows the input used last (keyboard, touch or gamepad). It folds to a single `?` but never disappears. `?` or the button opens the full list.
- **Ray tracing chip** in the upper left.
  - In a browser it says the page is raster ("Ray tracing off · WebGPU raster"); one tap explains the difference and shows the way to the app for this platform.
  - Inside ThreeRT it shows on, off or unavailable from a function you pass in, with the client's toggle (⌘T, Ctrl+Shift+T, the light button on iPhone). There's no download prompt there.
- **App funnel**, also usable on its own (for example on a loading screen):
  - macOS and Windows: open in ThreeRT, or download.
  - iPhone: three numbered steps — install TestFlight, join the beta, open the demo. Completed steps are remembered across the trip to the App Store, and if `threert://` doesn't open there's a fallback message.
  - Android: open in ThreeRT, or download, when `app.opensOnAndroid` is set. Otherwise only the note (write an honest one) and the downloads link.

It's an opt-in library for demos we write. It isn't part of ThreeRT's runtime or clients, and apps built on ThreeRT never load it. It's plain DOM with one injected stylesheet, has no dependencies and is about 15 KiB minified. It works in browsers and in ThreeRT's mirrored HUD (linkedom), and bundles through Vite and through `threert package` (esbuild).

## Install

Pin a commit. The package isn't published to npm:

```sh
npm install https://codeload.github.com/threert/demo-kit/tar.gz/<commit>
```

`dist/` is committed, so nothing builds on install.

## Use

```ts
import { mountDemoKit, insideThreeRT } from '@threert/demo-kit'

const native = insideThreeRT()
mountDemoKit({
  title: 'Royal Mile',
  storage: 'my-demo', // localStorage prefix: legend folded, steps done, first visit
  native,
  // Inside ThreeRT only: 'on' | 'off' | 'unavailable' | 'pending'.
  status: native ? () => ({ rayTracing: renderer.rayTracing?.enabled ? 'on' : 'off' }) : undefined,
  controls: {
    keyboard: [
      { keys: ['W', 'A', 'S', 'D'], label: 'walk' },
      { keys: ['Shift'], label: 'run' },
      { gesture: 'drag', label: 'look' },
    ],
    touch: [
      { gesture: 'drag left', label: 'walk' },
      { gesture: 'drag right', label: 'look' },
    ],
    gamepad: [{ keys: ['L'], label: 'walk' }],
  },
  more: { keyboard: [{ keys: ['Esc'], label: 'menu' }] }, // extra rows in the full list
  actions: [{ label: 'Guided walk', run: () => tour() }],
  links: [{ label: 'Source', href: 'https://github.com/…' }], // browser only
  app: {
    open: 'threert://github.com/threert/my-demo',
    download: 'https://threert.dev/download/',
    testflight: 'https://testflight.apple.com/join/…',
  },
  copy: {
    browserBody: 'What this page draws without ray tracing.',
    appBody: 'What the app adds.',
    androidNote: "The Android app can't open this demo yet.",
  },
})
```

Every string can be replaced through `copy`. The defaults are in `src/index.ts`.

Other exports:

| | |
|---|---|
| `appFunnel({ app, copy, platform, storage })` | the funnel as an element to place anywhere |
| `detectPlatform()` | `'mac' \| 'windows' \| 'ios' \| 'android' \| 'other'` (iPadOS counts as iOS) |
| `insideThreeRT()` | true in a ThreeRT client (its user agent contains `ThreeRT/`) |

`mountDemoKit` returns `{ element, platform, openApp, openControls, close, setInput, dispose }`.

Pointer and wheel events on the hints don't reach the page. Keys pass through, apart from `?` (toggles the list) and Esc (closes it).

## Develop

```sh
npm install
npm run demo   # playground: ?platform=ios|mac|windows|android, ?rt=on|off|unavailable|pending
npm run check  # types, plus an esbuild bundle of src/ and dist/
npm run build  # refresh dist/ before committing
```

## License

MIT
