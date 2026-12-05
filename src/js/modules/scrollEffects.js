import { initParallax } from './parallax.js';
import { initScrollProgress } from './scrollProgress.js';
import { initStickyHeader } from './stickyHeader.js';

export const initScrollEffects = (reducedMotion) => {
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

        if (needsMeasurement) {
            scrollRange = root.scrollHeight - root.clientHeight;
            parallax?.measure();
            needsMeasurement = false;
        }

        updateHeader?.(scrollY);
        if (reducedMotion.matches) {
            parallax?.reset();
        } else {
            updateProgress(scrollY, scrollRange);
            parallax?.update(scrollY);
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
    reducedMotion.addEventListener('change', schedule);

    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(invalidateMeasurements);
        observer.observe(document.body);
    }

    update();
};
