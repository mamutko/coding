# jmath

A plain HTML website for sharing worked solutions to math problems with Julia.
Every problem gets its own page with the problem statement, an explained
solution and, optionally, a list of caveats.

The site is a single self-contained `index.html` (vanilla JavaScript, inline
CSS). Math is written in LaTeX and rendered in the browser by
[KaTeX](https://katex.org/) 0.16.11 loaded from jsDelivr (`katex.min.css`,
`katex.min.js` and the `auto-render` extension). Pictures used by a page live in
`images/`.

## Problem data

All problems are kept in the `PROBLEMS` array at the top of the script, in the
order they are navigated. Each entry has:

- `id` — a short slug that is the problem's URL (e.g. `ch7-24`: chapter 7,
  problem 24)
- `title` — shown in the nav bar, the page heading and the browser tab
- `source` — a small line above the heading saying where the problem comes from
- `statement` — HTML of the problem statement
- `solution` — HTML of the explained solution, normally split into numbered
  `<h3>` steps, ending with a green `.answer` box that states the answer
- `caveats` — optional list of `{ title, body }` (HTML) entries

The HTML strings are `String.raw` template literals so LaTeX backslashes stay
intact. Inline math goes between `\(` and `\)`, display math between `\[` and
`\]`; `.math-block` divs wrap display math so wide formulas scroll sideways on
narrow screens.

To add a problem, append an entry to `PROBLEMS` (and put any pictures in
`images/`).

## Navigation and links

- A sticky nav bar at the top of the page holds the "jmath" brand link (goes to
  the first problem), a ← previous button, the current problem's title with its
  position (e.g. `1 / 3`), and a → next button. The buttons are disabled on the
  first / last problem. The left and right arrow keys do the same.
- Each problem is addressed by the URL hash, so a direct link to a problem is
  `index.html#<id>`, e.g.
  `https://mamutko.github.io/coding/martin/jmath-01/#ch7-24`. No hash shows the
  first problem; an unknown id shows a "Problem not found" message with a link
  to the first problem. Moving between problems changes the hash, so the
  browser's back/forward buttons work too.

## Problem page

Each page shows, top to bottom:

1. the source line and the title,
2. **Problem** — the statement in a white box with a blue left border,
3. **Solution** — the explained, step-by-step solution and the answer box,
4. **Caveats** (only if the problem has any) — a list of attempts that went
   wrong, each explaining where the mistake was. Every caveat is a `<details>`
   element and is **collapsed by default**; its summary line names the mistake
   and clicking it expands the explanation.

The look is a light "paper" theme: serif body text, a max content width of
760 px, system-font headings for the nav and section labels.

## Problems

### ch7-24 — Rattlesnake masses

Chapter 7 (Systems of Linear Equations), problem 24: 45 female and 100 male
rattlesnakes, overall mean 194 g, males' mean 37.7 g greater than females'.
The solution sets up \(m = f + 37.7\) and the weighted mean
\((45f + 100m)/145 = 194\), substitutes, and gets males **205.7 g**, females
**168.0 g**, with a check. One caveat: the first attempt (photo of the notebook
in `images/ch7-24-notebook.jpg`) subtracted 1696.5 instead of adding it when
moving it across the equals sign (`26433.5 = 145m` instead of
`29826.5 = 145m`), giving 182.3 g, and how plugging the answer back in would
have caught it.
