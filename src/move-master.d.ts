export interface MoveMasterOptions {
    /** Element to move. */
    target: HTMLElement;
    /** Element to grab, e.g. a title bar. Defaults to `target`. */
    hook?: HTMLElement;
    /** Ignored, kept for compatibility with version 2. */
    parent?: HTMLElement;
}

export interface MoveMasterInstance {
    /** Turn moving off. */
    destroy(): void;
}

declare function MoveMaster(options: MoveMasterOptions): MoveMasterInstance;

export = MoveMaster;
