# yoyo xu design — portfolio

Portfolio site for Yoyo Xu (You Xu 徐悠), graphic & UI/UX designer.
Plain HTML, CSS and a little JavaScript — no build step, ready for GitHub Pages.

## Pages

| Page | File |
| --- | --- |
| Home (hero, work tabs, values, about, contact) | `index.html` |
| Project — Bingo Night School | `work/bingo-night-school.html` |
| Not found | `404.html` |

## Interactions

- **Work tabs** — switch between *Brand & Graphic* and *UI/UX*. Keyboard: Tab to the tabs, then ← → / Home / End. The choice is remembered and shareable (`?track=ux`).
- **Hero buttons** — pick a track and jump to Work.
- **Mobile menu** — button with `aria-expanded`; closes with Esc, on link tap, or when the screen widens.
- **Copy email** — copies the address and confirms with a small message (announced to screen readers).
- **Hover / focus** — cards lift and their illustration tilts; every link and button has a visible focus ring.
- **Project page** — reading progress bar at the top.
- **Scroll reveal** — content fades in gently.
- **Reduced motion** — all motion is switched off when the visitor's system asks for less motion.
- **No JavaScript** — everything still works; both work tracks are shown.

## Still to add

- [ ] **Allo font** — put `Allo-ExtraBold.woff2` (or `.otf`) in `assets/fonts/`. Until then titles fall back to Nunito ExtraBold.
- [ ] **Project images** — replace the `[Cover image]` placeholders.
- [ ] **Photo** — replace `[Your photo]` in About.
- [ ] **Resume** — add `assets/Yoyo-Xu-Resume.pdf` (the Download resume button links there).
- [ ] **Tools** — fill in the Tools line in About.
- [ ] More project pages (cards without a page show "Case study coming soon").

## Publish with GitHub Pages

1. Repository **Settings → Pages**.
2. **Source:** Deploy from a branch · **Branch:** `main` · **Folder:** `/ (root)` → Save.
3. After a minute the site is live at `https://yoyoxu07.github.io/yoyoxu-design-portfolio/`.

### Custom domain (later)

When you're ready to switch yoyoxudesign.com to this site: add the domain in **Settings → Pages → Custom domain**, then follow GitHub's DNS instructions at your domain registrar. After switching, change the `/yoyoxu-design-portfolio/` paths in `404.html` to `/`.

## Brand

Colors, type and rules follow the yoyo xu design brand guideline: Allo (titles), Nunito (body), Jua (home hero only), Gochi Hand (notes); Lime #B9DA5F, Periwinkle #A5B9F4, Moss #667930, Dusk #5970B0, Ink #202217, Cream #FDFAF1.
