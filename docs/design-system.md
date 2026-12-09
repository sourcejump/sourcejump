# Design system
One visual language that every page is built from, so pages can't drift apart. See it all at `/dev/ui` (dev builds only).

## Direction
"Navy", chosen by the lead on 2026-10-19 (reference: `design/reference.webp`, a direction, not a target).
- Dark blue slate, never pitch black. One cyan accent; at most one primary button per view.
- Gamified but professional: medals, tier colors, WR badges, count-ups and small motions. No mascots, confetti, slogans or sales copy.
- Play for everything. Its digits are all the same width, so times line up in columns without a second font.
- Header-named pages don't repeat their name: `SectionTitle` keeps a hidden `<h1>` (lead, 2026-11-09).
- Corners: `rounded-sm` (4px) for badges, `rounded-md` (8px) for controls and rows, `rounded-lg` (12px) only for padded cards and dialogs.

## Tokens
`web/src/ui/tokens.css` holds every color, type size, radius, shadow and easing as Tailwind theme variables. Tailwind's own palette, radii, type scale and shadows are cleared: `bg-red-500` won't compile. Spacing keeps Tailwind's 4px grid.
- Surfaces, darkest to lightest: `bg`, `surface`, `surface-raised`, `surface-overlay`. Borders: `border`, `border-strong`.
- Text: `text`, `text-muted`, `text-subtle`. Accent: `accent`, `accent-hover`, `accent-soft`, `on-accent`.
- Status: `success`, `warning`, `danger`, each with a `-soft` tint. Medals: `gold`, `silver`, `bronze`, `on-medal`.
- Tiers: four ramp stops, `tier-1` (easiest) to `tier-4` (hardest). The tier count is staff data (`domain.md`), so `TierBadge` colors a tier by its position on the ramp, over a faint tint.
- Series: `series-1`–`8`, then `series-other`: a chart's named parts (styles) by fixed place, never size (`seriesColor`); checked for color-blind separation.

**Rule:** outside `web/src/ui/`, no raw colors and no arbitrary Tailwind values (`w-[13px]`, `bg-[#fff]`, `[color:red]`). ESLint enforces it (`web/eslint.config.mjs`, tested). For what tokens can't express, add or extend a primitive in `src/ui/`.

