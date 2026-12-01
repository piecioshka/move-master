// # MoveMaster
//
// Author: Piotr Kowalski
// Contact: piecioshka@gmail.com
// License: The MIT License
// Date: 2015-02-14
//
// ### Example
// ```js
// const instance = MoveMaster({
//     target: document.querySelector('#logo'),
//     hook: document.querySelector('#button')
// });
// instance.destroy(); // turn moving off
// ```

(function (root, factory) {
    'use strict';

    var MoveMaster = factory();

    if (typeof module === 'object' && module.exports) {
        // CommonJS and bundlers (webpack, Vite, ...).
        module.exports = MoveMaster;
    } else if (typeof root.define === 'function' && root.define.amd) {
        root.define('MoveMaster', [], function () {
            return MoveMaster;
        });
    } else {
        // `<script>` tag.
        root.MoveMaster = MoveMaster;
    }
}(typeof window === 'undefined' ? {} : window, function () {
    'use strict';

    var MAIN_BUTTON = 0;

    function isElement(value) {
        return Boolean(value) && value.nodeType === 1;
    }

    // Read the current `left` / `top` of the element in pixels.
    function readPosition($element) {
        var view = $element.ownerDocument.defaultView;
        var style = view.getComputedStyle($element, null);
        return {
            left: parseInt(style.getPropertyValue('left'), 10) || 0,
            top: parseInt(style.getPropertyValue('top'), 10) || 0
        };
    }

    /**
     * Make any element movable with a mouse, pen or finger.
     *
     * @param {Object} options
     * @param {HTMLElement} options.target Element to move.
     * @param {HTMLElement} [options.hook=options.target] Element to grab
     *      (e.g. a title bar). Defaults to the target itself.
     * @param {HTMLElement} [options.parent] Ignored, kept for compatibility
     *      with version 2.
     * @returns {{ destroy: Function }} Call `destroy()` to turn moving off.
     * @throws When `target` is not an HTML element.
     */
    function MoveMaster(options) {
        var settings = options || {};

        if (!isElement(settings.target)) {
            throw new Error('MoveMaster: Expected `target` as instance of HTMLElement.');
        }

        var $element = settings.target;
        var $hook = isElement(settings.hook) ? settings.hook : $element;
        var $document = $element.ownerDocument;
        var view = $document.defaultView;
        var fixed = view.getComputedStyle($element, null)
            .getPropertyValue('position') === 'fixed';

        $element.style.position = fixed ? 'fixed' : 'absolute';
        $element.draggable = false;
        // Let touch moves drag the element instead of scrolling the page.
        $hook.style.touchAction = 'none';

        function start(evt) {
            if (evt.button !== MAIN_BUTTON || !$hook.contains(evt.target)) {
                return;
            }

            var origin = readPosition($element);
            var startX = evt.clientX;
            var startY = evt.clientY;
            var cursor = $hook.style.cursor;

            function move(moveEvt) {
                if (moveEvt.pointerId !== evt.pointerId) {
                    return;
                }
                $element.style.left = (origin.left + moveEvt.clientX - startX) + 'px';
                $element.style.top = (origin.top + moveEvt.clientY - startY) + 'px';
            }

            function stop(stopEvt) {
                if (stopEvt.pointerId !== evt.pointerId) {
                    return;
                }
                $document.removeEventListener('pointermove', move);
                $document.removeEventListener('pointerup', stop);
                $document.removeEventListener('pointercancel', stop);
                $hook.style.cursor = cursor;
            }

            // Keep receiving moves even when the pointer leaves the element.
            if (typeof $hook.setPointerCapture === 'function') {
                try {
                    $hook.setPointerCapture(evt.pointerId);
                } catch (error) {
                    // Pointer already released; listeners below still work.
                }
            }

            $document.addEventListener('pointermove', move);
            $document.addEventListener('pointerup', stop);
            $document.addEventListener('pointercancel', stop);
            $hook.style.cursor = 'move';
            evt.preventDefault();
        }

        $hook.addEventListener('pointerdown', start);

        return {
            destroy: function () {
                $hook.removeEventListener('pointerdown', start);
                $hook.style.touchAction = '';
            }
        };
    }

    return MoveMaster;
}));
