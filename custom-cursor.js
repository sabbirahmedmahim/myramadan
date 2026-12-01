
(() => {
    "use strict";

    const finePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (!finePointer.matches || reducedMotion.matches) return;

    const ring = document.getElementById("custom-cursor-ring");
    const dot = document.getElementById("custom-cursor-dot");

    if (!ring || !dot) return;

    const body = document.body;

    body.classList.add("custom-cursor-enabled");

    const hoverTargets = [
        "a",
        "button",
        "input",
        "select",
        "textarea",
        "label",
        ".day-tile"
    ].join(",");

    let mouseX = 0;
    let mouseY = 0;

    let ringX = 0;
    let ringY = 0;

    let moved = false;
    let frame = null;

    function place(element, x, y) {
        element.style.transform =
            `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }

    function animate() {

        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;

        place(ring, ringX, ringY);

        if (
            Math.abs(mouseX - ringX) > 0.1 ||
            Math.abs(mouseY - ringY) > 0.1
        ) {
            frame = requestAnimationFrame(animate);
        } else {
            frame = null;
        }
    }

    document.addEventListener("pointermove", event => {

        if (event.pointerType === "touch") return;

        mouseX = event.clientX;
        mouseY = event.clientY;

        place(dot, mouseX, mouseY);

        body.classList.add("cursor-visible");

        if (!moved) {
            ringX = mouseX;
            ringY = mouseY;
            moved = true;
        }

        const target = event.target.closest(hoverTargets);

        ring.classList.toggle("is-hovering", !!target);
        dot.classList.toggle("is-hovering", !!target);

        body.classList.toggle(
            "cursor-suspended",
            !!event.target.closest(
                'input:not([type="checkbox"]), textarea, select'
            )
        );

        if (!frame) {
            frame = requestAnimationFrame(animate);
        }

    }, { passive: true });

    document.addEventListener("pointerdown", () => {
        ring.classList.add("is-clicking");
    });

    document.addEventListener("pointerup", () => {
        ring.classList.remove("is-clicking");
    });

    document.addEventListener("pointerleave", () => {
        body.classList.remove("cursor-visible");
    });

    window.addEventListener("blur", () => {
        body.classList.remove("cursor-visible");
    });

    window.addEventListener("focus", () => {
        body.classList.add("cursor-visible");
    });

})();
