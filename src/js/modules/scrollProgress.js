export const initScrollProgress = () => {
    const progress = document.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');

    const bar = document.createElement('div');
    bar.className = 'scroll-progress__bar';
    progress.append(bar);
    document.body.append(progress);

    return (scrollY, scrollRange) => {
        const fraction = scrollRange > 0
            ? Math.min(1, Math.max(0, scrollY / scrollRange))
            : 0;

        bar.style.setProperty('--scroll-progress', fraction);
        progress.classList.toggle('scroll-progress--visible', scrollY > 20);
    };
};