## Primitives (`web/src/ui/`)
| Component | Use |
|---|---|
| `Page` | Every page's content area; `width` is `wide`, `narrow` (reading) or `fill` (inside a section layout that sets its own width, such as the staff area). Runs the page fade |
| `Link` | Every internal link; never prefetches. Lint blocks importing `next/link` elsewhere |
| `Button`, `ButtonLink`, `ButtonAnchor` | `primary` (one per view), `secondary` (default), `ghost`; sizes `sm`, `md`. A `ghost` button with `aria-pressed` or `aria-expanded` shows the accent when on. `ButtonAnchor` is for full page loads, such as sign-in |
| `Card`, `Label` | Bordered surface; `interactive` adds the hover lift. `Label` is the small uppercase heading |
| `StatCard` | Headline number with label and icon, counting up, and an optional short detail beside the number (never under it, so cards in a row stay one height). `null` shows a dash |
| `Badge` | Short status: `neutral`, `accent` (WR), `success`, `warning`, `danger` |
| `Medal` | Placement; medals for 1–3, a plain number after |
| `TierBadge` | `tier` and `tierCount` from the API |
| `Avatar` | Steam avatar or initials, `sm`–`xl` |
| `Flag` | Country flag from an ISO code, grey without one; `hint` replaces its tooltip |
| `Table` + `TableHead`/`TableBody`/`TableRow`/`TableHeaderCell`/`TableCell` | Leaderboards and staff lists; `numeric` cells right-align, `wrap` cells wrap long names, `separated` rows start a group. Lists drop or stack columns to fit a phone; anything wider scrolls sideways |
| `Tabs` | Panels on one page; `underline` or `segmented` |
| `LinkTabs` | Looks like `Tabs`, but each tab is a link: a view the server renders, such as the Maps page's sort |
| `Segmented` | Looks like segmented `Tabs`, for a choice that changes the view in place (a server's activity range, a post's kind). The chosen option is in the accent |
| `ChoiceMenu` | "Label  Value ▾": one choice from a list, in a `Menu` of radio items, changing the view in place, or following each option's `href` on a server page. Boards, profiles and the Maps page use a row of them (lead, 2026-10-26); quiet options dimmed but choosable, disabled ones dimmed in place. On a phone each takes a row |
| `ChoiceBar` | The row those menus sit in, with any tabs beside them. Every page uses it, so the spacing between choices stays the same everywhere |
| `Pager`, `ListFooter` | Under a list: previous and next pages, or the count and "Show more" for one that loads in place |
| `DividedList`, `DividedSection` | Rows with lines between them, and a part set off by a line above, inside a `Card` or `Dialog`. The lines run to the surface's edges |
| `StepChart` | A value that changes in steps over time (WR history). Hover snaps a crosshair to the nearest point; points take focus and open their link |
| `LineChart` | One count over time from zero (players online). Hover, tap or arrow keys pick a point; the parent shows it. An optional second line (`y2`, gold) shows a part of the first on the same scale (world records among runs). Never two scales on one chart |
| `TierSpread` | Maps per tier: a donut in tier colors beside each tier's count and share; each slice and row links to that tier's maps, the others dim, and "All" closes the list (Maps page) |
| `Donut` | Ring of linked slices, the chosen one thick and the rest dimmed, a figure inside (`TierSpread`, profile styles) |
| `Tooltip` | Hint on hover and focus; the child must be focusable |
| `Menu`, `MenuItem`, `MenuLink`, `MenuSeparator` | Menu button (account, mobile sections) |
| `Dialog` | Controlled modal (`open`, `onClose`, `size="lg"` for two columns). A field marked `data-autofocus` takes focus on each opening. Closes itself, without calling `onClose`, when its page is hidden for Back |
| `Input`, `Textarea`, `CountUp` | Text field with optional icon; multi-line field; animated number |
| `ProgressBar` | `done` of `total`, named by `label`; fills in as it appears |
| `Prose` | Long-form HTML (a post's body) in the site's type. Only for HTML the API made safe |
| `Backdrop` | A picture behind text (a profile background), placed by `x`, `y`, `zoom` (`dragPlacement` follows a drag), shaded for readable text |

The run dialog opens in place: `RunLink` adds `?run=<id>` with `history.pushState`, and `RunDialogHost` (root layout) opens at once and loads the run. Back or Escape closes it; the address can be shared. So do badges (`BadgeLink`, `?badge=`). A run link's `href` is `/runs/{id}`, its own page, for new tabs. A map page's style and track work the same way, with `replaceState`.

A primitive's `className` is for placement (margin, width, grid), not restyling. Domain components (`RunRow`, `RunDialog`, …) live in `src/features/<feature>/` and are built from these.

Overlays use the platform: `<dialog>` for Dialog, `popover` with CSS anchor positioning for Menu and Tooltip. The browser traps focus, handles Escape, outside clicks, stacking; we add WAI-ARIA keys.

## Motion (`web/src/ui/motion.css`)
Named utilities, so pages never write their own transitions:
- `motion-enter`: fade and rise; stagger with `--motion-delay`.
- `motion-lift`: hover lift for clickable cards.
- `motion-rank-change`: a row that moved; re-key it to replay.
- `motion-wr-highlight`: accent ring that pulses on a new WR.
- `motion-draw`: an SVG line drawing itself in (a run's route); the shape needs `pathLength="1"`.
- `motion-reveal`: a section rising in as it scrolls into view (scroll-driven; else shown at once).
- `motion-settle`: a large picture easing out of a slight zoom as the page opens (the home header).
- `HeaderDepth` (`features/home/`): the home header's picture leans with the mouse, by its depth map (`scripts/header-depth.py`; rerun on a new picture). Dust drifts; a click sends traces (`headerTraces.ts`). WebGL, only on screen; off on touch screens and reduced motion.
- `motion-ripple`: a ring spreading and fading from where something landed; re-key it to replay.
- `motion-shine`, `motion-shift`: a rare badge's light band, a holographic one's colours.
- `motion-fill`: a bar filling to `--fill` (0–1) as it appears (`ProgressBar`).
- `motion-pop`: a popover menu fading in with a slight drop and grow, out as it closes (`Menu`).
- `CountUp`: counts up when scrolled into view, and from the old value when it changes. Numbers in view at load stay put.
- `page-fade`: between pages (see Navigation).

All respect `prefers-reduced-motion`, showing the end state at once.

## Navigation
Pages swap in place without a full load: the old page fades out quickly and the new one in, using React's `<ViewTransition>` in `Page` and the `page-fade` rules in `motion.css`. The header has its own view-transition name, so it stays still. A page with views, such as a map and its Manage view, keeps its header in a route layout and wraps each view in `PageView`: switching views fades the old one out and lifts the new one in (`view-flip`), and the header stays.

Links never prefetch, in view or hovered (lead, 2026-10-19). A page loads once opened; the fade covers the wait. `e2e/navigation.e2e.ts` checks that following a link doesn't reload the page.

## Layout shell (`web/src/features/site/`)
Header (wordmark, sections, account corner) and footer, applied in the root layout. Narrow screens fold the sections into a menu. The account corner and current-section highlight depend on the request, so each sits in `<Suspense>` and every shell stays static. Search lives on the Players page.

## Screenshot tests
`npm run test:ui` (part of `just check`) screenshots `/dev/ui` wide, on a phone, with the menu open and with the dialog open, and fails on any pixel change. After an intended visual change:
```
cd web && npx playwright test --update-snapshots=all
```
Review the new PNGs in `web/e2e/style-guide.e2e.ts-snapshots/` and commit them. Playwright uses the system Chrome and reuses a running dev server. Baselines are Linux renders; other platforms need their own.
