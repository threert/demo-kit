export { mountTwinStickControls, type TwinStickControls, type TwinStickOptions, type TouchAction } from './twin-stick.ts';
export { type Stick, type PadButton, type TwinStickFrame } from './controller.ts';
export type InputKind = 'keyboard' | 'touch' | 'gamepad';
export type Platform = 'mac' | 'windows' | 'ios' | 'android' | 'other';
/** One legend entry: keycaps (`keys`) or a touch gesture (`gesture`), then what it does. */
export interface Control {
    keys?: string[] | undefined;
    gesture?: string | undefined;
    label: string;
}
/** What the renderer is doing now. `pending`: tracing is on but the first traced frame is not out yet. */
export interface RenderStatus {
    rayTracing: 'on' | 'off' | 'unavailable' | 'pending';
    /** Optional detail shown in the chip's sheet, such as the reason the renderer fell back to raster. */
    detail?: string | undefined;
}
export interface AppLinks {
    /** Deep link that opens this demo in the app, such as threert://github.com/owner/repo */
    open?: string | undefined;
    /** Download page. Platform anchors (#mac, #windows, #ios, #android) are appended. */
    download?: string | undefined;
    /** Public TestFlight link for the iPhone app. */
    testflight?: string | undefined;
    /** TestFlight on the App Store. */
    testflightApp?: string | undefined;
    /** Name of the app in buttons. */
    name?: string | undefined;
    /** The Android app opens this demo: Android gets Open and Get like a Mac. Otherwise only the note and downloads. */
    opensOnAndroid?: boolean | undefined;
}
export interface Copy {
    browserChip: string;
    browserChipDetail: string;
    browserTitle: string;
    browserBody: string;
    appBody: string;
    chipOn: string;
    chipOff: string;
    chipUnavailable: string;
    chipPending: string;
    nativeOnBody: string;
    nativeOffBody: string;
    nativeUnavailableBody: string;
    nativePendingBody: string;
    macNote: string;
    windowsNote: string;
    iosNote: string;
    androidNote: string;
    otherNote: string;
    missed: string;
    iosMissed: string;
    controlsTitle: string;
    more: string;
}
export interface Action {
    label: string;
    run(): void;
}
export interface DemoKitOptions {
    /** Legend shown in the corner, per input kind. Keep each list short (three to five entries). */
    controls: Partial<Record<InputKind, Control[]>>;
    /** Extra entries for the full list behind "?". */
    more?: Partial<Record<InputKind, Control[]>> | undefined;
    /** Title of the full controls list. */
    title?: string | undefined;
    /** Buttons in the full list, such as "Guided tour". */
    actions?: Action[] | undefined;
    /** Links in the full list (browser only), such as the demo's home page and source. */
    links?: {
        label: string;
        href: string;
    }[] | undefined;
    /** Renderer state. Called a few times a second. Leave out in a plain browser page. */
    status?: (() => RenderStatus | undefined) | undefined;
    /** Running inside a ThreeRT client. Default: the user agent names ThreeRT. */
    native?: boolean | undefined;
    /** Visitor's platform for the app links. Default: detectPlatform(). */
    platform?: Platform | undefined;
    app?: AppLinks | undefined;
    copy?: Partial<Copy> | undefined;
    /** Override the input kind detection (for example from the client's input scheme). */
    input?: (() => InputKind | undefined) | undefined;
    /** Leave the lower corners clear for visible sticks. Keep a help button at the top right. */
    touchHUD?: boolean;
    /** Key that opens the full list. Default "?". */
    helpKey?: string | undefined;
    /** localStorage prefix for the folded legend and the iPhone steps. */
    storage?: string | undefined;
    parent?: HTMLElement | undefined;
    /** Milliseconds of play before the legend dims (it never hides). Default 9000. */
    quietAfter?: number | undefined;
}
export interface DemoKit {
    readonly element: HTMLElement;
    readonly platform: Platform;
    /** Show the ray tracing sheet with the app links. */
    openApp(): void;
    /** Show the full controls list. */
    openControls(): void;
    close(): void;
    setInput(kind: InputKind): void;
    dispose(): void;
}
/** Best guess at the visitor's platform from the user agent. iPadOS reports a Mac with touch. */
export declare function detectPlatform(nav?: Navigator): Platform;
/** True inside a ThreeRT client (its pages report ThreeRT/<version> in the user agent). */
export declare function insideThreeRT(nav?: Navigator): boolean;
export interface FunnelOptions {
    app?: AppLinks | undefined;
    copy?: Partial<Copy> | undefined;
    platform?: Platform | undefined;
    storage?: string | undefined;
}
/**
 * The way to the app for this visitor's platform, as an element to place anywhere
 * (the chip's sheet, a loading screen). On iPhone it is three steps that survive a
 * trip to the App Store: install TestFlight, join the beta, open the demo.
 */
export declare function appFunnel(options?: FunnelOptions): HTMLElement;
export declare function mountDemoKit(options: DemoKitOptions): DemoKit;
