import { $, $$, on } from '../utils/dom.js';

const SELECTOR_HEADER = '[data-header]';
const SELECTOR_BURGER = '[data-menu-toggle]';
const SELECTOR_LINKS = '[data-header] a';

export const initMobileMenu = () => {
    const header = $(SELECTOR_HEADER);
    const burger = $(SELECTOR_BURGER);

    if (!header || !burger) return;

    const toggle = (open = !header.classList.contains('header--menu-open')) => {
        header.classList.toggle('header--menu-open', open);
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
        document.body.style.overflow = open ? 'hidden' : '';
    };

    on(burger, 'click', () => toggle());

    $$(SELECTOR_LINKS, header).forEach((link) => {
        on(link, 'click', () => toggle(false));
    });
};