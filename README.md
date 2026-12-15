# yoyo xu design — portfolio

Portfolio site for Yoyo Xu (You Xu 徐悠), graphic & UI/UX designer.
Plain HTML, CSS and a little JavaScript — no build step, ready for GitHub Pages.

## Pages

| Page | File |
| --- | --- |
| Home (hero with tic-tac-toe, selected work, values, about, contact) | `index.html` |
| All work (filter by category) | `work/index.html` |
| Project — Bingo Night School (Brand only) | `work/bingo-night-school.html` |
| Project — O! Locals (Brand + UX Case Study) | `work/o-locals.html` |
| Project — ArtBin (Brand + UX Case Study) | `work/artbin.html` |
| Project — The Base (Brand + UX Case Study) | `work/the-base.html` |
| Not found | `404.html` |

The pages match the **v100** design on the canvas. Interactions live in `assets/js/site.js`.

## Interactions

- **Brand / UX Case Study chapters** — O! Locals, ArtBin and The Base have two chapters with a sliding switch. The choice is remembered across the site (`localStorage`); share `?track=ux` or `?track=brand` to open on a side.
- **Track switch** — *Brand & Graphic* / *UI/UX* shows three featured projects for each track. The hero buttons pick a track too. Share `?track=ux` to open on UI/UX.
- **Burger menu** — at 640px and narrower the header links collapse into a burger button that opens a dropdown card (closes on link tap, outside tap or Esc), so the menu bar never wraps to two rows.
- **Loading screen** — on a visitor's first page of each visit: the logo and a short scripted tic-tac-toe (Yoyo's star wins). Then the game fades out, the logo shrinks into the header logo spot, and the page slides up into view. About 2.5 s, waits for the page to finish loading. Skipped for reduced motion. Open a new tab or clear `sessionStorage` to see it again.
- **Tic-tac-toe** — visitors play the flower against Yoyo's star, then "Play again" restores the illustrations.
- **All work filter** — All, Brand, Graphic Design, UI/UX, Motion Graphics, Illustration, with live counts. Share `?cat=UI/UX` to open on a category.
- **Hover** — big headings wiggle, "fun" bursts into illustrations, Periwinkle buttons and cards turn their text Dusk on hover.
- **Highlight / About / Get in touch** slide smoothly to their section. From another page they open the home page at the top, then slide down (`?to=work`, `?to=about`).
- **Highlight Works hover** — the project's image frames fill with its colour and its title gets a highlighter line; images open the project.
- **Buttons** — every pill button lifts or changes colour on hover.
- **Custom cursor** and Periwinkle text selection.
- **Reduced motion** — animation is switched off when the visitor's system asks for less motion.

## Still to add

- [ ] **O! Locals** — role-specific gaps: issue 02 (local activities) text and image (`Group 249.png`), brand blurb.
- [ ] **ArtBin / The Base** — a few `[ ]` placeholders (see the pages); The Base timeline and the Reconstruct feature.
- [ ] **Videos** — O! Locals and ArtBin link out to Vimeo; embed them later if wanted.
- [ ] **Bingo Night School** — only one chapter (Brand), no toggle.
- [ ] **Photo**, **resume PDF** and **Tools** line in About.
- [ ] More project pages (cards without a page say "Coming soon"): BetterSleep, BRelief, The Horror Behind Films, Boundary Crossing Collective, Not Alone Inc., 2025 Logo Design.

## Fonts

Titles use **Allo** (SIL Open Font License 1.1, see `assets/fonts/Allo-OFL.txt`). Body text is Nunito, notes are Gochi Hand, both from Google Fonts.

## Publish with GitHub Pages

1. Repository **Settings → Pages**.
2. **Source:** Deploy from a branch · **Branch:** `main` · **Folder:** `/ (root)` → Save.
3. After a minute the site is live at `https://yoyoxu07.github.io/yoyoxu-design-portfolio/`.

### Custom domain (later)

When you're ready to switch yoyoxudesign.com to this site: add the domain in **Settings → Pages → Custom domain**, then follow GitHub's DNS instructions at your domain registrar. After switching, change the `/yoyoxu-design-portfolio/` paths in `404.html` to `/`.

## Brand

Colors, type and rules follow the yoyo xu design brand guideline: Allo (titles), Nunito (body), Jua (home hero only), Gochi Hand (notes); Lime #B9DA5F, Periwinkle #A5B9F4, Moss #667930, Dusk #5970B0, Ink #202217, Cream #FDFAF1.
