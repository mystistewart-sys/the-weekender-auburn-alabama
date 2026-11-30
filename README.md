# The Weekender | Auburn, AL

Static Astro site. Direction A ("Porch Light"), on the approved brand:
cream #f5f0e6 · navy #192b44 · terracotta #bd7047 · taupe #c7b69f.
Type: EB Garamond (display) + Jost (body/labels), both self-hosted.

## Editing copy
All copy lives in `content/content.md` and is rendered verbatim.
- `## Section` headings map to page sections.
- `**Title** — text` lines become cards / floors / FAQ entries.
- `- item` lines become lists; `A · B · C` runs in Amenities and The layout become lists.
- `"Quote" — Name, Month Year (Source)` lines in Reviews become review cards.
- `Headline:` / `Subhead:` (Hero) and `Airbnb:` / `VRBO:` (Booking links) are read as fields.
- Anything in `[brackets]` shows on the page as a yellow placeholder, and every
  build prints the list of what's still unfilled.

## Photos
Drop originals in `/images`, named by room: `hero.jpg`, `living-room-1.jpg`,
`kitchen-1.jpg`, `primary-bedroom-1.jpg`, `primary-bath-1.jpg`, `patio-1.jpg` …
The gallery groups by name minus the trailing number. Alt text goes in
`images/alt.json`: `{ "kitchen-1.jpg": "Kitchen island with three stools" }`.
Astro outputs responsive AVIF/WebP automatically; `hero.jpg` also becomes the
social-share image (until then `public/og-default.jpg`, the logo card, is used).

## Brand files
`brand/logo-original.png` (approved), `brand/logo.svg` and `brand/logo-reverse.svg`
(vector traces used on the site), `brand/palette.png`.

## Run locally
    npm install
    npm run dev        # http://localhost:4321
    npm run build && npm run preview

## Deploy
Netlify: build `npm run build`, publish `dist` (set in `netlify.toml`).
Set the `SITE_URL` environment variable to the real domain so canonical URLs,
social cards and the sitemap point at it.
