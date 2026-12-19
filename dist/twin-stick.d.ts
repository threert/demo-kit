import { type PadButton, type TwinStickFrame } from './controller.ts';
import type { InputKind } from './index.ts';
export interface TouchAction {
    label: string;
    /** Optional line icon in a 24 × 24 view box. */
    icon?: string;
    run(): void;
    /** Supply this for a toggle. Its active state follows the game, including controller input. */
    pressed?(): boolean;
}
export interface TwinStickOptions {
    /** Respect the client's selected scheme. Plain browsers follow the last input used. */
    scheme?: InputKind;
    /** Radial dead zone for physical sticks. Default 0.15. */
    deadZone?: number;
    onPress?(button: PadButton): void;
    /** Optional buttons immediately above each stick and two groups along the screen edges. */
    touch?: {
        left?: TouchAction;
        right?: TouchAction;
        top?: TouchAction[];
        bottom?: TouchAction[];
        moveLabel?: string;
        lookLabel?: string;
    };
    parent?: HTMLElement;
}
export interface TwinStickControls {
    readonly element: HTMLElement;
    /** For mountDemoKit's input option. Does not poll the pad a second time. */
    input(): InputKind;
    /** Call once per simulation frame. The returned object is reused. */
    sample(): TwinStickFrame;
    dispose(): void;
}
/** Visible twin sticks and labelled actions for a coarse pointer, and the
 * same pair of continuous axes on a standard controller. No scene hit zones. */
export declare function mountTwinStickControls(options?: TwinStickOptions): TwinStickControls;
