/*
 * Example profile.
 *
 * To make the site yours, copy this file to profile.js and edit it:
 *
 *     cp public/profile.example.js public/profile.js
 *
 * profile.js is in .gitignore, so your personal data never ends up in the
 * repository. If profile.js is missing, the site shows this example.
 */
window.PROFILE = {
    // Shown as the big heading and in the browser tab.
    name: "Your Name",

    // Path to your picture inside public/. Square, at least 256×256 px.
    // Must be a local file: the server's Content-Security-Policy blocks
    // images from other sites.
    avatar: "/img/avatar-example.svg",

    // Used for search engines and the browser tab.
    description: "My projects and accounts in one place.",

    // Optional. If set, "{age}" in the bio is replaced with your current
    // age, so you never have to update it by hand. Format: YYYY-MM-DD.
    birthday: "2000-01-01",
    bio: "Hey, I'm {age} and I like building things. Here's where you can find me.",

    // One icon per account, in this order. "platform" picks the icon, see
    // icons.js for the available ones.
    //   - with "url": the icon is a link
    //   - without "url": clicking the icon copies "name" (for gamer tags)
    //   - discord with "servers": the icon opens a small menu with your
    //     username (click to copy) and your servers
    accounts: [
        { platform: "twitch",    name: "yourname",  url: "https://www.twitch.tv/yourname" },
        { platform: "youtube",   name: "@yourname", url: "https://www.youtube.com/@yourname" },
        {
            platform: "discord",
            name: "yourname",
            servers: [
                { name: "My Server", note: "Come say hi", url: "https://discord.gg/example" }
            ]
        },
        { platform: "instagram", name: "yourname",  url: "https://www.instagram.com/yourname/" },
        { platform: "github",    name: "your-name", url: "https://github.com/your-name" },
        { platform: "spotify",   name: "yourname",  url: "https://open.spotify.com/user/yourname" },
        { platform: "steam",     name: "yourname",  url: "https://steamcommunity.com/id/yourname/" },
        { platform: "xbox",      name: "YourGamertag" }
    ],

    // Listed under "Projects". "url" is optional.
    projects: [
        { name: "Cool Project",  description: "One sentence about what it does.", url: "https://example.com" },
        { name: "Side Project",  description: "Something you're tinkering with." }
    ]
};
