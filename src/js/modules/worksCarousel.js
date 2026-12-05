import { $ } from '../utils/dom.js';

const scrollTolerance = 1;

export function initWorksCarousel(reducedMotion) {
    const carousel = $('[data-works-carousel]');
    if (!carousel) return;

    const gallery = $('[data-works-gallery]', carousel);
    const controls = $('[data-works-controls]', carousel);
    const previous = $('[data-works-prev]', controls);
    const next = $('[data-works-next]', controls);
    let target;

    const getScrollLimit = () => gallery.scrollWidth - gallery.clientWidth;

    const updateControls = () => {
        const limit = getScrollLimit();
        if (target !== undefined && Math.abs(gallery.scrollLeft - target) <= scrollTolerance) {
            target = undefined;
        }

        const position = target ?? gallery.scrollLeft;
        controls.hidden = limit <= scrollTolerance;
        previous.setAttribute('aria-disabled', position <= scrollTolerance);
        next.setAttribute('aria-disabled', limit - position <= scrollTolerance);
    };

    const scrollTo = (position) => {
        target = position;
        gallery.scrollTo({ left: position, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
        updateControls();
    };

    const move = (direction) => {
        const button = direction === 1 ? next : previous;
        if (button.getAttribute('aria-disabled') === 'true') return;

        const position = target ?? gallery.scrollLeft;
        const limit = getScrollLimit();
        const edge = gallery.getBoundingClientRect().left;
        const stops = Array.from(gallery.children, (card) =>
            Math.min(limit, card.getBoundingClientRect().left - edge + gallery.scrollLeft)
        );
        const stop = direction === 1
            ? stops.find((offset) => offset > position + scrollTolerance)
            : stops.findLast((offset) => offset < position - scrollTolerance);

        scrollTo(stop ?? (direction === 1 ? limit : 0));
    };

    const clearTarget = () => {
        target = undefined;
        updateControls();
    };

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    gallery.addEventListener('scroll', updateControls, { passive: true });
    gallery.addEventListener('pointerdown', clearTarget, { passive: true });
    gallery.addEventListener('wheel', clearTarget, { passive: true });
    gallery.addEventListener('keydown', (event) => {
        if (event.target !== gallery || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

        switch (event.key) {
            case 'ArrowLeft':
                move(-1);
                break;
            case 'ArrowRight':
                move(1);
                break;
            case 'Home':
                scrollTo(0);
                break;
            case 'End':
                scrollTo(getScrollLimit());
                break;
            default:
                return;
        }

        event.preventDefault();
    });

    new ResizeObserver(clearTarget).observe(gallery);
    updateControls();
}
