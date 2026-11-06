import { $$ } from '../utils/dom.js';

// Появление секций при скролле: добавляет .is-revealed элементам
// с атрибутом data-reveal, когда они входят в область просмотра.
// При reduced motion или отсутствии IntersectionObserver класс
// ставится сразу — контент виден без анимаций.
export function initReveal() {
    const targets = $$('[data-reveal]');
    if (!targets.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || !('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-revealed'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                entry.target.classList.add('is-revealed');
                obs.unobserve(entry.target);
            });
        },
        { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );

    targets.forEach((el) => observer.observe(el));
}
