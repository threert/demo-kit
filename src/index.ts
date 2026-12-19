// @threert/demo-kit: corner hints for ThreeRT's own demos.
//
// - a controls legend in the lower left that stays on screen while you play
//   (keyboard, touch or gamepad, whichever was used last), with a full list behind "?"
// - a ray tracing chip in the upper left: in a browser it says the page is raster
//   and leads to the ThreeRT app for this platform; inside ThreeRT it reports the
//   renderer's state through a function the demo passes in
//
// Opt-in and self-contained: nothing here is part of ThreeRT's runtime or clients,
// and nothing is specific to one demo. Plain DOM, one injected stylesheet.
import { css } from './style.ts'

export { mountTwinStickControls, type TwinStickControls, type TwinStickOptions, type TouchAction } from './twin-stick.ts'
export { type Stick, type PadButton, type TwinStickFrame } from './controller.ts'

export type InputKind = 'keyboard' | 'touch' | 'gamepad'
export type Platform = 'mac' | 'windows' | 'ios' | 'android' | 'other'

/** One legend entry: keycaps (`keys`) or a touch gesture (`gesture`), then what it does. */
export interface Control {
  keys?: string[] | undefined
  gesture?: string | undefined
  label: string
}

/** What the renderer is doing now. `pending`: tracing is on but the first traced frame is not out yet. */
export interface RenderStatus {
  rayTracing: 'on' | 'off' | 'unavailable' | 'pending'
  /** Optional detail shown in the chip's sheet, such as the reason the renderer fell back to raster. */
  detail?: string | undefined
}

export interface AppLinks {
  /** Deep link that opens this demo in the app, such as threert://github.com/owner/repo */
  open?: string | undefined
  /** Download page. Platform anchors (#mac, #windows, #ios, #android) are appended. */
  download?: string | undefined
  /** Public TestFlight link for the iPhone app. */
  testflight?: string | undefined
  /** TestFlight on the App Store. */
  testflightApp?: string | undefined
  /** Name of the app in buttons. */
  name?: string | undefined
  /** The Android app opens this demo: Android gets Open and Get like a Mac. Otherwise only the note and downloads. */
  opensOnAndroid?: boolean | undefined
}

export interface Copy {
  browserChip: string
  browserChipDetail: string
  browserTitle: string
  browserBody: string
  appBody: string
  chipOn: string
  chipOff: string
  chipUnavailable: string
  chipPending: string
  nativeOnBody: string
  nativeOffBody: string
  nativeUnavailableBody: string
  nativePendingBody: string
  macNote: string
  windowsNote: string
  iosNote: string
  androidNote: string
  otherNote: string
  missed: string
  iosMissed: string
  controlsTitle: string
  more: string
}

export interface Action {
  label: string
  run(): void
}

export interface DemoKitOptions {
  /** Legend shown in the corner, per input kind. Keep each list short (three to five entries). */
  controls: Partial<Record<InputKind, Control[]>>
  /** Extra entries for the full list behind "?". */
  more?: Partial<Record<InputKind, Control[]>> | undefined
  /** Title of the full controls list. */
  title?: string | undefined
  /** Buttons in the full list, such as "Guided tour". */
  actions?: Action[] | undefined
  /** Links in the full list (browser only), such as the demo's home page and source. */
  links?: { label: string; href: string }[] | undefined
  /** Renderer state. Called a few times a second. Leave out in a plain browser page. */
  status?: (() => RenderStatus | undefined) | undefined
  /** Running inside a ThreeRT client. Default: the user agent names ThreeRT. */
  native?: boolean | undefined
  /** Visitor's platform for the app links. Default: detectPlatform(). */
  platform?: Platform | undefined
  app?: AppLinks | undefined
  copy?: Partial<Copy> | undefined
  /** Override the input kind detection (for example from the client's input scheme). */
  input?: (() => InputKind | undefined) | undefined
  /** Leave the lower corners clear for visible sticks. Keep a help button at the top right. */
  touchHUD?: boolean
  /** Key that opens the full list. Default "?". */
  helpKey?: string | undefined
  /** localStorage prefix for the folded legend and the iPhone steps. */
  storage?: string | undefined
  parent?: HTMLElement | undefined
  /** Milliseconds of play before the legend dims (it never hides). Default 9000. */
  quietAfter?: number | undefined
}

export interface DemoKit {
  readonly element: HTMLElement
  readonly platform: Platform
  /** Show the ray tracing sheet with the app links. */
  openApp(): void
  /** Show the full controls list. */
  openControls(): void
  close(): void
  setInput(kind: InputKind): void
  dispose(): void
}

