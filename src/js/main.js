import { ready } from './utils/dom.js';
import { initMobileMenu } from './modules/mobileMenu.js';
import { initReveal } from './modules/reveal.js';
import { initScrollEffects } from './modules/scrollEffects.js';
import { initVideoBackground } from './modules/videoBackground.js';
import { initWorksCarousel } from './modules/worksCarousel.js';
import { initServicesCatalog } from './modules/servicesCatalog.js';
import { initContactsMap } from './modules/contactsMap.js';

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
    const pointerQuery = '(hover: hover) and (pointer: fine)';
    const desktopPointer = window.matchMedia(pointerQuery);
    const desktopLayout = window.matchMedia(`(width > 960px) and ${pointerQuery}`);

    initMobileMenu();
    initReveal();
    initScrollEffects(reducedMotion, desktopLayout);
    initVideoBackground(reducedMotion, desktopLayout);
    initWorksCarousel(reducedMotion);
    initServicesCatalog();
    initContactsMap(desktopLayout);
    loadWeldingCursor(reducedMotion, desktopPointer);
};

ready(init);
