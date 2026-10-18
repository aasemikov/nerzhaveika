import { initCursor } from './modules/cursor.js';
import { initMobileMenu } from './modules/mobileMenu.js';
import { initScrollProgress } from './modules/scrollProgress.js';
import { initSmoothScroll } from './modules/smoothScroll.js';
import { initStickyHeader } from './modules/stickyHeader.js';
import { initVideoBackground } from './modules/videoBackground.js';
import { ready } from './utils/dom.js';

const init = () => {
    initCursor();
    initScrollProgress();
    initStickyHeader();
    initVideoBackground();
    initSmoothScroll();
    initMobileMenu();
};

ready(init);