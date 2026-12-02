/**
 * profile-site
 *
 * Serves ./public. That is the whole job. There is no database, no session,
 * no build step: the site is plain HTML/CSS/JS. Any static web server works
 * too; this one adds security headers and serves the 404 page with a real
 * 404 status.
 */

const path = require('path');
const express = require('express');

const app = express();

// Default port. Override with PORT=8080 ./start.sh
const PORT = Number(process.env.PORT) || 4310;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');

app.disable('x-powered-by');

// Nothing here loads from a CDN and there are no inline scripts or styles,
// so the policy can stay tight. Side effect: images (e.g. the avatar) must
// live in public/, an external URL will be blocked.
app.use((req, res, next) => {
    res.setHeader(
        'Content-Security-Policy',
        [
            "default-src 'self'",
            "script-src 'self'",
            "style-src 'self'",
            "img-src 'self' data:",
            "font-src 'self'",
            "connect-src 'self'",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'",
        ].join('; ')
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
});

app.use(
    express.static(PUBLIC_DIR, {
        extensions: ['html'],
        setHeaders(res, filePath) {
            // No filenames are fingerprinted here, so a hard max-age would keep
            // serving yesterday's CSS after an edit. 'no-cache' does not mean
            // "do not cache": the browser keeps the file and revalidates, and
            // express.static answers with a 304 when nothing changed. Images
            // and fonts may sit still for an hour since they change rarely.
            // The SVG favicon is deliberately not in that list: it is tiny, and
            // an edit to it should show up immediately like the CSS does.
            if (/\.(png|jpg|jpeg|webp|gif|ico|woff2?)$/.test(filePath)) {
                res.setHeader('Cache-Control', 'public, max-age=3600');
            } else {
                res.setHeader('Cache-Control', 'no-cache');
            }
        },
    })
);

app.use((req, res) => {
    res.status(404).sendFile(path.join(PUBLIC_DIR, '404.html'));
});

app.listen(PORT, HOST, () => {
    console.log(`profile-site running on http://localhost:${PORT}`);
});
