# demo-kit

Shared controls and HUD for ThreeRT demos.

- **Twin sticks** with visible Move and Look controls, labelled actions and the standard Gamepad API. The game reads both inputs through one frame sample.

- **Controls legend** in the lower left. It stays on screen while you play and follows the input used last (keyboard, touch or gamepad). It folds to a single `?` but never disappears. `?` or the button opens the full list.
- **Ray tracing chip** in the upper left.
  - In a browser it says the page is raster ("Ray tracing off · WebGPU raster"); one tap explains the difference and shows the way to the app for this platform.
  - Inside ThreeRT it shows on, off or unavailable from a function you pass in, with the client's toggle (⌘T, Ctrl+Shift+T, the light button on iPhone). There's no download prompt there.
- **App funnel**, also usable on its own (for example on a loading screen):
  - macOS and Windows: open in ThreeRT, or download.
  - iPhone: three numbered steps — install TestFlight, join the beta, open the demo. Completed steps are remembered across the trip to the App Store, and if `threert://` doesn't open there's a fallback message.
  - Android: open in ThreeRT, or download, when `app.opensOnAndroid` is set. Otherwise only the note (write an honest one) and the downloads link.

The kit uses plain DOM and has no runtime dependencies. Import just the components you need. They run in browsers and ThreeRT's mirrored HUD and bundle through Vite and `threert package`.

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
      { gesture: 'Move', label: 'walk' },
      { gesture: 'Look', label: 'look around' },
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

## Twin sticks

Declare the actual hardware requirements in the project's `threert.json`. A phone can use the page's own visible controls. A handheld can use a controller without a touchscreen.

```json
{
  "input": {
    "gamepad": { "needs": ["input.buttons", "input.analog.left", "input.analog.right"] },
    "touch": { "needs": ["input.touch"], "controls": "page" }
  },
  "controls": { "gamepad": "standard" }
}
```

Mount once, then sample once per frame. The host latches brief taps until the next poll. Pass `sticks.input` to the legend so it shares that sample.

```ts
import { mountDemoKit, mountTwinStickControls } from '@threert/demo-kit'

const sticks = mountTwinStickControls({
  onPress(button) {
    if (button === 'a') tour.toggle()
  },
  touch: {
    left: { label: 'Run', run: () => player.toggleRun(), pressed: () => player.running },
    bottom: [{ label: 'Tour', run: () => tour.toggle(), pressed: () => tour.active }],
  },
})
const hints = mountDemoKit({
  input: sticks.input, touchHUD: true,
  controls: {
    gamepad: [{ keys: ['LS'], label: 'walk' }, { keys: ['RS'], label: 'look' }],
    touch: [{ gesture: 'Move', label: 'walk' }, { gesture: 'Look', label: 'look around' }],
  },
})
function update(dt: number) {
  const { move, look, held } = sticks.sample()
  player.walk(move.x, -move.y, player.running || held('r2'), dt)
  camera.orbit(look.x * dt, look.y * dt)
}
// On teardown, call hints.dispose() and sticks.dispose().
```

Axes use a unit disc, positive right and down. The physical dead zone is radial and defaults to 0.15. The returned frame is reused. `onPress` runs once at the leading edge. Use `held` for continuous actions. Physical input works even in Touch mode. ThreeRT's selected scheme determines whether the virtual sticks are visible. In a browser the last input wins. An explicit `scheme` pins the presentation.

`touch.left` and `touch.right` sit above the sticks. `touch.top` and `touch.bottom` accept short lists of actions. An optional `icon` is an SVG path in a 24 by 24 view box. `pressed()` keeps toggles in sync with the scene. The controls capture individual pointers and release them on cancellation, blur or resize. Blank areas remain available to the page.

## Develop

```sh
npm install
npm run demo   # playground: ?platform=ios|mac|windows|android, ?rt=on|off|unavailable|pending
npm run check  # types, controller and multi-touch tests, then both bundles
npm run build  # refresh dist/ before committing
```

## License

MIT
