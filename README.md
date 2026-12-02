<p align="center">
  <img src="docs/header.svg" alt="profile-site" width="100%">
</p>

# profile-site

A minimal personal profile page: your picture, your name, a short bio, all
your accounts as icons and a list of your projects, on a dark page with an
animated starfield.

No framework and no build step. All your content lives in **one file**,
`public/profile.js`, which stays on your machine and is never committed.

<p align="center">
  <img src="docs/screenshot.png" alt="Preview of the page on desktop and phone, showing the example profile" width="100%">
</p>

## Features

- Account icons for Twitch, YouTube, Discord, Instagram, X, GitHub, Reddit,
  Spotify, Steam, Epic Games, Xbox and Roblox. They turn into the brand color
  on hover.
- Accounts without a profile URL (gamer tags) copy the name on click.
- Discord opens a small menu with your username (click to copy) and your
  servers.
- Your age in the bio is worked out from your birthday, so it never goes stale.
- Animated starfield that pauses in background tabs and stands still with
  "reduce motion" enabled.
- Works on phones, keyboard accessible, strict Content-Security-Policy.

## Make it yours

1. Copy the example profile and edit it:

   ```bash
   cp public/profile.example.js public/profile.js
   ```

   The file explains every field. `profile.js` is in `.gitignore`.

2. Put your picture at `public/img/avatar.jpg` (square, at least 256×256 px)
   and set `avatar: "/img/avatar.jpg"` in `profile.js`. Images named
   `avatar.*` are ignored by git too.

   Tip: strip the photo's metadata (location, camera) before publishing,
   e.g. `magick photo.jpg -strip avatar.jpg`.

3. Start the site (needs [Node.js](https://nodejs.org) 18+):

   ```bash
   ./start.sh
   ```

   On Windows, double-click `start.bat`. The page runs on
   <http://localhost:4310>, or another port with `PORT=8080 ./start.sh`.

Without a `profile.js` the page shows the example profile.

## Files

```
public/
├── index.html          Empty page shell
├── profile.example.js  Example content (copy to profile.js)
├── profile.js          Your content (not in git)
├── site.js             Builds the page from the profile
├── icons.js            Platform logos and brand colors
├── stars.js            Animated background
├── style.css           Look and feel
├── 404.html
└── img/
server.js               Small Express server with security headers
docs/                   Images for this README
```

## Customizing

- **Colors:** the variables at the top of `style.css`. The green of the stars
  is in `stars.js`.
- **Stars:** `DENSITY`, `SPEED` and `GREEN_SHARE` at the top of `stars.js`.
- **New platform:** add an entry to `icons.js` (logos e.g. from
  [Simple Icons](https://simpleicons.org)) and use its key as `platform`.

## Hosting

`public/` is fully static. You can upload it to any static host (Netlify,
Vercel, GitHub Pages, plain web space). Remember that `profile.js` and your
avatar are not in the repository, so upload them from your machine, or keep
your own copy of the site in a private repository.

The page loads `/profile.js` from the site root, so serve `public/` as the
root of the domain or subdomain.

## License

MIT
