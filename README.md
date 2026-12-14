# Subreddir

A lightweight, vanilla JavaScript Reddit image gallery that fetches posts from Reddit's public JSON API and renders direct `i.redd.it` image posts in a responsive Bootstrap card grid with modal previews.

**Live Demo:** [https://abitnav.github.io/Subreddir/](https://abitnav.github.io/Subreddir/)

![Subreddir demo](resources/sample.gif)

## Features

- **Curated Subreddit Picker:** Switch between popular image subreddits (`r/cats`, `r/OldSchoolCool`, `r/TheWayWeWere`, `r/pic`, `r/AbandonedPorn`, `r/MilitaryPorn`, `r/BlackPeopleTwitter`, `r/EarthPorn`, `r/astrophotography`, `r/spaceporn`).
- **Interactive Preview Modal:** Click (or press `Enter`/`Space` on) any card to open a larger preview with post title, author, and upvote count.
- **Working Zoom Toggle & Keyboard Support:** Use **Zoom In / Zoom Out** inside the preview modal to expand or restore the view, and press `Escape` to close zoomed previews.
- **Graceful Status & Error Handling:** Displays loading, empty-state, and user-friendly error alerts when a subreddit fails to load.

## Security Fixes & Hardening

- **Eliminated XSS (`innerHTML` Removal):** Replaced raw HTML template string interpolation (`innerHTML`) in `script.js` with safe DOM construction using `document.createElement` and `textContent` so untrusted Reddit post titles and author names cannot inject HTML or scripts.
- **Strict URL Validation:** Enforced `https://` URL validation via `isValidHttpsUrl()` (parsing with `new URL(...)`) before assigning `img.src`, in addition to filtering for `https://i.redd.it/` image links.
- **Strict Mode & Scoped Variables:** Added `'use strict';` and replaced undeclared globals (`div`, `content`) with `const`/`let` declarations.

## Running Locally & Verification

Because Subreddir is a static site (`index.html`, `style.css`, `script.js`), you can serve it with any static HTTP server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

To syntax-check the JavaScript file:

```bash
node --check script.js
```

## Related Project

- **[RedditReact](https://github.com/aBITnav/RedditReact)** — A React-based implementation of this Reddit image gallery.

## License

This project is licensed under the [MIT License](LICENSE).
