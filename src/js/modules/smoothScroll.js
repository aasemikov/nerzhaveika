import { $$, on } from '../utils/dom.js';

const SELECTOR = 'a[href^="#"]';
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

export const initSmoothScroll = () => {
    const links = $$(SELECTOR);

    links.forEach((link) => {
        on(link, 'click', (event) => {
            const href = link.getAttribute('href');
            if (!href || href === '#' || href.length < 2) return;

            const target = document.querySelector(href);
            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: REDUCED_MOTION.matches ? 'auto' : 'smooth',
                block: 'start',
            });

            history.pushState(null, '', href);
        });
    });
};