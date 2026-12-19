import assert from 'node:assert/strict'
import test from 'node:test'
import { parseHTML } from 'linkedom'
import { controller, stickVector, type PadButton } from '../src/controller.ts'
import { mountTwinStickControls } from '../src/twin-stick.ts'

function gamepad(axes: number[], buttons: number[] = [], index = 0): Gamepad {
  return {
    mapping: 'standard', index, connected: true, axes,
    buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: buttons.includes(i) })),
  } as Gamepad
}

test('a radial dead zone preserves direction and continuous speed, diagonals never outrun the cardinal axes', () => {
  assert.deepEqual(stickVector(0.1, -0.1), { x: 0, y: 0 })
  assert.deepEqual(stickVector(Number.NaN, 0.9), { x: 0, y: 0 })
  assert.ok(Math.abs(stickVector(0.575, 0).x - 0.5) < 1e-6)
  const { x, y } = stickVector(0.97, -0.98)
  assert.ok(Math.abs(Math.hypot(x, y) - 1) < 1e-6)
  assert.ok(Math.abs(y / x + 0.98 / 0.97) < 1e-6)
})

test('standard dual sticks, one action per press, disconnect, focus and nonstandard pads', () => {
  const taps: PadButton[] = []
  const pad = controller((button) => taps.push(button))
  const still = gamepad([0, 0, 0, 0])
  const run = gamepad([-1, 0, 0, 1], [1, 7], 1)
  assert.equal(pad.poll([gamepad([0, 0], [0]), { ...run, mapping: '' }]), false)
  assert.equal(pad.poll([still, run]), true)
  assert.equal(pad.frame.move.x, -1)
  assert.equal(pad.frame.look.y, 1)
  assert.ok(pad.frame.held('r2'))
  pad.poll([still, run])
  assert.deepEqual(taps, ['b', 'r2'])
  pad.blur()
  pad.poll([run])
  assert.equal(pad.frame.move.x, 0)
  assert.equal(pad.frame.held('r2'), false)
  pad.poll([still])
  pad.poll([run])
  assert.deepEqual(taps, ['b', 'r2', 'b', 'r2'])
  pad.poll([null])
  assert.equal(pad.frame.held('r2'), false)
  assert.equal(pad.frame.look.y, 0)
})

test('the mirrored HUD owns only its visible controls and can capture both thumbs and an action independently', t => {
  const { window, document } = parseHTML('<html><head></head><body><canvas></canvas></body></html>')
  const host: any = globalThis
  let pads: Gamepad[] = []
  for (const [key, value] of Object.entries({
    window, document, navigator: { getGamepads: () => pads },
    ThreeRT: { device: { inputScheme: 'touch', capabilities: ['input.touch', 'input.buttons'] } },
  })) {
    const old = Object.getOwnPropertyDescriptor(host, key)
    Object.defineProperty(host, key, { value, configurable: true })
    t.after(() => old ? Object.defineProperty(host, key, old) : Reflect.deleteProperty(host, key))
  }
  let presses = 0
  const kit = mountTwinStickControls({ touch: { top: [{ label: 'Lights', run: () => presses++ }] } })
  const left = document.querySelector('.dk-left .dk-disc')!
  const right = document.querySelector('.dk-right .dk-disc')!
  const button = document.querySelector('button')!
  for (const el of [left, right, button])
    Object.assign(el, { getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) })
  const send = (el: Element, type: string, pointerId: number, clientX = 50, clientY = 50) => {
    el.dispatchEvent(Object.assign(new window.Event(type, { bubbles: true, cancelable: true }), {
      pointerId, pointerType: 'touch', clientX, clientY, button: 0,
    }))
  }
  send(document.querySelector('canvas')!, 'pointerdown', 8, 0, 0)
  send(document.querySelector('canvas')!, 'pointerup', 8, 0, 0)
  assert.equal(presses, 0)
  send(left, 'pointerdown', 1)
  send(right, 'pointerdown', 2)
  send(left, 'pointermove', 1, 50, -90)
  send(right, 'pointermove', 2, 90, 50)
  send(button, 'pointerdown', 3)
  send(button, 'pointerup', 3)
  assert.equal(presses, 1)
  send(left, 'pointerdown', 4)
  send(left, 'pointerup', 4)
  assert.equal(kit.sample().move.y, -1)
  assert.equal(kit.sample().look.x, 1)
  send(left, 'pointercancel', 1)
  assert.equal(kit.sample().move.y, 0)
  assert.equal(kit.sample().look.x, 1)
  send(right, 'lostpointercapture', 2)
  assert.equal(kit.sample().look.x, 0)
  send(button, 'pointerdown', 5)
  send(button, 'pointerup', 5, -100, 400)
  send(button, 'pointerdown', 6)
  send(button, 'pointercancel', 6)
  assert.equal(presses, 1)
  pads = [gamepad([1, 0, -1, 0], [7])]
  assert.equal(kit.sample().move.x, 1)
  assert.ok(kit.sample().held('r2'))
  assert.equal(kit.input(), 'touch')
  assert.equal(kit.element.hidden, false)
  send(left, 'pointerdown', 7, 50, 100)
  window.dispatchEvent(new window.Event('blur'))
  assert.equal(kit.sample().move.y, 0)
  assert.equal(kit.sample().held('r2'), false)
  window.dispatchEvent(new window.Event('focus'))
  assert.equal(kit.sample().held('r2'), false)
  kit.dispose()
  assert.equal(document.querySelector('.dk-twin'), null)
  assert.equal(document.head.querySelector('style'), null)
  const fixed = mountTwinStickControls({ scheme: 'gamepad' })
  assert.equal(fixed.element.hidden, true)
  assert.equal(fixed.input(), 'gamepad')
  fixed.dispose()
})
