import { $, $$ } from '../utils/dom.js';

function setActive({ item, button, panel }, active) {
    item.toggleAttribute('data-active', active);
    button.setAttribute('aria-expanded', String(active));
    button.setAttribute('aria-disabled', String(active));
    panel.inert = !active;
}

export function initServicesCatalog() {
    const catalog = $('[data-services-catalog]');
    const photoTemplate = catalog && $('[data-services-photos]', catalog);
    if (!photoTemplate) return;

    const photos = new Map(
        $$('[data-service-photo]', photoTemplate.content).map((photo) => [photo.dataset.servicePhoto, photo])
    );
    const items = $$('details[data-service]', catalog).map((details) => ({
        details,
        summary: $('summary', details),
        panel: $('.services__panel', details),
        photo: photos.get(details.dataset.service)
    }));

    if (!items.length || items.some(({ summary, panel, photo }) => !summary || !panel || !photo)) return;

    let active = items.find(({ details }) => details.open) ?? items[0];
    let shownPhoto;
    const photoContainer = photoTemplate.parentElement;
    const photosHidden = window.matchMedia('(max-width: 840px)');
    let photosNearby = !('IntersectionObserver' in window);

    const showActivePhoto = async () => {
        if (!photosNearby || photosHidden.matches) return;

        const { photo } = active;
        if (photo === shownPhoto) return;
        if (!photo.isConnected) photoContainer.append(photo);

        // Keep the previous frame visible while the selected photo loads.
        try {
            await photo.decode();
        } catch {
            return;
        }

        if (photo !== active.photo || photosHidden.matches) return;
        shownPhoto?.removeAttribute('data-active');
        shownPhoto?.setAttribute('aria-hidden', 'true');
        photo.setAttribute('data-active', '');
        photo.removeAttribute('aria-hidden');
        shownPhoto = photo;
    };

    if (!photosNearby) {
        const observer = new IntersectionObserver(([entry]) => {
            photosNearby = entry.isIntersecting;
            showActivePhoto();
        }, { rootMargin: '400px 0px' });

        observer.observe(photoContainer);
    }

    photosHidden.addEventListener('change', showActivePhoto);

    // Replace native disclosures only when the enhanced catalog can take over.
    for (const entry of items) {
        const { details, summary, panel } = entry;
        const item = document.createElement('div');
        const heading = document.createElement('h3');
        const button = document.createElement('button');

        item.className = details.className;
        button.className = summary.className;
        button.type = 'button';
        button.setAttribute('aria-controls', panel.id);
        button.append(...summary.childNodes);
        heading.append(button);
        item.append(heading, panel);

        Object.assign(entry, { item, button });
        setActive(entry, entry === active);
        details.replaceWith(item);

        button.addEventListener('click', () => {
            if (entry === active) return;
            setActive(active, false);
            setActive(entry, true);
            active = entry;
            showActivePhoto();
        });
    }

    showActivePhoto();
}
