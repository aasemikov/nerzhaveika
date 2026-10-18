import { $ } from '../utils/dom.js';

const SELECTOR_HEADER = '[data-header]';
const SELECTOR_HERO = '.hero';
const CLASS_FLOATING = 'header--floating';

export const initStickyHeader = () => {
    const header = $(SELECTOR_HEADER);
    const hero = $(SELECTOR_HERO);

    if (!header || !hero) return;

    const observer = new IntersectionObserver(
        ([entry]) => {
            header.classList.toggle(CLASS_FLOATING, !entry.isIntersecting);
        },
        {
            threshold: 0,
            rootMargin: '-1px 0px 0px 0px',
        }
    );

    observer.observe(hero);
};