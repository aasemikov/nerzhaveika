import { initParallax } from './parallax.js';
import { initScrollProgress } from './scrollProgress.js';
import { initStickyHeader } from './stickyHeader.js';

export const initScrollEffects = (reducedMotion, desktopLayout) => {
    const updateHeader = initStickyHeader();
    const updateProgress = initScrollProgress();
    const parallax = initParallax();
    const root = document.documentElement;
    let frame = null;
    let needsMeasurement = true;
    let scrollRange = 0;

    const update = () => {
        frame = null;
        const scrollY = window.scrollY;
        const animateParallax = desktopLayout.matches && !reducedMotion.matches;

        if (needsMeasurement) {
            scrollRange = root.scrollHeight - root.clientHeight;
            if (animateParallax) parallax?.measure();
            needsMeasurement = false;
        }

        updateHeader?.(scrollY);
        if (!reducedMotion.matches) updateProgress(scrollY, scrollRange);

        if (animateParallax) {
            parallax?.update(scrollY);
        } else {
            parallax?.reset();
        }
    };

    const schedule = () => {
        if (frame === null) {
            frame = requestAnimationFrame(update);
        }
    };

    const invalidateMeasurements = () => {
        needsMeasurement = true;
        schedule();
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', invalidateMeasurements, { passive: true });
    reducedMotion.addEventListener('change', invalidateMeasurements);
    desktopLayout.addEventListener('change', invalidateMeasurements);

    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(invalidateMeasurements);
        observer.observe(document.body);
    }

    update();
};