const defaults: Copy = {
  browserChip: 'Ray tracing off',
  browserChipDetail: 'WebGPU raster',
  browserTitle: 'This browser draws raster',
  browserBody: 'WebGPU rasterizes the scene: shadow maps and screen-space approximations.',
  appBody: 'ThreeRT traces rays on your GPU: shadows from every light, real reflections and light that bounces between surfaces.',
  chipOn: 'Ray tracing on',
  chipOff: 'Ray tracing off',
  chipUnavailable: 'Raster',
  chipPending: 'Ray tracing…',
  nativeOnBody: 'Shadows, reflections and bounced light are ray traced on this GPU.',
  nativeOffBody: 'Ray tracing is switched off. The picture is raster until you switch it back on.',
  nativeUnavailableBody: 'This GPU has no hardware ray queries, so ThreeRT draws raster here.',
  nativePendingBody: 'Ray tracing is starting.',
  macNote: 'Free for macOS.',
  windowsNote: 'Preview for Windows. Needs a DirectX 12 GPU with ray tracing.',
  iosNote: 'Ray tracing needs iPhone 15 Pro or later. Older iPhones open the demo in raster.',
  androidNote: 'ThreeRT for Android is a preview.',
  otherNote: 'ThreeRT runs on macOS, Windows, iPhone and Android.',
  missed: "ThreeRT didn't open. Install it first.",
  iosMissed: "ThreeRT didn't open. Do steps 1 and 2 first, then come back here.",
  controlsTitle: 'Controls',
  more: 'All controls',
}

/** Best guess at the visitor's platform from the user agent. iPadOS reports a Mac with touch. */
export function detectPlatform(nav: Navigator = navigator): Platform {
  const ua = nav.userAgent || ''
  const platform = nav.platform || ''
  if (/iPhone|iPad|iPod/.test(ua) || (/Mac/.test(platform) && nav.maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  if (/Mac/.test(platform) || /Mac OS X/.test(ua)) return 'mac'
  if (/Win/.test(platform) || /Windows/.test(ua)) return 'windows'
  return 'other'
}

/** True inside a ThreeRT client (its pages report ThreeRT/<version> in the user agent). */
export function insideThreeRT(nav: Navigator = navigator) {
  return /\bThreeRT\//.test(nav.userAgent || '')
}

function detectInput(): InputKind {
  try {
    if (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches) return 'touch'
    if (matchMedia('(pointer: fine)').matches) return 'keyboard'
  } catch {}
  return navigator.maxTouchPoints > 0 ? 'touch' : 'keyboard'
}

function store(prefix: string) {
  return {
    get(key: string) {
      try {
        return localStorage.getItem(prefix + ':' + key)
      } catch {
        return null
      }
    },
    set(key: string, value: string) {
      try {
        localStorage.setItem(prefix + ':' + key, value)
      } catch {}
    },
  }
}

type Tag = keyof HTMLElementTagNameMap
function node<K extends Tag>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag)
  if (className) e.className = className
  if (text !== undefined) e.textContent = text
  return e
}

function controlNodes(item: Control) {
  const wrap = node('span', 'dk-item')
  if (item.keys?.length) {
    const keys = node('span', 'dk-keys')
    for (const k of item.keys) keys.append(node('kbd', undefined, k))
    wrap.append(keys)
  } else if (item.gesture) wrap.append(node('span', 'dk-gesture', item.gesture))
  wrap.append(node('span', 'dk-label', item.label))
  return wrap
}

/** Remember whether a deep link opened the app. Browsers say nothing when no app handles a scheme. */
function watchLaunch(link: HTMLAnchorElement, missed: () => void) {
  link.addEventListener('click', () => {
    let left = false
    const away = () => {
      left = true
    }
    addEventListener('blur', away, { once: true })
    addEventListener('pagehide', away, { once: true })
    document.addEventListener('visibilitychange', away, { once: true })
    setTimeout(() => {
      removeEventListener('blur', away)
      removeEventListener('pagehide', away)
      document.removeEventListener('visibilitychange', away)
      if (!left && document.visibilityState === 'visible') missed()
    }, 2000)
  })
}

export interface FunnelOptions {
  app?: AppLinks | undefined
  copy?: Partial<Copy> | undefined
  platform?: Platform | undefined
  storage?: string | undefined
}

