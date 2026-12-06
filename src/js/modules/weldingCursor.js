const heatLifetime = 1500;
const flashLifetime = 110;
const sparkInterval = 34;
const maxSparks = 160;
const coolingSteps = 24;
const cornerReach = 12;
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

const distanceBetween = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

const interpolate = (start, end, fraction) => start + (end - start) * fraction;

const sampleSeam = (points) => {
    const samples = [];
    for (let index = 0; index < points.length; index += 1) {
        const point = points[index];
        const next = points[index + 1];
        if (index === 0 || point.move) {
            // A movement heats the whole new segment at once, including a jump after a pause.
            const bornAt = next && !next.move ? next.bornAt : point.bornAt;
            samples.push({ ...point, bornAt, move: true });
            continue;
        }
        if (!next || next.move) {
            samples.push(point);
            continue;
        }

        // Blend geometry and ages around the join, leaving the rest of each segment at its event time.
        const previous = points[index - 1];
        const incoming = Math.min(0.5, cornerReach / distanceBetween(point, previous));
        const outgoing = Math.min(0.5, cornerReach / distanceBetween(point, next));
        const start = {
            x: interpolate(point.x, previous.x, incoming),
            y: interpolate(point.y, previous.y, incoming),
            bornAt: point.bornAt,
        };
        const endX = interpolate(point.x, next.x, outgoing);
        const endY = interpolate(point.y, next.y, outgoing);
        samples.push(start);
        const bend = Math.hypot(start.x - 2 * point.x + endX, start.y - 2 * point.y + endY);
        const steps = Math.max(1, Math.ceil(Math.sqrt(bend)));

        for (let step = 1; step <= steps; step += 1) {
            const t = step / steps;
            const u = 1 - t;
            samples.push({
                x: u * u * start.x + 2 * u * t * point.x + t * t * endX,
                y: u * u * start.y + 2 * u * t * point.y + t * t * endY,
                bornAt: interpolate(point.bornAt, next.bornAt, t),
            });
        }
    }

    return samples;
};

const createSeamPath = (samples, earliest) => {
    const path = new Path2D();
    let needsStart = true;

    for (let index = 1; index < samples.length; index += 1) {
        const point = samples[index];
        if (point.move) needsStart = true;
        if (point.move || point.bornAt < earliest) continue;

        if (needsStart) {
            const previous = samples[index - 1];
            const fraction = previous.bornAt < earliest ? (earliest - previous.bornAt) / (point.bornAt - previous.bornAt) : 0;
            path.moveTo(interpolate(previous.x, point.x, fraction), interpolate(previous.y, point.y, fraction));
            needsStart = false;
        }
        path.lineTo(point.x, point.y);
    }

    return path;
};

const remainingHeat = (bornAt, now) => Math.max(0, 1 - (now - bornAt) / heatLifetime);

const createSeamPasses = (samples, now) => {
    const coldest = remainingHeat(samples[0].bornAt, now);
    const hottest = remainingHeat(samples.at(-1).bornAt, now);
    const passes = [];
    if (coldest > 0) {
        passes.push({ path: createSeamPath(samples, samples[0].bornAt), coverage: coldest });
    }

    for (let step = Math.floor(coldest * coolingSteps) + 1; step / coolingSteps < hottest; step += 1) {
        const coverage = step / coolingSteps;
        const earliest = now - (1 - coverage) * heatLifetime;
        passes.push({ path: createSeamPath(samples, earliest), coverage });
    }
    if (hottest > coldest) {
        passes.push({ path: createSeamPath(samples, samples.at(-1).bornAt), coverage: hottest });
    }

    return passes;
};

const strokeSeam = (context, passes, color, width, opacity, cooling = 1) => {
    context.strokeStyle = color;
    context.lineWidth = width;
    let previousOpacity = 0;

    // Nested strokes retain continuous joins. Each pass adds only the extra opacity it needs.
    for (const { path, coverage } of passes) {
        const fade = coverage * coverage * (3 - 2 * coverage);
        const nextOpacity = opacity * fade ** cooling;
        context.globalAlpha = (nextOpacity - previousOpacity) / (1 - previousOpacity);
        context.stroke(path);
        previousOpacity = nextOpacity;
    }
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
    if (!seam.hasMovement) {
        const heat = remainingHeat(seam.startedAt, now);
        context.beginPath();
        context.globalAlpha = heat ** 2;
        context.fillStyle = '#ffc290';
        context.arc(seam.origin.x, seam.origin.y, 1 + heat, 0, Math.PI * 2);
        context.fill();
    } else if (seam.points.length > 1) {
        seam.samples ??= sampleSeam(seam.points);
        const passes = createSeamPasses(seam.samples, now);
        strokeSeam(context, passes, '#ffb987', 7, 0.22, 2);
        strokeSeam(context, passes, '#48201c', 3.6, 0.85);
        strokeSeam(context, passes, '#ffc290', 2, 0.95, 2);
    }

    const flashAge = now - seam.startedAt;
    if (flashAge < flashLifetime) {
        drawFlash(context, seam.origin, (1 - flashAge / flashLifetime) ** 2);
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

    const startSeam = (point, now) => {
        const seam = { origin: point, points: [{ ...point, bornAt: now }], startedAt: now, hasMovement: false };
        seams.push(seam);
        return seam;
    };

    const appendSeamPoint = (seam, point, now, move = false) => {
        const last = seam.points.at(-1);
        if (!move && distanceBetween(last, point) < minPointSpacing) return;

        seam.points.push({ ...point, bornAt: now, move });
        if (!move) seam.hasMovement = true;
        seam.samples = undefined;
    };

    const keepSeam = (seam, cutoff) => {
        const active = seam === activePointer?.seam;
        const firstLive = seam.points.findIndex((point) => point.bornAt > cutoff);
        if (firstLive === -1 && !active) return false;

        // Two earlier points preserve the tangent and blend into the first live segment.
        const drop = firstLive === -1 ? seam.points.length - 1 : firstLive - 2;
        if (drop > 0) {
            seam.points.splice(0, drop);
            seam.samples = undefined;
        }
        return true;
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
        seams = seams.filter((seam) => keepSeam(seam, now - heatLifetime));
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
            seam: startSeam(point, now),
        };
        root.classList.add('welding-pointer--active');
        emitSparks(point, now, 13);
        nextSparkAt = now + sparkInterval;
        if (frameId === undefined) frameId = requestAnimationFrame(render);
    };

    const stopWelding = () => {
        if (!activePointer) return;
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
        const now = performance.now();
        if (activePointer.scrollX !== window.scrollX || activePointer.scrollY !== window.scrollY) {
            // Keep the existing trace anchored to the page without drawing across the scroll jump.
            appendSeamPoint(activePointer.seam, pagePoint(activePointer.clientX, activePointer.clientY), now, true);
            activePointer.scrollX = window.scrollX;
            activePointer.scrollY = window.scrollY;
        }

        appendSeamPoint(activePointer.seam, pagePoint(clientX, clientY), now);
        activePointer.clientX = clientX;
        activePointer.clientY = clientY;
    };

    const cancelPointer = (event) => {
        if (event.pointerId === activePointer?.pointerId) stopWelding();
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
