import { $ } from '../utils/dom.js';

const isSavingData = (connection) =>
    connection?.saveData || connection?.effectiveType === 'slow-2g' || connection?.effectiveType === '2g';

export const initVideoBackground = (reducedMotion) => {
    const video = $('[data-hero-video]');
    const hero = video?.closest('.hero');
    if (!hero || !('IntersectionObserver' in window)) return;

    const connection = navigator.connection;
    let heroInView = false;
    let failed = false;

    const updatePlayback = () => {
        if (reducedMotion.matches || isSavingData(connection)) {
            video.pause();
            video.classList.remove('hero__video--playing');
            if (video.hasAttribute('src')) {
                video.removeAttribute('src');
                video.load();
            }
            return;
        }

        if (document.hidden || !heroInView || failed) {
            video.pause();
            return;
        }

        if (!video.hasAttribute('src')) {
            video.src = video.dataset.src;
        }

        video.play().catch(() => {
            // При запрете автоплея остаётся статичный кадр.
        });
    };

    video.addEventListener('playing', () => {
        video.classList.add('hero__video--playing');
    });
    video.addEventListener('pause', () => {
        video.classList.remove('hero__video--playing');
    });
    video.addEventListener('error', () => {
        failed = true;
        video.classList.remove('hero__video--playing');
    });

    const visibleThreshold = 0.001;
    const observer = new IntersectionObserver(([entry]) => {
        heroInView = entry.intersectionRatio >= visibleThreshold;
        updatePlayback();
    }, { threshold: visibleThreshold });

    observer.observe(hero);
    document.addEventListener('visibilitychange', updatePlayback);
    reducedMotion.addEventListener('change', updatePlayback);
    connection?.addEventListener?.('change', updatePlayback);
};
