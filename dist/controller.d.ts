/** Web Gamepad standard layout. The names match ThreeRT's declarative bindings. */
declare const buttons: readonly ["a", "b", "x", "y", "l1", "r1", "l2", "r2", "select", "start", "l3", "r3", "up", "down", "left", "right"];
export type PadButton = (typeof buttons)[number];
export interface Stick {
    x: number;
    y: number;
}
export interface TwinStickFrame {
    /** Unit disc. Positive x is right, positive y is down. */
    move: Stick;
    look: Stick;
    held(button: PadButton): boolean;
}
/** A circular dead zone with a continuous response up to full throw. */
export declare function stickVector(x?: number, y?: number, deadZone?: number): Stick;
/** Poll once per game frame. This matters when the host latches short button
 * presses between frames. Ignore remotes and unrecognised HID layouts. */
export declare function controller(onPress: (button: PadButton) => void, deadZone?: number): {
    frame: TwinStickFrame;
    /** A held button must not fire again when returning from a system menu. */
    blur(): void;
    poll(pads: ArrayLike<Gamepad | null>): boolean;
};
export {};
