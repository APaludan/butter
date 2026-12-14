// Animated water. The waves get higher as the butter score goes up.
class Water {
    // top to bottom. end: where the layer stops, as a share of the height.
    // The title lies on the first three, which are dark enough for white text.
    static #LAYERS = [
        { color: "#001c82", end: 0.22 },
        { color: "#0948b9", end: 0.46 },
        { color: "#1c6ed7", end: 0.68 },
        { color: "#318eea", end: 0.79 },
        { color: "#48aaf3", end: 0.87 },
        { color: "#5fc3f4", end: 0.94 },
        { color: "#78d7ef", end: 1 },
    ];
    static #MAX_SCORE = 14; // higher scores look the same
    static #EDGE_SWELL = 6; // the bottom edge is always a little wavy

    #canvas;
    #ctx;
    #target = 0;
    #height = 0;
    #visible = false;
    #running = false;
    #still = matchMedia("(prefers-reduced-motion: reduce)");

    constructor(canvas) {
        this.#canvas = canvas;
        this.#ctx = canvas.getContext("2d");

        new IntersectionObserver((entries) => {
            this.#visible = entries.at(-1).isIntersecting;
            this.#start();
        }).observe(canvas);
        this.#still.addEventListener("change", () => this.#start());
        addEventListener("resize", () => this.#start());
    }

    setScore(score) {
        this.#target = Math.min(score, Water.#MAX_SCORE);
        this.#start();
    }

    #start() {
        if (!this.#visible || this.#running) return;
        this.#running = true;
        requestAnimationFrame((now) => this.#frame(now));
    }

    #frame(now) {
        if (this.#still.matches || !this.#visible) {
            this.#running = false;
            this.#height = this.#target;
            if (this.#visible) this.#draw(0);
            return;
        }
        this.#height += (this.#target - this.#height) * 0.04;
        this.#draw(now / 1000);
        requestAnimationFrame((next) => this.#frame(next));
    }

    #draw(t) {
        const canvas = this.#canvas;
        const ctx = this.#ctx;
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;

        // setting the size also clears the canvas
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.scale(dpr, dpr);

        const last = Water.#LAYERS.length - 1;
        const room = Water.#MAX_SCORE * 1.8 + Water.#EDGE_SWELL; // highest wave

        // draw from the bottom up, so each layer covers the one below it
        for (let i = last; i >= 0; i--) {
            const { color, end } = Water.#LAYERS[i];
            const depth = i / last;
            const base = (height - room) * end;
            const swell = i === last ? Water.#EDGE_SWELL : 0;
            const amp = swell + this.#height * (0.6 + 1.2 * depth);
            const freq = (1.5 - depth) * 0.024;

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            for (let x = 0; x <= width + 4; x += 4) {
                const wave =
                    Math.sin(x * freq + t * (1.1 + depth) + i * 2.1) * 0.65 +
                    Math.sin(x * freq * 2.3 - t * 1.7 + i) * 0.35;
                ctx.lineTo(x, base + amp * wave);
            }
            ctx.lineTo(width + 4, 0);
            ctx.fill();
        }
    }
}
