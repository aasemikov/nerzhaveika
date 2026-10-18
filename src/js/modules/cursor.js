export function initCursor() {
    if (
        window.matchMedia("(max-width: 960px)").matches ||
        window.matchMedia("(hover: none)").matches
    ) {
        return;
    }

    const cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = `
    <div class="cursor__ring"></div>
    <div class="cursor__dot"></div>
    <span class="cursor__label"></span>
  `;
    document.body.appendChild(cursor);

    const ring = cursor.querySelector(".cursor__ring");
    const label = cursor.querySelector(".cursor__label");

    const state = {
        mouseX: 0,
        mouseY: 0,
        ringX: 0,
        ringY: 0,
    };

    const HOVER_SELECTOR = "a, button, [data-cursor-hover]";
    const MEDIA_SELECTOR = "video, [data-cursor-media]";

    const onMouseMove = (e) => {
        state.mouseX = e.clientX;
        state.mouseY = e.clientY;
        cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;

        const target = e.target;
        const isHover = target.closest(HOVER_SELECTOR);
        const isMedia = target.closest(MEDIA_SELECTOR);

        cursor.classList.toggle("cursor--hover", Boolean(isHover));
        cursor.classList.toggle("cursor--media", Boolean(isMedia));

        if (isHover) {
            const text =
                isHover.dataset.cursorLabel ??
                isHover.textContent?.trim().slice(0, 16) ??
                "";
            label.textContent = text;
        }
    };

    const onMouseDown = () => cursor.classList.add("cursor--click");
    const onMouseUp = () => cursor.classList.remove("cursor--click");
    const onMouseLeave = () => cursor.classList.add("cursor--hidden");
    const onMouseEnter = () => cursor.classList.remove("cursor--hidden");

    const render = () => {
        const ease = 0.15;
        state.ringX += (state.mouseX - state.ringX) * ease;
        state.ringY += (state.mouseY - state.ringY) * ease;
        ring.style.transform = `translate(${state.ringX - 18}px, ${state.ringY - 18}px)`;
        requestAnimationFrame(render);
    };

    document.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    requestAnimationFrame(render);
}