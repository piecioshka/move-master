# move-master

[![node version](https://img.shields.io/node/v/move-master.svg)](https://www.npmjs.com/package/move-master)
[![npm version](https://badge.fury.io/js/move-master.svg)](https://badge.fury.io/js/move-master)
[![downloads count](https://img.shields.io/npm/dt/move-master.svg)](https://www.npmjs.com/package/move-master)
[![size](https://packagephobia.com/badge?p=move-master)](https://packagephobia.com/result?p=move-master)
[![license](https://img.shields.io/npm/l/move-master.svg)](https://piecioshka.mit-license.org)

🔨 Move ANY element on page

## Preview 🎉

<https://codepen.io/piecioshka/full/dXAJdq/>

## How it works? 🚀

We have for instance that structure in DOM:

```html
<img id="logo" src="..." alt="Logo" />
```

Create in JavaScript file reference to that element:

```javascript
var logo = document.querySelector('#logo');
```

Next, run that one line, to enable logo moving:

```javascript
const MoveMaster = require('move-master'); // or: import MoveMaster from 'move-master';

const instance = MoveMaster({
    target: /* HTMLElement */ logo,
    hook: /* HTMLElement */ button // optional
});

// Later, to turn moving off:
instance.destroy();
```

With a `<script>` tag the function is available as `window.MoveMaster`. Moving works with a mouse, a pen and a finger (Pointer Events), also when the pointer leaves the element. Requiring the package on the server (SSR) is safe.

## API

`MoveMaster(options)` returns `{ destroy() }`.

Options:

- `target` - HTMLElement which will be moved.
- `hook` - HTMLElement to grab (e.g. a title bar).
  - Default: `target`.
- `parent` - ignored since version 3 (moves are tracked on the whole document), accepted for compatibility.

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026
