import { $, $$, on } from '../utils/dom.js';

const SELECTORS = {
    slider: '[data-works-slider]',
    track: '[data-works-track]',
    slide: '[data-works-slide]',
    viewport: '[data-works-viewport]',
    prev: '[data-works-prev]',
    next: '[data-works-next]',
    progress: '[data-works-progress]',
    fill: '[data-works-fill]',
    counter: '[data-works-counter]',
};

const SWIPE_THRESHOLD_RATIO = 0.2;
const SWIPE_TYPES = new Set(['touch', 'pen', 'mouse']);

/**
 * Горизонтальный слайдер секции «Работы».
 * Инкапсулирует состояние (индекс, свайп) и DOM-узлы,
 * подписывается на события и перерисовывает себя сам.
 */
export class WorksSlider {
    #root;

    #dom = {
        slider: null,
        track: null,
        viewport: null,
        slides: [],
        prevBtn: null,
        nextBtn: null,
        progress: null,
        fill: null,
        counter: null,
    };

    #state = {
        index: 0,
        length: 0,
        isDragging: false,
        startX: 0,
        currentX: 0,
    };

    constructor(root = document) {
        this.#root = root;
    }

    init() {
        this.#collectDom();

        if (!this.#dom.track || this.#state.length === 0) return;

        this.#bindEvents();
        this.#render();
    }

    destroy() {
        this.#dragCleanup();
    }

    // --- Инкапсуляция DOM ---

    #collectDom() {
        const dom = this.#dom;
        dom.slider = $(SELECTORS.slider, this.#root);
        dom.track = $(SELECTORS.track, this.#root);
        dom.viewport = $(SELECTORS.viewport, this.#root);
        dom.slides = $$(SELECTORS.slide, this.#root);
        dom.prevBtn = $(SELECTORS.prev, this.#root);
        dom.nextBtn = $(SELECTORS.next, this.#root);
        dom.progress = $(SELECTORS.progress, this.#root);
        dom.fill = $(SELECTORS.fill, this.#root);
        dom.counter = $(SELECTORS.counter, this.#root);

        this.#state.length = dom.slides.length;
    }

    // --- Инкапсуляция событий ---

    #bindEvents() {
        const dom = this.#dom;

        on(dom.prevBtn, 'click', () => this.#goTo(this.#state.index - 1));
        on(dom.nextBtn, 'click', () => this.#goTo(this.#state.index + 1));

        on(dom.viewport, 'pointerdown', (e) => this.#onPointerDown(e));
        on(window, 'pointermove', (e) => this.#onPointerMove(e));
        on(window, 'pointerup', () => this.#onPointerEnd());
        on(window, 'pointercancel', () => this.#onPointerEnd());

        if (dom.slider) {
            on(dom.slider, 'keydown', (e) => this.#onKeydown(e));
        }
    }

    // --- Навигация ---

    #goTo(index) {
        const { length } = this.#state;
        this.#state.index = (index + length) % length;
        this.#render();
    }

    #render() {
        const dom = this.#dom;
        const { index, length } = this.#state;

        dom.track.style.transform = `translate3d(-${index * 100}%, 0, 0)`;

        dom.slides.forEach((slide, i) => {
            const isActive = i === index;
            slide.classList.toggle('is-active', isActive);
            slide.setAttribute('aria-hidden', String(!isActive));
            slide.toggleAttribute('inert', !isActive);
        });

        if (dom.fill) {
            dom.fill.style.width = `${((index + 1) / length) * 100}%`;
        }

        if (dom.progress) {
            dom.progress.setAttribute('aria-valuenow', String(index + 1));
            dom.progress.setAttribute('aria-valuetext', `${index + 1} из ${length}`);
        }

        if (dom.counter) {
            const pad = (n) => String(n).padStart(2, '0');
            dom.counter.textContent = `${pad(index + 1)} / ${pad(length)}`;
        }
    }

    // --- Свайпы и перетаскивание ---

    #onPointerDown(e) {
        if (!SWIPE_TYPES.has(e.pointerType)) return;
        if (this.#state.length < 2) return;

        this.#state.isDragging = true;
        this.#state.startX = e.clientX;
        this.#state.currentX = e.clientX;

        this.#dom.track.classList.add('is-dragging');
    }

    #onPointerMove(e) {
        if (!this.#state.isDragging) return;

        this.#state.currentX = e.clientX;
        const deltaX = this.#state.currentX - this.#state.startX;
        const { index } = this.#state;

        this.#dom.track.style.transform =
            `translate3d(calc(-${index * 100}% + ${deltaX}px), 0, 0)`;
    }

    #onPointerEnd() {
        if (!this.#state.isDragging) return;

        const deltaX = this.#state.currentX - this.#state.startX;
        const { index, length } = this.#state;

        this.#dragCleanup();

        const threshold = this.#dom.viewport
            ? this.#dom.viewport.clientWidth * SWIPE_THRESHOLD_RATIO
            : 0;

        if (Math.abs(deltaX) > threshold) {
            this.#goTo(deltaX < 0 ? index + 1 : index - 1);
        } else {
            this.#render(); // Возврат к текущему слайду
        }
    }

    #dragCleanup() {
        const dom = this.#dom;
        dom.track?.classList.remove('is-dragging');
        dom.track?.style.removeProperty('transform');
        this.#state.isDragging = false;
        this.#state.startX = 0;
        this.#state.currentX = 0;
    }

    // --- Клавиатура ---

    #onKeydown(e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

        e.preventDefault();
        this.#goTo(e.key === 'ArrowRight' ? this.#state.index + 1 : this.#state.index - 1);
    }
}

export const initWorksSlider = () => {
    const slider = new WorksSlider();
    slider.init();
};