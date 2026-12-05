const heatLifetime = 1500;
const flashLifetime = 110;
const sparkInterval = 34;
const maxSparks = 160;
const maxSeams = 16;
const maxSeamPoints = 1200;
const minPointSpacing = 1.5;
const sparkGravity = 420;

const textInputTypes = new Set(['text', 'search', 'url', 'tel', 'email', 'password', 'number']);

const randomBetween = (min, max) => min + Math.random() * (max - min);

const pagePoint = (clientX, clientY) => ({
    x: clientX + window.scrollX,
    y: clientY + window.scrollY,
});

const isEditingTarget = (target) => {
    const element = target instanceof Element ? target : target?.parentElement;
    const field = element?.closest('input, textarea');

    return element?.isContentEditable || field?.localName === 'textarea' || textInputTypes.has(field?.type);
};

const createSeamPath = (points) => {
    const path = new Path2D();
    const first = points[0];
    const last = points.at(-1);
    path.moveTo(first.x, first.y);

    // Consecutive curves meet at the midpoint and share a tangent there.
    for (let index = 1; index < points.length - 1; index += 1) {
        const point = points[index];
        const next = points[index + 1];
        path.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
    }

    path.lineTo(last.x, last.y);
    return path;
};

const createSpark = ({ x, y }, startedAt) => {
    const angle = randomBetween(-Math.PI, Math.PI);
    const speed = randomBetween(75, 365);

    return {
        x,
        y,
        startedAt,
        lifetime: randomBetween(160, 510),
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed - 48,
        tail: randomBetween(0.012, 0.036),
        width: randomBetween(0.7, 1.7),
        color: Math.random() > 0.6 ? '#ffca76' : '#ff872d',
    };
};

const drawSpark = (context, spark, now) => {
    const age = now - spark.startedAt;
    const time = age / 1000;
    const tailTime = Math.max(0, time - spark.tail);

    context.globalAlpha = (1 - age / spark.lifetime) ** 1.5;
    context.strokeStyle = spark.color;
    context.lineWidth = spark.width;
    context.beginPath();
    context.moveTo(
        spark.x + spark.velocityX * tailTime,
        spark.y + spark.velocityY * tailTime + sparkGravity * tailTime ** 2 / 2,
    );
    context.lineTo(
        spark.x + spark.velocityX * time,
        spark.y + spark.velocityY * time + sparkGravity * time ** 2 / 2,
    );
    context.stroke();
};

const drawFlash = (context, { x, y }, strength) => {
    const radius = 23;
    const glow = context.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, '#fff');
    glow.addColorStop(0.12, '#def6ff');
    glow.addColorStop(0.32, 'rgba(125, 202, 255, 0.53)');
    glow.addColorStop(1, 'rgba(125, 202, 255, 0)');

    context.globalAlpha = strength;
    context.fillStyle = glow;
    context.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
};

const drawSeam = (context, seam, now) => {
    const heat = 1 - (now - (seam.finishedAt ?? now)) / heatLifetime;
    const first = seam.points[0];
    const hotColor = `rgb(${Math.round(125 + 130 * heat)}, ${Math.round(44 + 150 * heat)}, ${Math.round(23 + 115 * heat)})`;

    if (seam.points.length === 1) {
        context.beginPath();
        context.globalAlpha = heat;
        context.fillStyle = hotColor;
        context.arc(first.x, first.y, 1 + heat, 0, Math.PI * 2);
        context.fill();
    } else {
        seam.path ??= createSeamPath(seam.points);
        context.globalAlpha = heat ** 2 * 0.22;
        context.strokeStyle = hotColor;
        context.lineWidth = 7;
        context.stroke(seam.path);

        context.globalAlpha = heat * 0.85;
        context.strokeStyle = '#48201c';
        context.lineWidth = 3.6;
        context.stroke(seam.path);

        context.globalAlpha = heat * 0.95;
        context.strokeStyle = hotColor;
        context.lineWidth = 2;
        context.stroke(seam.path);
    }

    const flashAge = now - seam.startedAt;
    if (seam.flash && flashAge < flashLifetime) {
        drawFlash(context, first, (1 - flashAge / flashLifetime) ** 2);
    }
};

