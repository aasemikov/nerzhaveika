import { $ } from '../utils/dom.js';

export const initParallax = () => {
    const hero = $('.hero');
    if (!hero) return;

    const media = $('.hero__media', hero);
    const overlay = $('.hero__overlay', hero);
    const content = $('.hero__content', hero);
    let height = 0;
    let previousY = null;
    let hasTransforms = false;

    const resetTransforms = () => {
        if (!hasTransforms) return;

        media?.style.removeProperty('translate');
        overlay?.style.removeProperty('translate');
        content?.style.removeProperty('translate');
        content?.style.removeProperty('opacity');
        previousY = null;
        hasTransforms = false;
    };

    return {
        measure() {
            height = hero.offsetHeight;
            previousY = null;
        },

        update(scrollY) {
            if (height > window.innerHeight) {
                resetTransforms();
                return;
            }

            const y = Math.max(0, scrollY);
            if (y >= height || y === previousY) return;

            if (media) media.style.translate = `0 ${y * 0.35}px`;
            if (overlay) overlay.style.translate = `0 ${y * 0.2}px`;
            if (content) {
                content.style.translate = `0 ${y * 0.5}px`;
                content.style.opacity = Math.max(0, 1 - y / (height * 0.7));
            }

            previousY = y;
            hasTransforms = true;
        },

        reset: resetTransforms
    };
};
