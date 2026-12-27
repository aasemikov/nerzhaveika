import { $ } from '../utils/dom.js';

const isSavingData = (connection) =>
    connection?.saveData || connection?.effectiveType === 'slow-2g' || connection?.effectiveType === '2g';

export const initVideoBackground = (reducedMotion, desktopPointer) => {
    const video = $('[data-hero-video]');
    const hero = video?.closest('.hero');
    if (!hero || !('IntersectionObserver' in window)) return;

    const connection = navigator.connection;
    const narrowScreen = window.matchMedia('(max-width: 960px)');
    let pageLoaded = document.readyState === 'complete';
    let heroInView = false;

    const allowVideo = () =>
        !narrowScreen.matches && desktopPointer.matches && !reducedMotion.matches && !isSavingData(connection);

    const updatePlayback = () => {
        if (!allowVideo()) {
            video.pause();
            video.classList.remove('hero__video--playing');
            if (video.hasAttribute('src')) {
                video.removeAttribute('src');
                video.load();
            }
            return;
        }

        if (!pageLoaded || document.hidden || !heroInView || video.error) {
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
        if (allowVideo() && !video.paused) video.classList.add('hero__video--playing');
    });
    video.addEventListener('pause', () => {
        video.classList.remove('hero__video--playing');
    });
    video.addEventListener('error', () => {
        video.classList.remove('hero__video--playing');
    });

    const visibleThreshold = 0.001;
    const observer = new IntersectionObserver(([entry]) => {
        heroInView = entry.intersectionRatio >= visibleThreshold;
        updatePlayback();
    }, { threshold: visibleThreshold });

    observer.observe(hero);
    if (!pageLoaded) {
        window.addEventListener('load', () => {
            pageLoaded = true;
            updatePlayback();
        }, { once: true });
    }

    document.addEventListener('visibilitychange', updatePlayback);
    reducedMotion.addEventListener('change', updatePlayback);
    desktopPointer.addEventListener('change', updatePlayback);
    narrowScreen.addEventListener('change', updatePlayback);
    connection?.addEventListener?.('change', updatePlayback);
};
