/*
 * Builds the page from window.PROFILE.
 *
 *   1. Load profile.js, or profile.example.js if there is none.
 *   2. Fill in name, avatar, bio (with the age worked out from the birthday),
 *      account icons and projects.
 *   3. Show the account name under the icon row on hover.
 *   4. Copy names on click (accounts without a URL, Discord username).
 *   5. Open and close the Discord menu.
 *
 * Everything from the profile is inserted as text, never as HTML.
 */
(function () {

    /* ---------- 1. Load the profile ---------- */

    function loadScript(src, onload, onerror) {
        var s = document.createElement('script');
        s.src = src;
        s.onload = onload;
        s.onerror = onerror;
        document.head.appendChild(s);
    }

    loadScript('/profile.js', start, function () {
        loadScript('/profile.example.js', start, function () {
            document.body.textContent = 'No profile.js or profile.example.js found.';
        });
    });

    /* ---------- helpers ---------- */

    function el(tag, attrs, text) {
        var node = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
        if (text != null) node.textContent = text;
        return node;
    }

    function ageFrom(birthday) {
        var p = String(birthday || '').split('-').map(Number);
        if (p.length !== 3 || p.some(isNaN)) return null;
        var now = new Date();
        var age = now.getFullYear() - p[0];
        var m = now.getMonth() + 1;
        if (m < p[1] || (m === p[1] && now.getDate() < p[2])) age -= 1;
        return age > 0 && age < 120 ? age : null;
    }

    function iconSvg(platform) {
        var icon = (window.ICONS || {})[platform];
        // The SVG markup comes from icons.js in this repo, not from the profile.
        return icon ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + icon.svg + '</svg>' : '';
    }

    /* ---------- 2. Build the page ---------- */

    function start() {
        var P = window.PROFILE || {};
        var ICONS = window.ICONS || {};

        document.title = P.name || 'Profile';
        var desc = document.querySelector('meta[name="description"]');
        if (desc && P.description) desc.setAttribute('content', P.description);

        document.getElementById('name').textContent = P.name || '';
        var avatar = document.getElementById('avatar');
        if (P.avatar) {
            avatar.src = P.avatar;
            avatar.alt = 'Profile picture of ' + (P.name || '');
        } else {
            avatar.remove();
        }

        var age = ageFrom(P.birthday);
        var bio = String(P.bio || '').replace(/\{age\}/g, age != null ? String(age) : '');
        var bioEl = document.getElementById('bio');
        if (bio) bioEl.textContent = bio; else bioEl.remove();

        document.getElementById('foot').textContent = '© ' + (P.name || '');

        buildAccounts(P.accounts || [], ICONS);
        buildProjects(P.projects || []);

        document.getElementById('page').hidden = false;

        setupLabels();
        setupCopy();
        setupDiscordMenu();
    }

    function buildAccounts(accounts, ICONS) {
        var nav = document.getElementById('socials');

        accounts.forEach(function (acc) {
            var icon = ICONS[acc.platform];
            if (!icon) {
                console.warn('Unknown platform in profile.js:', acc.platform);
                return;
            }
            var label = icon.label;
            var name = acc.name || '';
            var node;

            if (acc.platform === 'discord' && acc.servers && acc.servers.length) {
                node = el('button', {
                    type: 'button',
                    id: 'discord-btn',
                    'aria-haspopup': 'true',
                    'aria-expanded': 'false',
                    'aria-controls': 'discord-menu',
                    'aria-label': label + ': username and servers',
                    'data-tip': label + ' · username & servers'
                });
            } else if (acc.url) {
                node = el('a', {
                    href: acc.url,
                    rel: 'noopener',
                    'aria-label': label + (name ? ': ' + name : ''),
                    'data-tip': label + (name ? ' · ' + name : '')
                });
            } else {
                node = el('button', {
                    type: 'button',
                    'data-copy': name,
                    'aria-label': label + ': ' + name + ', copy name',
                    'data-tip': label + ' · ' + name
                });
            }

            node.innerHTML = iconSvg(acc.platform);
            node.style.setProperty('--brand', icon.color);
            nav.appendChild(node);

            if (node.id === 'discord-btn') nav.appendChild(buildDiscordMenu(acc));
        });

        // Even rows: one row up to 6 icons, 4 per row up to 8, 6 per row above.
        var count = nav.querySelectorAll(':scope > a, :scope > button').length;
        var perRow = count <= 6 ? count : (count <= 8 ? 4 : 6);
        nav.style.setProperty('--cols', String(Math.max(perRow, 1)));
        if (!count) nav.remove();
    }

    function buildDiscordMenu(acc) {
        var menu = el('div', { class: 'discord-menu', id: 'discord-menu' });
        menu.hidden = true;

        if (acc.name) {
            var me = el('button', {
                class: 'menu-item',
                type: 'button',
                'data-copy': acc.name,
                'data-tip': 'Discord · ' + acc.name
            });
            me.appendChild(el('span', { class: 'm-title' }, acc.name));
            me.appendChild(el('span', { class: 'm-sub' }, 'My username · click to copy'));
            menu.appendChild(me);
        }

        acc.servers.forEach(function (srv) {
            var a = el('a', { class: 'menu-item', href: srv.url, rel: 'noopener' });
            a.appendChild(el('span', { class: 'm-title' }, srv.name));
            if (srv.note) a.appendChild(el('span', { class: 'm-sub' }, srv.note));
            menu.appendChild(a);
        });

        return menu;
    }

    function buildProjects(projects) {
        var section = document.getElementById('projects');
        if (!projects.length) { section.remove(); return; }

        projects.forEach(function (p) {
            var row = p.url
                ? el('a', { class: 'project', href: p.url, rel: 'noopener' })
                : el('div', { class: 'project' });
            row.appendChild(el('span', { class: 'p-name' }, p.name));
            if (p.description) row.appendChild(el('span', { class: 'p-what' }, p.description));
            if (p.url) row.appendChild(el('span', { class: 'p-go', 'aria-hidden': 'true' }, '↗'));
            section.appendChild(row);
        });
    }

    /* ---------- 3. Account name under the icon row ---------- */

    var label = document.getElementById('account-label');
    var labelTimer = null;

    function showLabel(text, done) {
        if (!label) return;
        clearTimeout(labelTimer);
        label.textContent = text || ' ';
        label.classList.toggle('done', !!done);
    }

    function setupLabels() {
        document.querySelectorAll('.socials > [data-tip]').forEach(function (node) {
            var tip = node.getAttribute('data-tip');
            if (node.hasAttribute('data-copy')) tip += ' · click to copy';
            var show = function () { showLabel(tip); };
            var hide = function () { if (!node.hasAttribute('data-state')) showLabel(''); };
            node.addEventListener('mouseenter', show);
            node.addEventListener('focus', show);
            node.addEventListener('mouseleave', hide);
            node.addEventListener('blur', hide);
        });
    }

    /* ---------- 4. Copy on click ---------- */

    var toast = document.getElementById('toast');
    var toastTimer = null;

    function say(text) {
        if (!toast) return;
        toast.textContent = text;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
    }

    function finish(node, state, text) {
        node.setAttribute('data-state', state);
        showLabel(text, state === 'copied');
        say(text);
        clearTimeout(node._t);
        node._t = setTimeout(function () {
            node.removeAttribute('data-state');
            labelTimer = setTimeout(function () { showLabel(''); }, 0);
        }, 2200);
    }

    // Fallback when the clipboard is not allowed (e.g. page served over plain
    // http): put the name in the label line and select it, Ctrl+C does the rest.
    function manual(node, text) {
        finish(node, 'manual', text);
        if (label && window.getSelection) {
            var range = document.createRange();
            range.selectNodeContents(label);
            var sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
        }
        say(text + ' selected, press Ctrl+C to copy');
    }

    function setupCopy() {
        document.querySelectorAll('[data-copy]').forEach(function (node) {
            node.addEventListener('click', function () {
                var text = node.getAttribute('data-copy');
                var platform = (node.getAttribute('data-tip') || '').split(' · ')[0];
                if (navigator.clipboard && window.isSecureContext) {
                    navigator.clipboard.writeText(text).then(
                        function () { finish(node, 'copied', platform + ': ' + text + ' copied ✓'); },
                        function () { manual(node, text); }
                    );
                } else {
                    manual(node, text);
                }
            });
        });
    }

    /* ---------- 5. Discord menu ---------- */

    function setupDiscordMenu() {
        var btn = document.getElementById('discord-btn');
        var menu = document.getElementById('discord-menu');
        if (!btn || !menu) return;

        var items = function () { return menu.querySelectorAll('.menu-item'); };

        var open = function (focusFirst) {
            menu.hidden = false;
            btn.setAttribute('aria-expanded', 'true');
            if (focusFirst && items()[0]) items()[0].focus();
        };
        var close = function (refocus) {
            if (menu.hidden) return;
            menu.hidden = true;
            btn.setAttribute('aria-expanded', 'false');
            if (refocus) btn.focus();
        };

        btn.addEventListener('click', function (e) {
            // detail === 0: triggered by keyboard, so move focus into the menu
            if (menu.hidden) open(e.detail === 0); else close(false);
        });

        document.addEventListener('click', function (e) {
            if (!menu.contains(e.target) && !btn.contains(e.target)) close(false);
        });

        document.addEventListener('keydown', function (e) {
            if (menu.hidden) return;
            if (e.key === 'Escape') { close(true); return; }
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            var list = Array.prototype.slice.call(items());
            var at = list.indexOf(document.activeElement);
            var next = e.key === 'ArrowDown' ? at + 1 : at - 1;
            if (next < 0) next = list.length - 1;
            if (next >= list.length) next = 0;
            list[next].focus();
            e.preventDefault();
        });

        menu.querySelectorAll('[data-copy]').forEach(function (node) {
            node.addEventListener('click', function () {
                setTimeout(function () { close(false); }, 600);
            });
        });
    }
})();
