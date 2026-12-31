# scco

Website for Shoal Circle Chamber Orchestra. Plain HTML, CSS and JavaScript: no build step and nothing to install.

## Run it

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening the files directly won't work, because links start from the site's root.)

## Where things are

| | |
|---|---|
| `index.html` | Home |
| `concerts/hello-world/index.html` | Hello World. Each concert keeps its own permanent address |
| `about/index.html`, `contact/index.html` | About, Contact |
| `404.html` | Page not found |
| `css/tokens.css` | Colours, fonts, sizes |
| `js/main.js` | Starts everything. Each other file does one job, described at its top |

The header, menu and footer are repeated in each HTML file. If you change one, change them all.

Concert details appear in five places: the home page, the concert page, its "Add to calendar" links,
`hello-world.ics` beside it, and the `application/ld+json` block at the top of the concert page, which is
what search engines read.

The orange tab on the home page changes by itself to "tomorrow!", "Today at 10:00 am" and "Thanks for coming!".
The wording and the length of the concert are in `js/next-concert.js`.

## How page changes work

Every page is a complete HTML file, so search engines and shared links get real content.
`js/navigate.js` fetches the next page and animates the change. If that fails, the link opens normally.

## Recordings on Home

Each song in "Hear us play" is an MP3 in `audio/` and one `listen__song` in `index.html`. For a new one, change the
title, the credit, the length and the file, then paste what `python3 tools/levels.py audio/song.mp3` prints into
`data-levels`. That is what makes the string move with the music.

## Before launch

- [ ] Connect the contact form: it is set up for Netlify Forms (check their current free plan), forwarding to our email address
- [ ] Once there's a Partiful link, also put it in both calendar entries: the `details` part of the Google link in
      `concerts/hello-world/index.html`, and `DESCRIPTION` in `hello-world.ics` beside it
- [ ] Search the HTML for `TODO`: Partiful, Venmo, Instagram, YouTube, Hello World one-sheet
- [ ] Once there's a domain: canonical links, `og:url`, the full address in every `og:image`, `sitemap.xml`, `robots.txt`
- [ ] Delete `_headers`
- [ ] Replace the placeholder sounds in "Hear us play" on Home, and delete the note beside the title
- [ ] Test in Safari and Firefox

Fonts are under the SIL Open Font License; the licences are in `fonts/`.
