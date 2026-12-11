# Theory 4 — The Olfactory Response Curve, and its calculator
Date: 2026-12-11
Files touched: `works/theory-04.html` (new), `orc.js` (new), `orc-calculator.js` (new),
`tools/orc/diagrams.py` (new), `images/Theories/Theory 4/web/` (new: the appendix's copies, made by the
tool from the owner's uploads beside them), `spectrum.js` (two sounds joined by a `+`), `style.css`
(THEORY 4 — THE OLFACTORY RESPONSE CURVE, THE ORC CALCULATOR, the Menu's dimming rule), `theories/index.html`
(the fourth station), `works/theory-03.html` (its way on), `search-page.js`, `tools/seo.py`, `sitemap.xml`,
`tests/orc.spec.js` (new), `tests/structure.spec.js`, `tests/pages.spec.js`, `tests/mobile.spec.js`, every
page's script versions.

What changed: The owner's fourth theory is on the site: **frequency response curves**, from sound, made
into the **Olfactory Response Curve** (ORC) — dark on the left (negative Bright Dark units), intermediate at
0, bright on the right, Arbitrary Intensity (AI %) going up — and applied: Dior Homme Cologne against Dior
Homme Parfum, gaps, Xerjoff Naxos and Black Sea with their notes let down under the graph, the area under
the curve, and mean curves built from a note's curves (De Profundis' six). **29 diagrams**, two of them
templates that explain whatever is pointed at, one a pure tone to drag along the pitch and play; the
frequency curves play their sounds. An **appendix** holds the owner's Paint curves and four photographs of
their notes, small, opened bigger when pressed. And a **calculator** in the same page, in three sections:
1 Default (draw a curve with a mouse or a finger, pin notes on it, each with a bleed; import and export),
2 Area under the Curve (the eight areas, a custom area and its ratio to one of them, a scientific
calculator "just in case"), 3 Mean-Curve (layers drawn and labelled, kept as a stack of papers at the right
of the window and pulled out into windows of their own, averaged into a mean, taken apart in three
dimensions, measured).

## Why / key decisions

- **The writing is the owner's, as they wrote it, but for one paragraph.** They asked for the paragraph on
  the two exponential axes to be "a little polished, but show me what you write", and that one is
  polished (it said 20 dB is "10 times louder" than 10 dB; ten times the *intensity* is what a decibel
  measures — the ear hears +10 dB as about twice as loud — so it says *intense*). Everything else stands as
  they wrote it, typing slips and the sentence that stops at "If we assign “darkness” levels" included,
  as CLAUDE.md says. Their notes to me — "(show it)", "Claude, here draw…", "(calculate it)", "Write: …"
  — are not on the page: each became the diagram, the number or the caption it asked for.
- **Every diagram is written by `tools/orc/diagrams.py`, never by hand**, between `<!-- ORC name -->`
  markers, and so is every number the writing works out (`<span class="orc-num" data-orc="…">`) and the
  examples the calculator can load (between `ORC-DATA`). A diagram changed is a line changed in the tool
  and the tool run.
- **Two kinds of graph.** A *frequency response curve* is drawn on the rant's scale (20 to 20,000 Hz,
  every doubling the same width; `X0`, `X1`, `F0`, `F1` are the rant's), so `spectrum.js` — loaded here
  too, the body carrying `spectrum-page` — plays the sounds under them and draws what is heard over them.
  Its Y is in dB on the template and plain *intensity* on the illustrations, where x and 2x are drawn as
  heights the owner names. An *ORC* is BD from −8192 to 8192 along the bottom, **spaced by the cube root**
  ("my version" — the owner's picture 1 compared the logarithm, a straight line and the cube root, and
  footnote 3 says the spacing is the cube root's), AI % from 0 to 100 going up on the axis at 0, the
  thresholds −8192/−256/−32/32/256/8192 marked, the regions under it.
- **The owner's own curves are read off their Paint pictures** (`digitise`): the black cross is the axes,
  the grey line the curve, the dark boxes notes and never the curve; a median across the columns takes out
  a spike where the line runs past a box's corner (Naxos had one by its vanilla); each side of the cross is
  read as its own half of the axis (the owner drew the right a little longer); the top of the upright is
  100 %; a line lying on the axis is 0. **Black Sea** is given "some middle height to the middle of it, near
  the ylang ylang" — the drop after the ylang-ylang held at about a third, easing into the low hill on the
  bright side — and **Naxos' tobacco leaf** is moved between honey and cinnamon and tonka bean and vanilla,
  both at the owner's word. Their notes are **let down under the graph as labels**, each on a thin line
  from where it stands on the curve; Black Sea's *ambroxan* — the owner's note that the upper end above the
  myrtle and bergamot is ambroxan — is a dashed one.
- **The notes on the full template** (the owner, later that day: "add them to the template that you made
  for the ORC. it shouldnt just be lines, add the increments and stuff"): De Profundis' six notes and the
  three notes of the averaging example each stand on a whole ORC — its ticks, its BD numbers, its AI % —
  one under another (`panels`), not on bare axes.
- **Areas are measured on the graph as it is drawn**: across in the cube root of the BD (0 to 1 BD is one
  step), up in AI %, a *square unit* one of each, the trapezoid rule over 561 points. Measured in raw BD
  instead, the far ends of the axis (thousands of BD wide) would swamp the middle (−256 to 256), and the
  numbers would not be what the eye sees. The worked example is an arbitrary curve made for it, and every
  blank the owner left is filled: the selected area (−8192 to −32), the whole, the ratio, the dark-
  intermediate overlap, the absolute dark (the dark less the overlap), a note between 500 and 1000 BD, and
  a note set against the total and the absolute dark.
- **"A note that exists in the 7000-8000 region … divide that by the total dark region"**: 7000 to 8000 is
  on the bright side, and the dark region cannot hold it, so the worked example uses −8000 to −7000 and the
  caption says it is on the dark side; the owner's sentence is left as written. (Asked at the end.)
- **The mean** (`mean_of` in the tool, `ORC.meanOf` in `orc.js`, the same numbers): at each of the 561
  points from −8192 to 8192 the layers' heights are averaged, a layer at 0 there left out ("a data set of 1,
  2, 3, 4 and 0 should be averaged as (1+2+3+4)/4"). Left at that, **the mean jumped** wherever a layer began
  or ended, because the number of layers averaged changes there (from 40 alone to (40 + a sliver)/2 in one
  point); the owner, seeing it described: "smooth out any jumps". So a layer just above 0 **counts in
  proportion to its height, in full from 8 %** (`SOFT`), easing into the average, and the result is **smoothed
  over its neighbours** (a bell two points wide, six points either way, `SMOOTH`). Where every layer is
  above 8 % it is the owner's plain average before the smoothing. **It is worked out and drawn at every point
  from −8192 to 8192** ("you should have all the points calculated"), so it runs the whole width, along the
  axis where nothing is. The page says all this in **footnote 6** (added at the owner's word — their
  Limitations footnote is 7 since), and **the limitation it brings** is a paragraph of Limitations (also at
  their word: "add that limitation please").
- **The calculator stands in the same page**, as theory-03's (`calc-on`, `#calculator`, the same way in and
  back), so the field is never thrown away; a link to `#calculator` from the page itself opens it too
  (`hashchange`).
- **Each section is built once and kept.** The owner: "switching between any of these should not remove
  the date from the other ones … the info should disappear" — the second half reads as a slip for the
  first, so switching hides one and shows another and nothing is lost. (Asked at the end.)
- **Drawing**: one height for every one of the 561 points, so drawing over a stretch writes over it; the
  pointer's path filled in point by point between two moves; the canvas `touch-action: none`, so a finger
  drawing on it does not scroll the page, as a signature pad (the page scrolls anywhere else). Erase sets a
  stretch to 0; Start over clears curve and notes. **Pins**: a press with *Add note* puts one, a press on one
  moves it; its card under the graph names it, says where it stands in BD, takes it off, and carries its
  **bleed** (0 to 100: a single line out to ±0.32 of the half-width either side), drawn as a band under the
  curve and said as a range.
- **Files**: `.orc.json` (`type: "olfactory-response-curve"`, the 561 points as [BD, AI %], the notes; or
  `"olfactory-response-curves"` with layers and the mean) opens again here; `.csv` (BD, AI %) for a
  spreadsheet, and any two-column table opens too; `.png`, a picture of the graph with its notes named. A
  file of layers opened in 1 or 2 is opened as its mean.
- **Ratios are refused outside their region** — the owner's eight limits, `ORC.inside` — with a sentence
  saying why.
- **The scientific calculator reads the sum itself** (a small parser: + − × ÷ ^ ! %, brackets, sin cos tan
  and their inverses, ln log √ abs, π e Ans, 2E3, and 2π as 2 × π; degrees or radians); nothing is handed to
  the browser to run.
- **Mean-Curve**: *Add new layer* in the middle; a layer is drawn and labelled ("label note or accord"),
  *New note* keeps it and starts another, *Done* keeps it and stops. Kept layers stand at the right of the
  window as **a stack of papers**, each a little behind the next; pointed at, the pile fans out and the paper
  under the hand comes forward; pressed, it is pulled out into **a window of its own, dragged by its bar**
  (after FL Studio's plugin windows), to look at, edit (back into the editor, kept in its own place) or
  throw away. *Generate Mean Curve* under the graph; *Show constituent ORCs* beside the mean takes it apart
  into its layers along a Z axis in perspective, each named on its right, scrolled (or dragged, or the
  arrow keys) through — the wheel is the page's again at either end; *Reveal area under the curve math*
  measures the mean as section 2 does. *Load the six notes of De Profundis* puts the theory's own example in.
- **What explains itself.** The two templates: every part that can be pointed at is an `.orc-hot` with its
  `data-explain`, lit and said under the graph (a tap on a phone, the keyboard too); without the script each
  keeps a `<title>`. In the calculator, every section, tool, region and the mean say what they do in a line
  near them — and **the maths is said where it is pointed at and written out whole at the foot of the
  calculator** ("How the calculator works its numbers out": the points, the areas, a ratio, the mean), the
  owner's "explained when you hover it … and if its too long then at the bottom of the page".
- **A line of explanation keeps the height of its longest text** (`reserve`). It did not, for an hour: on a
  phone a shorter explanation under the hand moved the button the hand was on out from under it, the longer
  came back and moved it back, every frame — the Export button flickered and the De Profundis link took no
  taps. It would have done the same under a mouse.
- **Not dense** (the owner, while it was being built: "make sure the page is not dense, and that there are
  spaces in between the graphs and paragraphs"): every graph 56px above and 64px below (44/50 on a phone), a
  sum set apart, the headings well clear (`body.orc-page`, THEORY 4 IS NOT DENSE in `style.css`).
- **The appendix** — "images 2-9 … labelled … "originally drawn curves on paint". make them small and
  expandable. then also add the notes" — is the owner's eight Paint curves and the four photographs in
  `images/Theories/Theory 4/My own notes/`, each a small copy opening a large one (`web/`, made by the tool,
  the Paint ones cut to what is drawn on them), in a viewer of `orc.js`'s (arrows, Escape, the veil),
  credited *Pictures: my own*. Its viewer and the calculator's windows are on the `<body>`, so they are kept
  out of the Menu's dimming, as every such thing is (a test).
- **The Theories page** has the fourth station, with its calculator's way in on its card (`data-calc`); the
  theories go round 1 → 2 → 3 → 4 → 1 at their feet. Its line is mine: *A theory that borrows frequency
  response curves from sound to map how dark, intermediate or bright a perfume is.*
- **`tests/structure.spec.js`'s air is averaged over three places** since this round: the fourth station
  lengthened the road, and its very end happens to be a sparse arrangement of the specks nearest the eye
  (482 against a start of about 1300, where the place 100px before read 967; with three theories some
  places read 628). The regression it guards — the air emptied on the way back — reads near nothing at all
  three, so it still fails on that.

## How to test it
- `npm test -- tests/orc.spec.js`: the 29 diagrams in order, every blank filled, none of the owner's notes to
  me left, footnote 6 and the limitation; the numbers in the writing equal to `ORC.area` on the example
  curve; the mean leaving 0 out (10, 20, 30, 40, 0 → 25), every point from −8192 to 8192, and no jump left;
  the templates explaining what is pointed at; the tone dragged, moved by a semitone with a key, played and
  stopped; two bands played together; the appendix's files, alt and lazy loading, opened and stepped
  through; the overlays out of the Menu's dimming; the calculator in the same page and its three sections
  explained; drawing, drawing over, erasing, a pin and its bleed, starting over; nothing lost going between
  sections; a curve saved and opened again, a table opened, nonsense refused; the eight areas adding up, a
  region shaded, a ratio refused outside its region and given inside; the scientific calculator's sums; a
  layer kept, the stack, a window dragged and edited from, the mean, its depth scrolled, its areas, its file;
  with motion off; on a phone, no sideways scroll and a finger drawing.
- `python3 tools/orc/diagrams.py` writes the page; run it after changing a diagram or a curve, then
  `python3 tools/versions.py`.

## Known issues / TODO
- The spelling and typing slips in the owner's text are left as they wrote them; one paragraph is polished
  at their word. Asked at the end whether to fix the rest.
- The 7000–8000 example worked as −8000 to −7000 (above). Asked at the end.
- The mean's softening (8 %) and smoothing (two points) are my choice of how to "smooth out any jumps";
  footnote 6 says them, and they are two numbers at the top of `orc.js` and the tool.
- The station's line on the Theories page is mine.
