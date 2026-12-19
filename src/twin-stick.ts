import { controller, stickVector, type PadButton, type Stick, type TwinStickFrame } from './controller.ts'
import type { InputKind } from './index.ts'
import { twinStyle } from './twin-style.ts'

export interface TouchAction {
  label: string
  /** Optional line icon in a 24 × 24 view box. */
  icon?: string
  run(): void
  /** Supply this for a toggle. Its active state follows the game, including controller input. */
  pressed?(): boolean
}

export interface TwinStickOptions {
  /** Respect the client's selected scheme. Plain browsers follow the last input used. */
  scheme?: InputKind
  /** Radial dead zone for physical sticks. Default 0.15. */
  deadZone?: number
  onPress?(button: PadButton): void
  /** Optional buttons immediately above each stick and two groups along the screen edges. */
  touch?: {
    left?: TouchAction
    right?: TouchAction
    top?: TouchAction[]
    bottom?: TouchAction[]
    moveLabel?: string
    lookLabel?: string
  }
  parent?: HTMLElement
}

export interface TwinStickControls {
  readonly element: HTMLElement
  /** For mountDemoKit's input option. Does not poll the pad a second time. */
  input(): InputKind
  /** Call once per simulation frame. The returned object is reused. */
  sample(): TwinStickFrame
  dispose(): void
}

function div(name: string, parent: HTMLElement) {
  const node = document.createElement('div')
  node.className = 'dk-' + name
  parent.append(node)
  return node
}

function browserInput(): InputKind {
  try {
    return matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard'
  } catch {
    return navigator.maxTouchPoints ? 'touch' : 'keyboard'
  }
}

function nativeInput(): InputKind | undefined {
  const host = globalThis as typeof globalThis & {
    ThreeRT?: { device?: { inputScheme?: InputKind; capabilities?: readonly string[] } }
  }
  const device = host.ThreeRT?.device
  // Older desktop players reported gamepad even when launched with keyboard input.
  if (device?.inputScheme === 'gamepad' && device.capabilities && !device.capabilities.includes('input.buttons'))
    return browserInput()
  return device?.inputScheme
}

/** Visible twin sticks and labelled actions for a coarse pointer, and the
 * same pair of continuous axes on a standard controller. No scene hit zones. */
