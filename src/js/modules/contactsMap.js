import { $ } from '../utils/dom.js';

export const initContactsMap = (desktopLayout) => {
    const map = $('[data-contacts-map]');
    if (!map) return;

    const template = $('[data-map-widget]', map);
    const button = $('[data-map-load]', map);
    const link = $('.contacts__map-link', map);
    const frame = template?.content.querySelector('iframe');
    if (!frame || !button || !link) return;

    let observer;
    let mapNearby = !('IntersectionObserver' in window);

    const loadMap = (manual = false) => {
        if (frame.isConnected) return;

        if (manual) frame.loading = 'eager';
        const moveFocus = document.activeElement === button;
        template.replaceWith(frame);
        button.hidden = true;
        if (moveFocus) link.focus({ preventScroll: true });

        observer?.disconnect();
        desktopLayout.removeEventListener('change', updateMap);
    };

    const updateMap = () => {
        button.hidden = desktopLayout.matches;
        if (desktopLayout.matches && mapNearby) loadMap();
    };

    if (!mapNearby) {
        observer = new IntersectionObserver(([entry]) => {
            mapNearby = entry.isIntersecting;
            updateMap();
        }, { rootMargin: '400px 0px' });
        observer.observe(map);
    }

    button.addEventListener('click', () => loadMap(true), { once: true });
    desktopLayout.addEventListener('change', updateMap);
    updateMap();
};
