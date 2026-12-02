import { $ } from '../utils/dom.js';

const SELECTOR_HERO = '.hero';

// Коэффициенты смещения слоёв (0 — слой «приклеен» к секции, 1 — скроллится вместе со страницей)
const SPEED_VIDEO = 0.35;
const SPEED_OVERLAY = 0.2;
const SPEED_CONTENT = 0.5;

export const initParallax = () => {
    const hero = $(SELECTOR_HERO);

    if (!hero) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const video = $('.hero__video', hero);
    const overlay = $('.hero__overlay', hero);
    const content = $('.hero__content', hero);

    let ticking = false;

    const update = () => {
        ticking = false;

        const y = window.scrollY;

        // Пока герой не ушёл из вьюпорта
        if (y > hero.offsetHeight) return;

        // Свойство `translate` не конфликтует с transform-анимацией hero-zoom на видео
        if (video) video.style.translate = `0 ${y * SPEED_VIDEO}px`;
        if (overlay) overlay.style.translate = `0 ${y * SPEED_OVERLAY}px`;

        if (content) {
            content.style.translate = `0 ${y * SPEED_CONTENT}px`;
            content.style.opacity = String(Math.max(0, 1 - y / (hero.offsetHeight * 0.7)));
        }
    };

    const onScroll = () => {
        if (ticking) return;

        ticking = true;
        requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    update();
};
