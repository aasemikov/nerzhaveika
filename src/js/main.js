import { ready } from './utils/dom.js';
import { initStickyHeader } from './modules/stickyHeader.js';
import { initVideoBackground } from './modules/videoBackground.js';
import { initSmoothScroll } from './modules/smoothScroll.js';
import { initScrollProgress } from './modules/scrollProgress.js';
import { initMobileMenu } from './modules/mobileMenu.js';
import { initReveal } from './modules/reveal.js';
import { initParallax } from './modules/parallax.js';

const init = () => {
    initScrollProgress();
    initStickyHeader();
    initVideoBackground();
    initSmoothScroll();
    initMobileMenu();
    initReveal();
    initParallax();
};

ready(init);