/**
 * The way to the app for this visitor's platform, as an element to place anywhere
 * (the chip's sheet, a loading screen). On iPhone it is three steps that survive a
 * trip to the App Store: install TestFlight, join the beta, open the demo.
 */
export function appFunnel(options: FunnelOptions = {}): HTMLElement {
  const copy = { ...defaults, ...options.copy }
  const app = options.app ?? {}
  const name = app.name ?? 'ThreeRT'
  const platform = options.platform ?? detectPlatform()
  const saved = store(options.storage ?? 'threert-demo-kit')
  injectStyle()
  const root = node('div', 'dk dk-funnel')
  const anchor = (id: string) => (app.download ? app.download.replace(/#.*$/, '') + '#' + id : undefined)
  const link = (label: string, href: string | undefined, primary = false) => {
    const a = node('a', 'dk-btn' + (primary ? ' dk-primary' : ''), label)
    if (href) a.href = href
    if (/^https?:/.test(href ?? '')) {
      a.target = '_blank'
      a.rel = 'noopener'
    }
    return a
  }
  const miss = (text: string) => node('p', 'dk-miss', text)
  if (platform === 'ios') {
    const done = new Set((saved.get('steps') ?? '').split(',').filter(Boolean))
    const steps = node('ol', 'dk-steps')
    const rows: [string, string, string, string | undefined][] = [
      ['testflight', 'Install TestFlight', 'Apple’s beta app, free', app.testflightApp],
      ['join', `Join the ${name} beta`, 'Then install it from TestFlight', app.testflight],
      ['open', 'Open this demo', `In ${name}`, app.open],
    ]
    for (const [id, title, hint, href] of rows) {
      if (!href) continue
      const li = node('li')
      if (done.has(id)) li.classList.add('dk-done')
      const a = node('a')
      a.href = href
      const text = node('span')
      text.append(node('b', undefined, title), node('em', undefined, hint))
      a.append(text, node('i', undefined, id === 'open' ? 'Open' : 'Get'))
      a.addEventListener('click', () => {
        done.add(id)
        li.classList.add('dk-done')
        saved.set('steps', [...done].join(','))
      })
      if (id === 'open') watchLaunch(a, () => root.classList.add('dk-missed'))
      li.append(a)
      steps.append(li)
    }
    root.append(steps, miss(copy.iosMissed), node('p', 'dk-note', copy.iosNote))
    return root
  }
  const cta = node('div', 'dk-cta')
  if (platform === 'mac' || platform === 'windows' || (platform === 'android' && app.opensOnAndroid)) {
    if (app.open) {
      const open = link(`Open in ${name}`, app.open, true)
      watchLaunch(open, () => root.classList.add('dk-missed'))
      cta.append(open)
    }
    const get = { mac: `Get ${name} for Mac`, windows: `Get ${name} for Windows`, android: `Get ${name} for Android` }
    cta.append(link(get[platform], anchor(platform), !app.open))
    const note = { mac: copy.macNote, windows: copy.windowsNote, android: copy.androidNote }
    root.append(cta, miss(copy.missed), node('p', 'dk-note', note[platform]))
  } else if (platform === 'android') {
    root.append(node('p', 'dk-note', copy.androidNote))
    cta.append(link(`${name} downloads`, anchor('android')))
    root.append(cta)
  } else {
    cta.append(link(`${name} downloads`, app.download, true))
    root.append(cta, node('p', 'dk-note', copy.otherNote))
  }
  return root
}

let styled = false
function injectStyle() {
  if (styled || document.getElementById('threert-demo-kit')) return
  const style = node('style')
  style.id = 'threert-demo-kit'
  style.textContent = css
  document.head.append(style)
  styled = true
}

export function mountDemoKit(options: DemoKitOptions): DemoKit {
  injectStyle()
  const copy = { ...defaults, ...options.copy }
  const native = options.native ?? insideThreeRT()
  const platform = options.platform ?? detectPlatform()
  const saved = store(options.storage ?? 'threert-demo-kit')
  const helpKey = options.helpKey ?? '?'
  const root = node('div', 'dk')
  if (native && platform === 'android') root.classList.add('dk-android')
  const kinds = (Object.keys(options.controls) as InputKind[]).filter((k) => options.controls[k]?.length)
  let input: InputKind = options.input?.() ?? detectInput()
  if (!kinds.includes(input)) input = kinds[0] ?? 'keyboard'
  let shownTab: InputKind = input

  // Upper left: ray tracing chip and its sheet.
  const top = node('div', 'dk-corner dk-tl')
  const chip = node('button', 'dk-chip dk-raster')
  chip.type = 'button'
  const dot = node('span', 'dk-dot')
  const chipText = node('span')
  const chipLabel = node('b', undefined, copy.browserChip)
  const chipDetail = node('small')
  chipText.append(chipLabel)
  if (!native) {
    chipDetail.textContent = ' · ' + copy.browserChipDetail
    chipText.append(chipDetail)
  }
  chip.append(dot, chipText)
  const sheet = node('section', 'dk-card')
  sheet.hidden = true
  const sheetTitle = node('h2')
  const sheetBody = node('p')
  const sheetDetail = node('p', 'dk-note')
  sheetDetail.hidden = true
  sheet.append(sheetTitle, sheetBody, sheetDetail)
  if (!native) {
    sheetTitle.textContent = copy.browserTitle
    sheetBody.textContent = copy.browserBody
    const more = node('p')
    more.append(node('b', undefined, copy.appBody))
    sheet.append(more, node('div', 'dk-rule'), appFunnel({ ...options, platform }))
  }
  top.append(chip, sheet)

  // Lower left: the legend bar, and the full list above it.
  const bottom = node('div', 'dk-corner dk-bl')
  const bar = node('div', 'dk-bar')
  bar.setAttribute('role', 'note')
  const toggle = node('button', 'dk-toggle')
  toggle.type = 'button'
  toggle.title = copy.more
  toggle.setAttribute('aria-label', copy.more)
  toggle.append(node('kbd', undefined, helpKey === '?' ? '?' : helpKey), node('span', 'dk-label', copy.controlsTitle))
  const items = node('span', 'dk-items')
  const fold = node('button', 'dk-fold')
  fold.type = 'button'
  bar.append(toggle, items, fold)
  const help = node('section', 'dk-card')
  help.hidden = true
  bottom.append(bar, help)
  root.append(top, bottom)
  ;(options.parent ?? document.body).append(root)

  function renderLegend() {
    root.classList.toggle('dk-touch-hud', !!options.touchHUD && input === 'touch')
    items.replaceChildren(...(options.controls[input] ?? []).map(controlNodes))
  }
  function renderHelp() {
    const content: Node[] = [node('h2', undefined, options.title ?? copy.controlsTitle)]
    if (kinds.length > 1) {
      const tabs = node('div', 'dk-tabs')
      const names: Record<InputKind, string> = { keyboard: 'Keyboard', touch: 'Touch', gamepad: 'Controller' }
      for (const kind of kinds) {
        const tab = node('button', kind === shownTab ? 'dk-open' : undefined, names[kind])
        tab.type = 'button'
        tab.addEventListener('click', () => {
          shownTab = kind
          renderHelp()
        })
        tabs.append(tab)
      }
      content.push(tabs)
    }
    const table = node('div', 'dk-table')
    for (const item of [...(options.controls[shownTab] ?? []), ...(options.more?.[shownTab] ?? [])]) {
      const row = controlNodes(item)
      const label = row.lastChild!
      table.append(row, label)
    }
    content.push(table)
    if (options.actions?.length) {
      const actions = node('div', 'dk-actions')
      for (const action of options.actions) {
        const b = node('button', 'dk-btn', action.label)
        b.type = 'button'
        b.addEventListener('click', () => {
          close()
          action.run()
        })
        actions.append(b)
      }
      content.push(actions)
    }
    if (!native && options.links?.length) {
      const links = node('div', 'dk-links')
      for (const { label, href } of options.links) {
        const a = node('a', undefined, label)
        a.href = href
        links.append(a)
      }
      content.push(links)
    }
    help.replaceChildren(...content)
  }
  function setFolded(folded: boolean) {
    bar.classList.toggle('dk-folded', folded)
    fold.textContent = folded ? '›' : '‹'
    fold.title = folded ? 'Show hints' : 'Fold hints'
    saved.set('legend', folded ? 'folded' : 'open')
  }

  function close() {
    sheet.hidden = help.hidden = true
    chip.classList.remove('dk-open')
    toggle.classList.remove('dk-open')
  }
  function openControls() {
    close()
    shownTab = input
    renderHelp()
    help.hidden = false
    toggle.classList.add('dk-open')
    bottom.classList.remove('dk-quiet')
    if (document.pointerLockElement) document.exitPointerLock?.()
  }
  function openApp() {
    close()
    sheet.hidden = false
    chip.classList.add('dk-open')
    if (document.pointerLockElement) document.exitPointerLock?.()
  }
  function setInput(kind: InputKind) {
    if (kind === input || !kinds.includes(kind)) return
    input = kind
    renderLegend()
  }

  // The game listens on window. Presses on the hints stay with the hints; moves and
  // releases still bubble so a drag that ends over a corner finishes in the game.
  for (const type of ['pointerdown', 'mousedown', 'touchstart', 'wheel', 'click', 'dblclick'])
    root.addEventListener(type, (e) => e.stopPropagation(), { passive: true })
  for (const b of [chip, toggle, fold])
    b.addEventListener('mousedown', (e) => e.preventDefault()) // keep keyboard focus on the page
  chip.addEventListener('click', () => (sheet.hidden ? openApp() : close()))
  toggle.addEventListener('click', () => (help.hidden ? openControls() : close()))
  fold.addEventListener('click', () => setFolded(!bar.classList.contains('dk-folded')))

  const listeners: [EventTarget, string, EventListener][] = []
  const on = (target: EventTarget, type: string, fn: EventListener) => {
    target.addEventListener(type, fn)
    listeners.push([target, type, fn])
  }
  let playing = 0
  let quiet: ReturnType<typeof setTimeout> | undefined
  function played() {
    if (!playing) playing = performance.now()
    if (quiet === undefined && !bottom.classList.contains('dk-quiet'))
      quiet = setTimeout(() => {
        quiet = undefined
        if (help.hidden) bottom.classList.add('dk-quiet')
      }, options.quietAfter ?? 9000)
  }
  on(window, 'keydown', (event) => {
    const e = event as KeyboardEvent
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === helpKey || (helpKey === '?' && e.code === 'Slash' && e.shiftKey)) {
      if (help.hidden) openControls()
      else close()
      return
    }
    if (e.key === 'Escape') close()
    else if (!root.contains(document.activeElement)) close()
    if (!options.input) setInput('keyboard')
    played()
  })
  on(window, 'pointerdown', (event) => {
    const e = event as PointerEvent
    close()
    if (!options.input) setInput(e.pointerType === 'touch' ? 'touch' : 'keyboard')
    played()
  })

  // Status, gamepads and the client's input scheme change without events here.
  let last = ''
  function poll() {
    if (options.input) {
      const kind = options.input()
      if (kind) setInput(kind)
    } else if (kinds.includes('gamepad')) {
      try {
        for (const pad of navigator.getGamepads?.() ?? []) {
          if (!pad) continue
          if (pad.buttons.some((b) => b.pressed) || pad.axes.some((a) => Math.abs(a) > 0.5)) {
            setInput('gamepad')
            played()
          }
        }
      } catch {}
    }
    if (!native) return
    const s = options.status?.()
    const state = s?.rayTracing ?? 'unavailable'
    const key = state + '|' + (s?.detail ?? '')
    if (key === last) return
    last = key
    chip.classList.remove('dk-on', 'dk-raster', 'dk-pending')
    chip.classList.add(state === 'on' ? 'dk-on' : state === 'pending' ? 'dk-pending' : 'dk-raster')
    chipLabel.textContent =
      state === 'on' ? copy.chipOn : state === 'off' ? copy.chipOff : state === 'pending' ? copy.chipPending : copy.chipUnavailable
    sheetTitle.textContent = chipLabel.textContent
    sheetBody.textContent =
      state === 'on'
        ? copy.nativeOnBody
        : state === 'off'
          ? copy.nativeOffBody + ' ' + toggleHint()
          : state === 'pending'
            ? copy.nativePendingBody
            : copy.nativeUnavailableBody
    sheetDetail.hidden = !s?.detail
    sheetDetail.textContent = s?.detail ?? ''
  }
  const timer = setInterval(poll, 400)

  renderLegend()
  setFolded(saved.get('legend') === 'folded')
  poll()
  if (!native && saved.get('seen') !== '1') {
    chip.classList.add('dk-nudge')
    saved.set('seen', '1')
  }

  return {
    element: root,
    platform,
    openApp,
    openControls,
    close,
    setInput,
    dispose() {
      clearInterval(timer)
      if (quiet) clearTimeout(quiet)
      for (const [target, type, fn] of listeners) target.removeEventListener(type, fn)
      root.remove()
    },
  }
}

/** How the ThreeRT client in front of the page switches ray tracing. */
function toggleHint() {
  const p = navigator.platform || ''
  if (/Mac/.test(p)) return 'Press ⌘T.'
  if (/Win/.test(p)) return 'Press Ctrl+Shift+T.'
  return 'Use the light button above the picture.'
}
