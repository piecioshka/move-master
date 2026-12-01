// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const SCRIPT = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    '../src/move-master.js'
);

function pointer(type, $el, x, y, extra = {}) {
    $el.dispatchEvent(
        new PointerEvent(type, {
            bubbles: true,
            clientX: x,
            clientY: y,
            pointerId: 1,
            button: 0,
            ...extra
        })
    );
}

function createBox() {
    const $el = document.createElement('div');
    $el.style.left = '10px';
    $el.style.top = '20px';
    document.body.appendChild($el);
    return $el;
}

describe('move-master', () => {
    const MoveMaster = require(SCRIPT);

    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('is exported for require() and bundlers', () => {
        expect(typeof MoveMaster).toBe('function');
        expect(require('..')).toBe(MoveMaster);
    });

    it('can be required without a browser (SSR)', () => {
        const output = execFileSync(
            process.execPath,
            ['-e', 'console.log(typeof require(process.argv[1]))', SCRIPT],
            { encoding: 'utf8' }
        );
        expect(output.trim()).toBe('function');
    });

    it('throws when target is not an element', () => {
        expect(() => MoveMaster({ target: null })).toThrow(
            'MoveMaster: Expected `target` as instance of HTMLElement.'
        );
    });

    it('moves the element by the pointer delta', () => {
        const $el = createBox();
        MoveMaster({ target: $el });

        pointer('pointerdown', $el, 100, 100);
        pointer('pointermove', $el, 130, 145);

        expect($el.style.position).toBe('absolute');
        expect($el.style.left).toBe('40px');
        expect($el.style.top).toBe('65px');
    });

    it('stops moving after pointerup', () => {
        const $el = createBox();
        MoveMaster({ target: $el });

        pointer('pointerdown', $el, 0, 0);
        pointer('pointermove', $el, 5, 5);
        pointer('pointerup', $el, 5, 5);
        pointer('pointermove', $el, 50, 50);

        expect($el.style.left).toBe('15px');
        expect($el.style.top).toBe('25px');
    });

    it('starts the next drag from the current position', () => {
        const $el = createBox();
        MoveMaster({ target: $el });

        pointer('pointerdown', $el, 0, 0);
        pointer('pointermove', $el, 10, 0);
        pointer('pointerup', $el, 10, 0);
        pointer('pointerdown', $el, 100, 100);
        pointer('pointermove', $el, 110, 100);

        expect($el.style.left).toBe('30px');
    });

    it('moves only by the hook when one is given', () => {
        const $el = createBox();
        const $hook = document.createElement('button');
        $el.appendChild($hook);
        MoveMaster({ target: $el, hook: $hook });

        pointer('pointerdown', $hook, 0, 0);
        pointer('pointermove', $hook, 7, 3);

        expect($el.style.left).toBe('17px');
        expect($el.style.top).toBe('23px');
    });

    it('ignores buttons other than the main one', () => {
        const $el = createBox();
        MoveMaster({ target: $el });

        pointer('pointerdown', $el, 0, 0, { button: 2 });
        pointer('pointermove', $el, 50, 50);

        expect($el.style.left).toBe('10px');
    });

    it('allows touch dragging and restores the cursor', () => {
        const $el = createBox();
        $el.style.cursor = 'pointer';
        MoveMaster({ target: $el });

        expect($el.style.touchAction).toBe('none');
        pointer('pointerdown', $el, 0, 0);
        expect($el.style.cursor).toBe('move');
        pointer('pointerup', $el, 0, 0);
        expect($el.style.cursor).toBe('pointer');
    });

    it('can be turned off with destroy()', () => {
        const $el = createBox();
        const instance = MoveMaster({ target: $el });
        instance.destroy();

        pointer('pointerdown', $el, 0, 0);
        pointer('pointermove', $el, 50, 50);

        expect($el.style.left).toBe('10px');
        expect($el.style.touchAction).toBe('');
    });
});
