export function initScrollProgress() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const progress = document.createElement("div");
    progress.className = "scroll-progress";
    progress.innerHTML = `<div class="scroll-progress__bar"></div>`;
    document.body.appendChild(progress);

    const bar = progress.querySelector(".scroll-progress__bar");

    let lastScrollY = 0;
    let ticking = false;

    const update = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

        bar.style.width = `${percent}%`;
        progress.classList.toggle("scroll-progress--visible", scrollTop > 20);

        ticking = false;
    };

    const onScroll = () => {
        if (window.scrollY !== lastScrollY) {
            lastScrollY = window.scrollY;
            if (!ticking) {
                requestAnimationFrame(update);
                ticking = true;
            }
        }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
}