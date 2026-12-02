import { $ } from '../utils/dom.js';

const SELECTOR_HEADER = '[data-header]';
const CLASS_FLOATING = 'header--floating';

// Небольшой отступ прокрутки, после которого шапка получает фон
const SCROLL_OFFSET = 40;

export const initStickyHeader = () => {
    const header = $(SELECTOR_HEADER);

    if (!header) return;

    let ticking = false;

    const update = () => {
        ticking = false;
        header.classList.toggle(CLASS_FLOATING, window.scrollY > SCROLL_OFFSET);
    };

    const onScroll = () => {
        if (ticking) return;

        ticking = true;
        requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // Начальное состояние (например, при перезагрузке со скроллом)
    update();
};
