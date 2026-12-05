import { $ } from '../utils/dom.js';

const SCROLL_OFFSET = 40;

export const initStickyHeader = () => {
    const header = $('[data-header]');
    if (!header) return;

    return (scrollY) => {
        header.classList.toggle('header--floating', scrollY > SCROLL_OFFSET);
    };
};
