import { ready } from './utils/dom.js';
import { initMobileMenu } from './modules/mobileMenu.js';
import { initReveal } from './modules/reveal.js';
import { initScrollEffects } from './modules/scrollEffects.js';
import { initVideoBackground } from './modules/videoBackground.js';
import { initWorksCarousel } from './modules/worksCarousel.js';
import { initServicesCatalog } from './modules/servicesCatalog.js';

const loadWeldingCursor = (reducedMotion, desktopPointer) => {
    const loadWhenSupported = () => {
        if (reducedMotion.matches || !desktopPointer.matches) return;

        reducedMotion.removeEventListener('change', loadWhenSupported);
        desktopPointer.removeEventListener('change', loadWhenSupported);

        import('./modules/weldingCursor.js')
            .then(({ initWeldingCursor }) => initWeldingCursor(reducedMotion, desktopPointer))
            .catch(() => {
                // Если эффект недоступен, сохраняется обычный указатель.
            });
    };

    reducedMotion.addEventListener('change', loadWhenSupported);
    desktopPointer.addEventListener('change', loadWhenSupported);
    loadWhenSupported();
};

const init = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    initMobileMenu();
    initReveal();
    initScrollEffects(reducedMotion);
    initVideoBackground(reducedMotion, desktopPointer);
    initWorksCarousel(reducedMotion);
    initServicesCatalog();
    loadWeldingCursor(reducedMotion, desktopPointer);
};

ready(init);
