/* Tinka — Web Component, JavaScript simplu, fără dependențe. */
(() => {
  'use strict';
  if (customElements.get('tinka-pet')) return;
  const scriptURL = document.currentScript?.src || document.baseURI;
  const defaultSprite = new URL('tinka-spritesheet.png', scriptURL).href;
  const STATES = Object.freeze({
    idle: { row: 0, times: [280, 110, 110, 140, 140, 320], loop: true },
    'running-right': { row: 1, times: [120,120,120,120,120,120,120,220], loop: true },
    'running-left': { row: 2, times: [120,120,120,120,120,120,120,220], loop: true },
    waving: { row: 3, times: [140,140,140,280], loop: false },
    jumping: { row: 4, times: [140,140,140,140,280], loop: false },
    failed: { row: 5, times: [140,140,140,140,140,140,140,240], loop: false },
    waiting: { row: 6, times: [150,150,150,150,150,260], loop: true },
    running: { row: 7, times: [120,120,120,120,120,220], loop: true },
    review: { row: 8, times: [150,150,150,150,150,280], loop: true }
  });

  class TinkaPet extends HTMLElement {
    static get observedAttributes() { return ['src','size','label']; }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `
        <style>
          :host {
            position: fixed; right: 24px; bottom: 24px;
            display: block; width: var(--tinka-size, 112px);
            height: calc(var(--tinka-size, 112px) * 208 / 192);
            z-index: var(--tinka-z-index, 1000);
            user-select: none; -webkit-user-select: none;
          }
          :host([hidden]) { display: none !important; }
          :host([inline]) { position: relative; inset: auto; }
          *, *::before, *::after { box-sizing: border-box; }
          button { font: inherit; }
          .pet {
            display: block; width: 100%; height: 100%; padding: 0; margin: 0;
            border: 0; border-radius: 14px; background: transparent;
            cursor: grab; touch-action: none; -webkit-tap-highlight-color: transparent;
          }
          :host([dragging]) .pet { cursor: grabbing; }
          .pet:focus-visible { outline: 3px solid #b57915; outline-offset: 3px; }
          .sprite {
            display: block; width: 100%; height: 100%; pointer-events: none;
            background-repeat: no-repeat; background-size: 800% 1100%;
            background-position: 0 0;
          }
          .close {
            display: none; position: absolute; right: -3px; top: 0;
            width: 24px; height: 24px; padding: 0; border: 1px solid #d5d5d5;
            border-radius: 50%; background: #fff; color: #303030;
            font: 18px/20px system-ui, sans-serif; cursor: pointer;
          }
          :host([closable]) .close { display: block; }
          .error {
            display: none; color: #573700; background: #fff4db; border-radius: 8px;
            padding: 8px; font: 12px/1.4 system-ui, sans-serif;
          }
          :host([data-error]) .error { display: block; }
          :host([data-error]) .pet { display: none; }
        </style>
        <button class="pet" type="button"><span class="sprite"></span></button>
        <button class="close" type="button" aria-label="Ascunde Tinka">×</button>
        <span class="error" role="status">Imaginea Tinka nu poate fi încărcată.</span>`;
      this._button = this.shadowRoot.querySelector('.pet');
      this._sprite = this.shadowRoot.querySelector('.sprite');
      this._state = 'idle';
      this._frame = 0;
      this._loop = true;
      this._timer = null;
      this._raf = null;
      this._drag = null;
      this._pointer = null;
      this._gazing = false;
      this._imageVersion = 0;
      this._visibilityChange = () => this._restart();
      this._motionChange = () => this._restart();
      this._pointerMove = event => this._trackPointer(event);
      this._pointerOut = event => {
        if (!event.relatedTarget && !this._drag) this._clearGaze();
      };
      this._resize = () => {
        if (this.style.left && !this.hasAttribute('inline')) {
          const rect = this.getBoundingClientRect();
          this._place(rect.left, rect.top);
        }
      };
      this._button.addEventListener('pointerdown', event => this._dragStart(event));
      this._button.addEventListener('pointermove', event => this._dragMove(event));
      this._button.addEventListener('pointerup', event => this._dragEnd(event));
      this._button.addEventListener('pointercancel', event => this._dragEnd(event));
      this._button.addEventListener('lostpointercapture', event => this._dragEnd(event));
      this._button.addEventListener('click', event => {
        if (this._suppressClick) { this._suppressClick = false; return; }
        this.setState('waving');
        this._emit('tinka-click', { originalEvent: event });
      });
      this.shadowRoot.querySelector('.close').addEventListener('click', () => this.hide());
    }

    connectedCallback() {
      this._controller?.abort();
      this._controller = new AbortController();
      const options = { signal: this._controller.signal };
      this._motion = matchMedia('(prefers-reduced-motion: reduce)');
      this._motion.addEventListener('change', this._motionChange, options);
      document.addEventListener('visibilitychange', this._visibilityChange, options);
      document.addEventListener('pointermove', this._pointerMove, { ...options, passive: true });
      document.addEventListener('pointerout', this._pointerOut, options);
      window.addEventListener('resize', this._resize, options);
      this._syncAttributes();
      this._loadSprite();
      const initial = this.getAttribute('state');
      if (initial && STATES[initial]) this.setState(initial);
      else this._restart();
    }

    disconnectedCallback() {
      this._controller?.abort();
      clearTimeout(this._timer);
      cancelAnimationFrame(this._raf);
      this._raf = null;
      this._drag = null;
      this.removeAttribute('dragging');
      this._imageVersion++;
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue || !this.isConnected) return;
      if (name === 'src') this._loadSprite();
      else this._syncAttributes();
    }

    _syncAttributes() {
      const size = Number(this.getAttribute('size'));
      if (this.hasAttribute('size') && Number.isFinite(size) && size > 0) {
        this.style.setProperty('--tinka-size', `${Math.max(48, Math.min(384, size))}px`);
      } else this.style.removeProperty('--tinka-size');
      this._button.setAttribute('aria-label', this.getAttribute('label') || 'Tinka — apasă pentru salut, trage pentru mutare');
    }

    _loadSprite() {
      const version = ++this._imageVersion;
      const image = new Image();
      const source = this.getAttribute('src') || defaultSprite;
      image.onload = () => {
        if (!this.isConnected || version !== this._imageVersion) return;
        if (image.naturalWidth !== 1536 || image.naturalHeight !== 2288) {
          this.setAttribute('data-error','');
          this._emit('tinka-error', { message: 'Sprite-ul trebuie să aibă 1536 × 2288 pixeli.' });
          return;
        }
        this._sprite.style.backgroundImage = `url(${JSON.stringify(image.src)})`;
        this.removeAttribute('data-error');
        this._emit('tinka-ready', { src: image.src });
      };
      image.onerror = () => {
        if (!this.isConnected || version !== this._imageVersion) return;
        this.setAttribute('data-error','');
        this._emit('tinka-error', { message: 'Nu am putut încărca sprite-ul.', src: source });
      };
      image.src = source;
    }

    get state() { return this._state; }
    get states() { return Object.keys(STATES); }

    setState(name, options = {}) {
      if (!STATES[name]) throw new RangeError(`Stare Tinka necunoscută: ${name}`);
      this._state = name;
      this._loop = options.loop ?? STATES[name].loop;
      this._frame = 0;
      this._gazing = false;
      this._restart();
      this._emit('tinka-statechange', { state: name });
      return this;
    }

    show() { this.hidden = false; this._restart(); return this; }
    hide() {
      this.hidden = true;
      clearTimeout(this._timer);
      this._emit('tinka-hide', {});
      return this;
    }
    destroy() { this.remove(); }

    _emit(type, detail) {
      this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
    }

    _draw(row, column) {
      this._sprite.style.backgroundPosition = `${column / 7 * 100}% ${row / 10 * 100}%`;
    }

    _restart() {
      clearTimeout(this._timer);
      if (!this.isConnected || this.hidden || document.hidden) return;
      this._draw(STATES[this._state].row, this._frame);
      if (this._motion?.matches) {
        this._draw(STATES[this._state].row, 0);
        if (!this._loop) {
          this._timer = setTimeout(() => this.setState('idle'), STATES[this._state].times.reduce((a,b) => a+b, 0));
        }
        return;
      }
      this._schedule();
    }

    _schedule() {
      if (this._gazing || !this.isConnected || this.hidden || document.hidden) return;
      const spec = STATES[this._state];
      this._timer = setTimeout(() => {
        this._frame++;
        if (this._frame >= spec.times.length) {
          if (!this._loop) { this.setState('idle'); return; }
          this._frame = 0;
        }
        this._draw(spec.row, this._frame);
        this._schedule();
      }, spec.times[this._frame]);
    }

    _trackPointer(event) {
      if (event.pointerType === 'touch' || this._drag || this._state !== 'idle' ||
          this.hasAttribute('no-follow') || this.hidden || this._motion?.matches) return;
      this._pointer = { x: event.clientX, y: event.clientY };
      if (this._raf !== null) return;
      this._raf = requestAnimationFrame(() => {
        this._raf = null;
        if (!this._pointer || this._state !== 'idle' || this._drag || !this.isConnected) return;
        const rect = this.getBoundingClientRect();
        const dx = this._pointer.x - (rect.left + rect.width / 2);
        const dy = this._pointer.y - (rect.top + rect.height * 0.36);
        if (Math.hypot(dx,dy) < rect.width * 0.3) { this._clearGaze(); return; }
        const angle = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
        const index = Math.round(angle / 22.5) % 16;
        this._gazing = true;
        clearTimeout(this._timer);
        this._draw(9 + Math.floor(index / 8), index % 8);
      });
    }

    _clearGaze() {
      this._pointer = null;
      if (!this._gazing) return;
      this._gazing = false;
      this._frame = 0;
      this._restart();
    }

    _place(x, y) {
      const rect = this.getBoundingClientRect();
      const maxX = Math.max(0, window.innerWidth - rect.width);
      const maxY = Math.max(0, window.innerHeight - rect.height);
      this.style.left = `${Math.max(0, Math.min(maxX, x))}px`;
      this.style.top = `${Math.max(0, Math.min(maxY, y))}px`;
      this.style.right = 'auto';
      this.style.bottom = 'auto';
    }

    _dragStart(event) {
      if (event.button !== 0 || this.hasAttribute('no-drag') || this.hasAttribute('inline')) return;
      this._suppressClick = false;
      const rect = this.getBoundingClientRect();
      this._drag = { id: event.pointerId, x: event.clientX, y: event.clientY,
        left: rect.left, top: rect.top, moved: false, previous: this._state, loop: this._loop };
      this._button.setPointerCapture(event.pointerId);
    }

    _dragMove(event) {
      const drag = this._drag;
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx,dy) < 5) return;
      drag.moved = true;
      this.setAttribute('dragging','');
      const direction = event.clientX >= (drag.lastX ?? drag.x) ? 'running-right' : 'running-left';
      drag.lastX = event.clientX;
      if (this._state !== direction) this.setState(direction);
      this._place(drag.left + dx, drag.top + dy);
    }

    _dragEnd(event) {
      const drag = this._drag;
      if (!drag || drag.id !== event.pointerId) return;
      this._drag = null;
      this.removeAttribute('dragging');
      if (this._button.hasPointerCapture(event.pointerId)) this._button.releasePointerCapture(event.pointerId);
      if (drag.moved) {
        this._suppressClick = true;
        this.setState(drag.previous, { loop: drag.loop });
        const rect = this.getBoundingClientRect();
        this._emit('tinka-move', { x: rect.left, y: rect.top });
      }
    }
  }

  customElements.define('tinka-pet', TinkaPet);
})();