export const initWeldingCursor = (reducedMotion) => {
    const desktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const root = document.documentElement;
    let pointerType = 'mouse';
    let activePointer;
    let frameId;
    let sparks = [];
    let seams = [];
    let canvas;
    let context;
    let nextSparkAt = 0;

    const isEnabled = () => desktopPointer.matches && !reducedMotion.matches;

    const updatePointerStyle = () => {
        root.classList.toggle('welding-pointer', isEnabled() && pointerType === 'mouse');
    };

    const trackPointerType = (event) => {
        if (pointerType === event.pointerType) return;
        pointerType = event.pointerType;
        updatePointerStyle();
    };

    const emitSparks = (point, now, count) => {
        for (let index = 0; index < count; index += 1) {
            sparks.push(createSpark(point, now));
        }
        if (sparks.length > maxSparks) sparks.splice(0, sparks.length - maxSparks);
    };

    const startSeam = (point, now, flash = false) => {
        const seam = { points: [point], startedAt: now, flash };
        seams.push(seam);
        if (seams.length > maxSeams) seams.shift();
        return seam;
    };

    const appendSeamPoint = (seam, point, force = false) => {
        const last = seam.points.at(-1);
        if (Math.hypot(point.x - last.x, point.y - last.y) < (force ? 0.01 : minPointSpacing)) return;

        seam.points.push(point);
        if (seam.points.length > maxSeamPoints) seam.points.shift();
        seam.path = undefined;
    };

    const clear = () => {
        if (frameId !== undefined) cancelAnimationFrame(frameId);
        frameId = undefined;
        activePointer = undefined;
        root.classList.remove('welding-pointer--active');
        sparks = [];
        seams = [];
        canvas?.remove();
        canvas = undefined;
        context = undefined;
    };

    const render = () => {
        // A pointer event can create particles during the same frame as the rAF callback.
        const now = performance.now();
        frameId = undefined;
        seams = seams.filter((seam) => seam.finishedAt === undefined || now - seam.finishedAt < heatLifetime);
        sparks = sparks.filter((spark) => now - spark.startedAt < spark.lifetime);

        if (!activePointer && !seams.length && !sparks.length) {
            clear();
            return;
        }

        const scale = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.round(canvas.clientWidth * scale);
        const height = Math.round(canvas.clientHeight * scale);
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;

        context.resetTransform();
        context.clearRect(0, 0, width, height);
        context.setTransform(scale, 0, 0, scale, -window.scrollX * scale, -window.scrollY * scale);
        context.lineCap = 'round';
        context.lineJoin = 'round';

        let arc;
        if (activePointer) {
            arc = pagePoint(activePointer.clientX, activePointer.clientY);
            if (now >= nextSparkAt) {
                emitSparks(arc, now, 4);
                nextSparkAt = now + sparkInterval;
            }
        }

        for (const seam of seams) drawSeam(context, seam, now);
        for (const spark of sparks) drawSpark(context, spark, now);
        if (arc) drawFlash(context, arc, 0.72 + Math.sin(now / 34) * 0.11);

        frameId = requestAnimationFrame(render);
    };

    const startWelding = (event) => {
        trackPointerType(event);
        if (!isEnabled() || event.pointerType !== 'mouse' || event.button !== 0 || activePointer || isEditingTarget(event.target)) return;

        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.className = 'welding-cursor';
            canvas.setAttribute('aria-hidden', 'true');
            context = canvas.getContext('2d');
            if (!context) {
                clear();
                return;
            }
            document.body.append(canvas);
        }

        const { clientX, clientY, pointerId } = event;
        const point = pagePoint(clientX, clientY);
        const now = performance.now();
        activePointer = {
            clientX,
            clientY,
            pointerId,
            scrollX: window.scrollX,
            scrollY: window.scrollY,
            seam: startSeam(point, now, true),
        };
        root.classList.add('welding-pointer--active');
        emitSparks(point, now, 13);
        nextSparkAt = now + sparkInterval;
        if (frameId === undefined) frameId = requestAnimationFrame(render);
    };

    const stopWelding = (event) => {
        if (!activePointer) return;

        const { seam, scrollX, scrollY } = activePointer;
        if (event?.type === 'pointerup' && scrollX === window.scrollX && scrollY === window.scrollY) {
            appendSeamPoint(seam, pagePoint(event.clientX, event.clientY), true);
        }
        seam.finishedAt = performance.now();
        activePointer = undefined;
        root.classList.remove('welding-pointer--active');
    };

    const moveWelding = (event) => {
        trackPointerType(event);
        if (event.pointerId !== activePointer?.pointerId) return;
        if (!(event.buttons & 1)) {
            stopWelding();
            return;
        }

        const { clientX, clientY } = event;
        if (activePointer.scrollX !== window.scrollX || activePointer.scrollY !== window.scrollY) {
            // After scrolling, start a separate line instead of drawing across the scrolled distance.
            const now = performance.now();
            activePointer.seam.finishedAt = now;
            activePointer.seam = startSeam(pagePoint(activePointer.clientX, activePointer.clientY), now);
            activePointer.scrollX = window.scrollX;
            activePointer.scrollY = window.scrollY;
        }

        appendSeamPoint(activePointer.seam, pagePoint(clientX, clientY));
        activePointer.clientX = clientX;
        activePointer.clientY = clientY;
    };

    const cancelPointer = (event) => {
        if (event.pointerId === activePointer?.pointerId) stopWelding(event);
    };

    const leaveViewport = (event) => {
        if (event.relatedTarget === null) cancelPointer(event);
    };

    const onMouseUp = (event) => {
        if (event.button === 0) stopWelding();
    };

    const onPreferenceChange = () => {
        updatePointerStyle();
        if (!isEnabled()) clear();
    };

    const preventTextSelection = (event) => {
        if (activePointer && !isEditingTarget(event.target)) event.preventDefault();
    };

    const passiveCapture = { capture: true, passive: true };
    window.addEventListener('pointerover', trackPointerType, passiveCapture);
    window.addEventListener('pointerdown', startWelding, passiveCapture);
    window.addEventListener('pointermove', moveWelding, passiveCapture);
    window.addEventListener('pointerup', cancelPointer, passiveCapture);
    window.addEventListener('pointercancel', cancelPointer, passiveCapture);
    window.addEventListener('pointerout', leaveViewport, passiveCapture);
    // Mouse events report a left-button release even if another button is still held.
    window.addEventListener('mouseup', onMouseUp, passiveCapture);
    window.addEventListener('blur', stopWelding);
    document.addEventListener('selectstart', preventTextSelection, { capture: true });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopWelding();
    });
    desktopPointer.addEventListener('change', onPreferenceChange);
    reducedMotion.addEventListener('change', onPreferenceChange);
    updatePointerStyle();
};