export function mountTwinStickControls(options: TwinStickOptions = {}): TwinStickControls {
  const deadZone = options.deadZone ?? 0.15
  if (!(deadZone >= 0 && deadZone < 1)) throw new RangeError('deadZone must be in [0, 1)')
  const pad = controller((button) => options.onPress?.(button), deadZone)
  const fixed = options.scheme ?? nativeInput()
  let kind = fixed ?? browserInput()
  const root = div('twin', options.parent ?? document.body)
  if (/Android/.test(navigator.userAgent) && /\bThreeRT\//.test(navigator.userAgent)) root.classList.add('dk-android')
  root.hidden = kind !== 'touch'
  const style = document.createElement('style')
  style.textContent = twinStyle
  document.head.append(style)
  const actions: (() => void)[] = []
  const releases: (() => void)[] = []
  const touch = options.touch ?? {}
  const listeners: [EventTarget, string, EventListener][] = []
  function on(target: EventTarget, type: string, fn: EventListener) {
    target.addEventListener(type, fn)
    listeners.push([target, type, fn])
  }

  // Captures are per control. A second finger can't steal a stick or cancel
  // the other thumb. Ending outside the disc still releases the right owner.
  function contact(el: HTMLElement, update: (e: PointerEvent) => void, finish: (e?: PointerEvent) => void) {
    let id: number | undefined
    function end(e?: PointerEvent) {
      if (id === undefined || (e && e.pointerId !== id)) return
      const prev = id
      id = undefined
      el.classList.remove('dk-held')
      if (el.hasPointerCapture?.(prev)) el.releasePointerCapture(prev)
      finish(e?.type === 'pointerup' ? e : undefined)
    }
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation()
      e.preventDefault()
      if (id !== undefined || e.button !== 0 || root.hidden) return
      id = e.pointerId
      el.setPointerCapture?.(id)
      el.classList.add('dk-held')
      update(e)
    })
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) update(e)
    })
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
      el.addEventListener(type, end)
    releases.push(() => end())
  }

  function button(parent: HTMLElement, action: TouchAction) {
    const el = document.createElement('button')
    el.type = 'button'
    el.className = 'dk-action'
    if (action.icon) {
      const ns = 'http://www.w3.org/2000/svg'
      const svg = document.createElementNS(ns, 'svg')
      svg.setAttribute('viewBox', '0 0 24 24')
      svg.setAttribute('aria-hidden', 'true')
      const path = document.createElementNS(ns, 'path')
      path.setAttribute('d', action.icon)
      svg.append(path)
      el.append(svg)
    }
    const label = document.createElement('span')
    label.textContent = action.label
    el.append(label)
    parent.append(el)
    if (action.pressed) {
      let prev: boolean | undefined
      const sync = () => {
        const next = action.pressed!()
        if (next !== prev) el.setAttribute('aria-pressed', String(next))
        prev = next
      }
      actions.push(sync)
      sync()
    }
    // Secondary fingers do not get compatibility clicks on the mobile host.
    contact(el, () => {}, (e) => {
      if (!e) return
      const { left, top, width, height } = el.getBoundingClientRect()
      if (e.clientX >= left && e.clientX <= left + width && e.clientY >= top && e.clientY <= top + height)
        action.run()
    })
    el.addEventListener('click', (e) => {
      e.stopPropagation()
      if (!e.detail && !(e as PointerEvent).pointerType) action.run() // keyboard / assistive activation
    })
  }

  function stick(side: 'left' | 'right', label: string) {
    const group = div('thumb dk-' + side, root)
    if (touch[side]) button(group, touch[side])
    const disc = div('disc', group)
    disc.setAttribute('role', 'group')
    disc.setAttribute('aria-label', label)
    const knob = div('knob', disc)
    const caption = div('caption', group)
    caption.textContent = label
    let value: Stick | undefined
    contact(disc, (e) => {
      const { left, top, width, height } = disc.getBoundingClientRect()
      if (width <= 0 || height <= 0) return
      const x = (e.clientX - left - width / 2) / (width * 0.34)
      const y = (e.clientY - top - height / 2) / (height * 0.34)
      value = stickVector(x, y, 0.075)
      const p = stickVector(x, y, 0)
      // Move only the thumb, never reflow the control surface.
      knob.style.transform = 'translate(' + (p.x * 100).toFixed(1) + '%, ' + (p.y * 100).toFixed(1) + '%)'
    }, () => {
      value = undefined
      knob.style.transform = ''
    })
    return () => value
  }
  const move = stick('left', touch.moveLabel ?? 'Move')
  const look = stick('right', touch.lookLabel ?? 'Look')
  for (const edge of ['top', 'bottom'] as const) {
    const entries = touch[edge]
    if (!entries?.length) continue
    const rail = div('rail dk-' + edge, root)
    for (const action of entries) button(rail, action)
  }
  function release() {
    for (const end of releases) end()
  }
  function show(next: InputKind) {
    if (fixed || next === kind) return
    release()
    kind = next
    root.hidden = next !== 'touch'
  }
  for (const type of ['contextmenu', 'touchstart', 'mousedown', 'dblclick'])
    root.addEventListener(type, (e) => { e.preventDefault(); e.stopPropagation() }, { passive: false })
  on(window, 'pointerdown', (e) => show((e as PointerEvent).pointerType === 'touch' ? 'touch' : 'keyboard'))
  on(window, 'keydown', () => show('keyboard'))
  on(window, 'resize', release)
  on(window, 'gamepaddisconnected', () => show(browserInput()))
  let suspended = false
  function suspend() {
    suspended = true
    release()
    pad.blur()
  }
  on(window, 'blur', suspend)
  on(window, 'focus', () => { suspended = false })
  on(document, 'visibilitychange', () => {
    if (document.hidden) suspend()
    else suspended = false
  })
  const frame: TwinStickFrame = { ...pad.frame }
  return {
    element: root,
    input: () => kind,
    sample() {
      let pads: (Gamepad | null)[] = []
      if (!suspended) {
        // Browsers may deny the gamepad feature to an embedded page.
        try { pads = navigator.getGamepads?.() ?? [] } catch {}
        if (pad.poll(pads) && !move() && !look()) show('gamepad')
      }
      frame.move = move() ?? pad.frame.move
      frame.look = look() ?? pad.frame.look
      if (!root.hidden) for (const sync of actions) sync()
      return frame
    },
    dispose() {
      release()
      pad.blur()
      for (const [target, type, fn] of listeners) target.removeEventListener(type, fn)
      root.remove()
      style.remove()
    },
  }
}
