import { ready } from './utils/dom.js';
import { initMobileMenu } from './modules/mobileMenu.js';
import { initReveal } from './modules/reveal.js';
import { initScrollEffects } from './modules/scrollEffects.js';
import { initVideoBackground } from './modules/videoBackground.js';
import { initWorksCarousel } from './modules/worksCarousel.js';
import { initServicesCatalog } from './modules/servicesCatalog.js';

const init = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    initMobileMenu();
    initReveal();
    initScrollEffects(reducedMotion);
    initVideoBackground(reducedMotion);
    initWorksCarousel(reducedMotion);
    initServicesCatalog();
};

ready(init);
