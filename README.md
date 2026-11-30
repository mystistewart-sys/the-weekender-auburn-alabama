# The Weekender | Auburn, AL

Static Astro site. Direction A ("Porch Light"): Fraunces + Inter, linen/olive/terracotta.

## Add your content
1. **Copy** → `content/content.md` (use `content/content.template.md` as the structure guide).
   - `## Section` = page section, `### Item` = card / floor / review / FAQ question.
   - Front matter holds `airbnb_url`, `vrbo_url`, optional `map_bbox`.
   - Optional `### Facts` list under `## Hero` renders as chips above the buttons.
   - Anything in `[brackets]` shows as a yellow placeholder; the build lists them all.
2. **Photos** → `/images`, named by room: `hero.jpg`, `living-room-1.jpg`, `kitchen-2.jpg`,
   `primary-bath-1.jpg` … Gallery groups by the name minus the trailing number.
   Alt text → `images/alt.json`: `{ "kitchen-1.jpg": "Quartz island with three stools" }`.
   Astro outputs responsive AVIF/WebP automatically.

## Run locally
    npm install
    npm run dev        # http://localhost:4321
    npm run build && npm run preview

## Deploy
Netlify: build `npm run build`, publish `dist` (already in `netlify.toml`).
Set `SITE_URL` env var (e.g. `https://theweekenderauburn.com`) so canonical, OG, sitemap use the real domain.
