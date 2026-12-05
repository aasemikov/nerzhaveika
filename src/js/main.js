import { ready } from './utils/dom.js';
import { initMobileMenu } from './modules/mobileMenu.js';
import { initReveal } from './modules/reveal.js';
import { initScrollEffects } from './modules/scrollEffects.js';
import { initVideoBackground } from './modules/videoBackground.js';

const init = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    initMobileMenu();
    initReveal();
    initScrollEffects(reducedMotion);
    initVideoBackground(reducedMotion);
};

ready(init);
