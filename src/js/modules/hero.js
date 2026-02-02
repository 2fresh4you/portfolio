import portraitSrc from "../../assets/portfolio_portrait_cropped.png";

export function initHeroPortrait() {
    const card = document.getElementById("portraitCard");
    const img = document.getElementById("portraitImg");

    if (!card || !img) {
        console.warn("initHeroPortrait: portraitCard/portraitImg nicht gefunden.");
        return;
    }

    img.src = portraitSrc;

    const maxTilt = 9;
    const baseScale = 0.96;
    let raf = 0;

    function applyTilt(clientX, clientY) {
        const rect = card.getBoundingClientRect();
        const x = (clientX - rect.left) / rect.width;
        const y = (clientY - rect.top) / rect.height;

        const rotY = (x - 0.5) * (maxTilt * 2);
        const rotX = (0.5 - y) * (maxTilt * 2);

        card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(
            2
        )}deg) rotateY(${rotY.toFixed(2)}deg) scale(${baseScale})`;
    }

    function onMove(e) {
        if (raf) return;
        raf = requestAnimationFrame(() => {
            raf = 0;
            card.style.transition = "transform 60ms ease";
            applyTilt(e.clientX, e.clientY);
        });
    }

    function onLeave() {
        card.style.transition = "transform 260ms cubic-bezier(.2,.8,.2,1)";
        card.style.transform = `perspective(900px) rotateX(0deg) rotateY(0deg) scale(${baseScale})`;
    }

    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    card.addEventListener("pointerdown", (e) => card.setPointerCapture?.(e.pointerId));

    card.style.transform = `perspective(900px) rotateX(0deg) rotateY(0deg) scale(${baseScale})`;

    initPortraitSweep(card);
}

function initPortraitSweep(card) {
    const sweep = card.querySelector(".portrait-sweep");
    const bar = card.querySelector(".sweep-bar");
    if (!sweep || !bar) {
        console.warn("initPortraitSweep: .portrait-sweep oder .sweep-bar fehlt im HTML.");
        return;
    }

    function start() {
        const cs = getComputedStyle(sweep);
        const rotate = (cs.getPropertyValue("--sweep-rotate") || "-50deg").trim();

        const speed = parseFloat(cs.getPropertyValue("--sweep-speed-ms")) || 900;
        const sleep = parseFloat(cs.getPropertyValue("--sweep-sleep-ms")) || 3400;
        const cycle = speed + sleep;

        const r = card.getBoundingClientRect();
        const range = Math.hypot(r.width, r.height) * 1.25;
        const startX = -range;
        const endX = range;

        bar.getAnimations().forEach((a) => a.cancel());

        const t0 = `translate(-50%, -50%) rotate(${rotate}) translateX(${startX}px)`;
        const t1 = `translate(-50%, -50%) rotate(${rotate}) translateX(${endX}px)`;

        const sweepEnd = speed / cycle;

        bar.animate(
            [
                { transform: t0, opacity: 0, offset: 0 },
                { transform: t0, opacity: 0, offset: 0.08 },
                { transform: t0, opacity: 1, offset: 0.14 },
                { transform: t1, opacity: 0, offset: sweepEnd },
                { transform: t1, opacity: 0, offset: 1 },
            ],
            {
                duration: cycle,
                iterations: Infinity,
                easing: "cubic-bezier(.2,.8,.2,1)",
            }
        );
    }

    start();

    let t = 0;
    window.addEventListener("resize", () => {
        clearTimeout(t);
        t = setTimeout(start, 150);
    });
}

