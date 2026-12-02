/*
 * Animated starfield in the background.
 *
 * Stars drift slowly upwards and twinkle. Near stars are bigger, brighter
 * and faster than far ones, which adds some depth. A few are green (the
 * accent color). Pauses while the tab is in the background. With
 * "reduce motion" enabled in the system settings, the stars stand still.
 *
 * Tweak: DENSITY (lower = more stars), SPEED, GREEN_SHARE.
 */
(function () {
    var DENSITY = 5000;      // one star per this many pixels of area
    var SPEED = 1;           // 2 = twice as fast
    var GREEN_SHARE = 0.12;  // share of green stars

    var canvas = document.getElementById('stars');
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var stars = [];
    var w = 0, h = 0;

    function resize() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        var count = Math.round((w * h) / DENSITY);
        stars = [];
        for (var i = 0; i < count; i++) {
            var depth = Math.random();                 // 0 = far away, 1 = near
            stars.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: 0.3 + depth * 1.3,
                v: (0.04 + depth * 0.22) * SPEED,
                a: 0.25 + depth * 0.6,
                t: Math.random() * Math.PI * 2,        // twinkle phase
                green: Math.random() < GREEN_SHARE
            });
        }
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < stars.length; i++) {
            var s = stars[i];
            if (!still) {
                s.y -= s.v;
                s.x += s.v * 0.25;
                s.t += 0.02;
                if (s.y < -2) { s.y = h + 2; s.x = Math.random() * w; }
                if (s.x > w + 2) s.x = -2;
            }
            var alpha = s.a * (0.75 + 0.25 * Math.sin(s.t));
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = s.green
                ? 'rgba(69, 217, 127,' + alpha + ')'
                : 'rgba(235, 242, 238,' + alpha + ')';
            ctx.fill();
        }
    }

    function loop() {
        if (!document.hidden) {
            if (canvas.clientWidth !== w || canvas.clientHeight !== h) resize();
            draw();
        }
        requestAnimationFrame(loop);
    }

    window.addEventListener('resize', function () {
        resize();
        if (still) draw();
    });

    resize();
    if (still) draw();
    else requestAnimationFrame(loop);
})();
