import { $ } from '../utils/dom.js';

export const initMobileMenu = () => {
    const header = $('[data-header]');
    const toggle = header && $('[data-menu-toggle]', header);
    const menu = toggle && document.getElementById(toggle.getAttribute('aria-controls'));
    if (!menu) return;

    const mobile = window.matchMedia('(max-width: 960px)');
    let isOpen = false;

    const setOpen = (open) => {
        isOpen = open;
        header.classList.toggle('header--menu-open', open);
        document.body.classList.toggle('has-open-menu', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
        menu.inert = !open;
    };

    toggle.addEventListener('click', () => setOpen(!isOpen));

    header.addEventListener('click', (event) => {
        if (!isOpen || !event.target.closest('a')) return;

        if (menu.contains(document.activeElement)) toggle.focus({ preventScroll: true });
        setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
        if (!isOpen || event.key !== 'Escape') return;

        event.preventDefault();
        toggle.focus({ preventScroll: true });
        setOpen(false);
    });

    mobile.addEventListener('change', ({ matches }) => {
        if (matches || !isOpen) return;

        if (menu.contains(document.activeElement) || document.activeElement === toggle) {
            $('.header__logo', header)?.focus({ preventScroll: true });
        }

        setOpen(false);
    });

    setOpen(false);
    header.classList.add('header--menu-ready');
};
