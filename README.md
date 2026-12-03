# Krishna Photography

Single-page portfolio for Krishna Photography, built with React + Vite.
The design mirrors the referenced Ethan W-style site: dark warm palette,
serif display type, cycling category showcase, full-screen menu with grid
previews, gallery filters, and a lightbox.

## Run

    npm install
    npm run dev      # dev server
    npm run build    # production build → dist/
    npm run preview  # serve the build

## Editing content

Everything editable lives in one file: `src/data/content.js`.

### Add a photo

1. Put your image in `src/assets/` (or use a hosted URL).
2. Add an entry to the `IMAGES` map, e.g. `"wed-24": "wed-24.jpg"`.
3. Refer to it by id in a category's `pool` or `gallery` array.

Images are served as small thumbnails (360px) and large versions (1600px)
automatically — just use the id.

### Add or edit a category

Copy an existing object inside `categories`:

- `key` — unique id (used as the filter value)
- `num` — number shown (01, 02 …)
- `label` — category name
- `meta` — subtitle under the name
- `pool` — 5–7 photo ids used by the rotating home showcase
- `gallery` — photo ids shown in the gallery grid
- `subLinks` — optional links shown under the name (e.g. a story)
- `gridLine` — caption inside the menu grid preview

### Other content

- `STORIES` — cards in the Stories section
- `PRICING` — pricing tiers
- `SITE` / `NAV_LINKS` / `FOOTER_LINKS` — site-wide text and links

## Behavior notes

- The hero cycles categories on a 5.2s timer; progress is shown by the bar
  under the active category. It pauses on hover, keyboard focus, open menu,
  and hidden tab. The next background image is only shown after it loads,
  and a different pool photo is picked on later visits.
- Menu: locks page scroll, traps keyboard focus, restores focus on close.
- Escape closes the top layer first: lightbox → grid preview → menu → modal.
- Gallery grids load in batches of 18 ("Load more").
- Terms/Privacy open in popups from the footer.
