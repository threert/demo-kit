/** Web Gamepad standard layout. The names match ThreeRT's declarative bindings. */
const buttons = [
    'a', 'b', 'x', 'y', 'l1', 'r1', 'l2', 'r2', 'select', 'start', 'l3', 'r3', 'up', 'down', 'left', 'right',
];
const zero = Object.freeze({ x: 0, y: 0 });
/** A circular dead zone with a continuous response up to full throw. */
export function stickVector(x = 0, y = 0, deadZone = 0.15) {
    const length = Math.hypot(x, y);
    if (!Number.isFinite(length) || length <= deadZone || !length)
        return zero;
    const scale = Math.min(1, (length - deadZone) / (1 - deadZone)) / length;
    return { x: x * scale, y: y * scale };
}
/** Poll once per game frame. This matters when the host latches short button
 * presses between frames. Ignore remotes and unrecognised HID layouts. */
export function controller(onPress, deadZone = 0.15) {
    let chosen;
    let down = 0;
    let waitForRelease = false;
    const frame = {
        move: zero,
        look: zero,
        held: (button) => !!(down & (1 << buttons.indexOf(button))),
    };
    function reset() {
        frame.move = frame.look = zero;
        down = 0;
        chosen = undefined;
    }
    return {
        frame,
        /** A held button must not fire again when returning from a system menu. */
        blur() {
            reset();
            waitForRelease = true;
        },
        poll(pads) {
            let active = false;
            for (let i = 0; i < pads.length; i++) {
                const pad = pads[i];
                if (!pad?.connected || pad.mapping !== 'standard' || pad.axes.length < 4)
                    continue;
                const move = stickVector(pad.axes[0], pad.axes[1], deadZone);
                const look = stickVector(pad.axes[2], pad.axes[3], deadZone);
                let mask = 0;
                for (let j = 0; j < buttons.length; j++) {
                    if (pad.buttons[j]?.pressed)
                        mask |= 1 << j;
                }
                if (!mask && move === zero && look === zero)
                    continue;
                if (waitForRelease)
                    return false;
                frame.move = move;
                frame.look = look;
                const presses = mask & ~(chosen === pad.index ? down : 0);
                chosen = pad.index;
                down = mask;
                for (let j = 0; j < buttons.length; j++)
                    if (presses & (1 << j))
                        onPress(buttons[j]);
                active = true;
                break;
            }
            if (!active) {
                reset();
                waitForRelease = false;
            }
            return active;
        },
    };
}
