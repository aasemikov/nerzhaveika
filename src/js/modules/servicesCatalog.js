import { $, $$ } from '../utils/dom.js';

function setActive({ item, button, panel, photo }, active) {
    item.toggleAttribute('data-active', active);
    button.setAttribute('aria-expanded', String(active));
    button.setAttribute('aria-disabled', String(active));
    panel.inert = !active;
    photo.toggleAttribute('data-active', active);
    photo.setAttribute('aria-hidden', String(!active));
}

export function initServicesCatalog() {
    const catalog = $('[data-services-catalog]');
    if (!catalog) return;

    const photos = new Map(
        $$('[data-service-photo]', catalog).map((photo) => [photo.dataset.servicePhoto, photo])
    );
    const items = $$('details[data-service]', catalog).map((details) => ({
        details,
        summary: $('summary', details),
        panel: $('.services__panel', details),
        photo: photos.get(details.dataset.service)
    }));

    if (!items.length || items.some(({ summary, panel, photo }) => !summary || !panel || !photo)) return;

    let active = items.find(({ details }) => details.open) ?? items[0];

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
        });
    }
}
