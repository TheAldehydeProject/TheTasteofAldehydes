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

## 2026-12-12 — larger diagrams, one set of region colours, gentler sounds, the mean at every BD, the calculator reworked
Files touched: `tools/orc/diagrams.py` (its drawing rewritten), `works/theory-04.html`, `orc.js`, `orc-calculator.js`,
`spectrum.js` (`soft:` and `pad:`, a scale per diagram), `essay.js` (the field's lines and specks steady), `style.css`
(THEORY 4'S DIAGRAMS, LARGER; the calculator's rail and maths dropdown; the scientific calculator's rules gone),
`chamber.js`, `motifs.js`, `contact-sheet.js` (slow frames — below), `tests/orc.spec.js`.

The owner's list, one round, and what each became:

- **The text.** Their spelling fixed ("fix the spelling otherwise"); *25 min* to read; no "80% along" (the rule's
  reading, `.essay-read`, hidden on this page); the premise no longer bold (not `essay-lead`); the subtitle
  **Frequency Response Curves**; *13 steps*; their replacement paragraph ("Generally, the Frequency Response Curves
  for sound signatures are represented in a visually acceptable manner …"), its spelling fixed; **"my version" is
  "a visually appealing intermediate"** everywhere, the calculator's maths too; *To do this, you would create another
  ORC*; the 7000–8000 example **negative**, −8000 to −7000 ("good catch"); the sum for note n moved after Diagram 23;
  the mean's one-point sum **set apart as an example** (`.orc-example-box`: *Example · for illustration only*, *An
  example of this would be:* before it and *This is only one point though, and this calculation is done at all BD
  values.* after it).
- **The diagrams, drawn again** (`tools/orc/diagrams.py`, 760 wide, the whole width of the writing — they were 640 in
  a 660px box): **the o-\* classes**, larger and brighter numbers and words; **nothing written on a line** — every
  word in a lane of its own, and a test (`no word in a diagram stands on another`) reads every pair of words in every
  diagram for an overlap (the owner's picture: *overlap* written on the dashed lines of Diagram 12). **The three regions
  the same three colours everywhere** ("make sure you're thematically consistent; especially with the intermediate dark
  and bright areas"): dark a deep indigo, intermediate the steel blue, bright ice, **the overlaps hatched in the two
  colours they share** — on the strip under every ORC's axis, in the thresholds, the areas, the calculator. A note is
  gold. Each diagram as asked:
  - 1 no hover (its hint and explanation taken off; Diagram 13 keeps them), larger;
  - 2 the pitch and the intensity well apart; the two sentences on braces beside the rows they join, +10 dB on the
    right (10 → 20 dB), +20 dB on the left (10 → 30 dB);
  - 4 **5000 Hz** at x and 2x, two whole frames; 5 **600 and 6000 Hz**; their sounds `soft:` (below);
  - 7 *They can vary in intensity, and in shape or width.* — two panels, well apart, a key of colours on each (faint
    dashed: quiet / narrow; bold blue: intense / wide), the shape panel gone;
  - 8 three whole frames, the template's faint lines, **"louder"** on every one, dotted levels at x and 2x, *where they
    overlap: louder* — **no + or =**;
  - 9 only the frequency response curve's own axis, **0 to 20,000 Hz, reflected** (−20k … 0 … 20k), a band of the
    regions' colours under it, no mirroring arcs, nothing of "through 0";
  - 10 more room between its three rulers; *Logarithmic representation*, *Linear: true distances*, *A visually
    appealing intermediate*; **every point says its number** when pointed at, focused or tapped (`.orc-node`,
    `data-value`, a tag in `orc.js`);
  - 11 larger, a brace for *one step: ×2* and one for *10% up: ten times the intensity*;
  - 12 the three bars in the regions' colours, their words beside them, the overlaps hatched behind and named under
    the axis on leaders;
  - 13 the overlaps hatched on it, its hover kept; 14–15 on the template;
  - 16–17 the pins' lines go down to the axis and on **from under its numbers and words** to the name — never across a
    word — in rows with room between them;
  - 18–24 the areas in the regions' colours (the note gold), a key of the five parts on Diagram 22;
  - 25–29 larger; 28 each note on a whole frame of its own with room for its name; 29 the mean **smoothed a little more**.
- **The mean at every whole BD** ("i actually want you to do that for all BD values, even despite the fact that the
  screen doesnt have them … while keeping error minimal"): `ORC.meanEvery` works it out at all 16,385, and `meanOf`
  at the 561 the graph is drawn through, by one rule — each layer read where it stands between its drawn points, the
  average of the ones not 0, a layer counting in proportion to its height up to **10 %** (`SOFT`, it was 8), then a
  bell **four drawn points** wide (`SMOOTH`, it was two) added up from **41 readings** across it at every BD
  (`KERNEL`), so nothing is rounded to the drawn points. The tool does the same (`mean_every`) and writes thirteen of
  De Profundis' values into the page (`meanCheck`), which a test holds the page to within 0.02 %. Footnote 6 says it.
  The calculator's export writes the mean at every BD (`meanEveryBD`).
- **The sounds** ("make the band audio not so jarring … something more palpable"): filtered noise is gone from the
  page. **`pad:LO:HI[:LEVEL]`** — a band as a soft chord: the notes of one ladder of fourths that fall in it, each a
  pair of sines a hair apart that shimmers, swelling slowly, louder in the band's middle, faded in and out gently; two
  bands that overlap share their notes, so together the shared ones are louder, as the diagram adds them.
  **`soft:F[,F][:LEVEL]`** — gentle sines, a high one let down as the ear hears it sharper. 2x is 1.41 times x's
  amplitude (twice the intensity).
- **The calculator**: the scientific calculator **taken out**; *How the calculator works its numbers out* a
  **dropdown** (`details.orc-maths`); the tools at the toolbar's left end and the files at its right end (`.orc-tools-
  gap` grows); every graph in the page's region colours with the strip under its axis and AI % up its left edge;
  **the layers in depth** each on its own axis with its increments (a tick at every doubling, the strip, AI % up its
  side, the one in front numbered), **gone through a layer at a time** — the wheel carries it and it settles on the
  nearest (`SNAP_MS`), at the first or last the page scrolls on, a mouse drags up and down and a finger sideways —
  and **the rail** on its right (`.orc-depth-rail`): a mark for every layer, the one in front lit, a bar for where you
  are, any pressed gone to.
- **The colour templates** ("just for now, create a top right selector of colour templates … slight variations"):
  `.orc-palette` at the top right — **Steel** (as it was), **Midnight**, **Slate**, **Frost**, **Dusk** — sets of the
  page's variables on `body[data-palette]`, remembered in the browser, `?palette=` on the address; the diagrams, the
  calculator (an `orc:palette` event draws it again), the field's sights and the reading rule follow. For the owner to
  choose from; the rest come out once they have. **Taken out on 2026-12-15** — the owner chose Steel (see below).
- **The particles behind the writing** ("move weirdly and choppily", `essay.js`): their lines joined fixed partners
  (`pairUp`, worked out at rest) rather than the nearest in every frame, which made lines blink on and off as specks
  passed; drawn at their true place rather than snapped to whole pixels; and faded at the window's edges
  (`EDGE_FADE`) rather than wrapped into view all at once.
- **The tests that failed now and then in a full run** — the owner: "make sure that they are fixed. not the tests, but
  make sure the errors are fixed". Three had one cause between them: **time lost on a slow frame.** The chamber
  (`chamber.js`) capped a frame at 1/20 s, so on a busy machine (a frame of 1/5 s) it ran at a quarter speed and the
  orbit swelled under a row a quarter as fast — it now makes up the rest of a slow frame in ordinary steps (up to
  0.3 s; past that it is a pause). The Houses view's motifs (`motifs.js`) counted what came due at most 64 ms a frame,
  so Qimu's staves came up at a third of their pace — now real time, up to half a second. And going to the Fragrances,
  the helix and its motifs went on drawing every frame while they faded out, taking frames from the crossing — they
  are held where they stand while they fade (`contact-sheet.js`, `motifs.js`). The three tests, three times each with
  four running at once: nine passed.
  The full run after found the same cause in two more — Prin Lomros' scroll trail (`lomros.js`) and the Note Library's
  fades (`network.js`), each fixed the same way (their reports say how) — and one real fault here: **a curve saved
  and opened again came back a little wrong at its middle**, because each point's BD was written to the thousandth
  and the three nearest 0 (±0.00037 and 0) were all written as 0. It is written to six significant figures now.

## 2026-12-14 — Intensity, Content of an ORC, the gaps drawn, footnotes 6 to 9, the calculator tidied
Files touched: `works/theory-04.html`, `tools/orc/diagrams.py`, `orc.js`, `orc-calculator.js`, `style.css` (THEORY 4
IS NOT DENSE's neighbours: `o-hint`, `o-bracket`, `.orc-parts-list`, the explanation line's reserved height, the
calculator's files bar, `.orc-mean-actions`, `.orc-reveal-box`), `tools/frequency-response/diagrams.py` and the rant's
page (its Diagram 9's labels), `tests/orc.spec.js`.

The owner's third round, taking some of the suggestions list (its numbers in brackets) and more:

- **The words** (2, 3, 4, 5, 8, 9, 10, 12): *against its pitch*; *negative* and *positive* for –ve and +ve; *it would
  now be −18000 Hz, for example*; **14 steps** between 0 and 8192 (0 to 1 is one, 8192 is 2^13) and 14 increments
  either side; **"AI" is "Intensity" everywhere** — the writing, every diagram's axis (*Intensity %*), the
  calculator's axes, its CSV header (`BD,Intensity %`) and its files' units — and after *Nothing major has changed
  here.* the owner's *The unit will be Arbitrary Intensity, or just simply Intensity (I).*; *whereas the Parfum*;
  *I know that words suffice in this case* out, and *the left by a lot; meaning they start feeling darker.*; the
  subtraction said the right way round; *and is quite close to how I would draw it, I think.* after De Profundis'
  outcome.
- **The five parts** (6): the owner's paragraph (*Notedly, some of the areas will overlap …*) and its two lists before
  Diagram 12, and **Diagram 12 bracketed above** — a bracket over each of the five parts, absolute ones on the first
  row, the overlaps on a row above with a dotted leader down, under *THE FIVE PARTS, FROM DARK TO BRIGHT*
  (`orc_thresholds`). The graph under them is as it was.
- **No words under an ORC's axis**: the *dark · intermediate · bright* under the coloured strip went from every ORC
  and from the calculator's graphs ("make sure that the dark/bright that exists below the x axis of some graphs … is
  consistent and doesnt exist there") — the strip's colours say it. The frequency curves keep *deep* and *bright*.
- **Diagram 13 does not jump**: the line that explains what is pointed at keeps the height of its longest
  explanation from the start (`reserve()` in `orc.js`, measured on load, on a resize and once the fonts are in); and
  its *Point at anything on the graph to have it explained* is **written in the diagram, just above the graph**, the
  mark before it gone.
- **Diagram 10**: *LINEAR: TRUE DISTANCES\** and its asterisk, *here, ±1 to ±512 all stand within a few pixels of 0*.
- **Dior moved towards the middle**: the Cologne from about −3 to past 6000, the Parfum from about −2600 to 3, each
  over the middle a little, the Cologne reaching further into the bright than the Parfum into the dark.
- **Content of an ORC** — a new section 04, before Application, the owner's words: an Amalfi lemon on its own
  (Diagram 14, `orc_lemon`), with an oud and a vanilla (15, `orc_three`, and **footnote 9** — the lemon is nearly a
  pure tone), a fuller curve of ten (16, `orc_fuller`, the parts faint and dashed, their sum bold), and the paragraph
  about a whole fragrance.
- **Gaps** in the owner's new words, with **the oud-centred perfume drawn as an ORC** (Diagram 19, `gap_dark`, 008's
  Diagram 9 on Theory 4's template: oud, then myrrh and labdanum, then spices — the two switched at their word, in 008
  too — no *a gap: nothing bright* written on it), then their two paragraphs.
- **The footnotes** at their word: the mean's maths is **8** (it was 6), a real footnote in Diagram 31's caption and
  where Limitations says the jumps are smoothed, and said across the axis from −8192 to 8192 — *a little less than one
  step either side*, a few BD near 0 and a few thousand near 8192 — not in pixels; **6** is the old 7 (more
  limitations to come), **at Limitations' own title**; **7** is the owner's new one (*… This isn't exactly a
  limitation, and I want to make that clear.*), at the end of its first paragraph; footnote 3 says why the cube root
  (18). **Footnote 9**, the lemon's, is numbered after them because the owner gave 6, 7 and 8 their numbers; it stands
  out of reading order (it comes first in the page) and is put to them.
- **Limitations before the Conclusion**; sections 01 to 11; **33 diagrams**.
- **The appendix** opens with *For the first notion of this theory, refer to exploration 008 in explorations and
  researches; here* (a link to the rant), and the notes' heading is *My own notes of what the axes should look like
  and how they should be rearranged*.
- **The calculator**: in every section the drawing tools stay above the graph and **import and export are below it**,
  at its right (`.orc-files`); **Add new layer** and **Generate Mean Curve** are two equal buttons side by side
  (`.orc-mean-actions`, one above the other on a phone); the *De Profundis, six layers* button is gone
  (`OrcCalc.loadExample()` keeps it for the tests); the mean section reads in order — what it is, the two buttons, how
  many layers, *The layer being drawn* (its tools, graph, files, label, New note and Done), *The mean curve* (Show
  constituent ORCs beside its name, the graph, its depth), the layers' files, and the area maths; **Reveal area under
  the curve math** opens on a movement and closes on one (`.orc-reveal-box`, its height and opacity, off with motion
  turned off); **the names in depth never touch**: placed from the front back, a name that would touch one placed is
  left out — the rail on the right names every one (`depth.nameBoxes` for the tests).
- **The full run** (697): two tests of other pages ran out of time, every check in them holding — the Houses view's
  motifs for each of fourteen houses (about 4.5 s of waiting each) and Prin Lomros' title through six house changes
  (1.5 s each, as designed) — and were given time limits that fit their waits (`tests/contact-sheet.spec.js`,
  `tests/prin-lomros.spec.js`).

## 2026-12-15 — titles off, Diagram 2 in two, the whole area's diagram gone, the example in the owner's words
Files touched: `tools/orc/diagrams.py`, `works/theory-04.html`, `style.css` (the figures' margins, `o-halo`, `orc-pinned`,
the example's list), `tests/orc.spec.js`.

- **The example** is the owner's own text (*If we decide to calculate the average at BD −144, for example …*), its
  spelling fixed, the three readings as a list and the mean as a sum; *Example · for illustration only* off. Its numbers
  are still the tool's (`mean-u-bd`, `mean-vanilla`, `mean-vanilla-n` …), read off the mean diagram.
- **The mean diagram (31)** names nothing and reads nothing beside its line ("remove everything in image 1 (and also
  the iris and bergamot labels of the other peaks too)"), and its yellow dots taken off too ("please remove the yellow
  dots in diagram 31"): the three curves, the line at −144 and the mean's one dot on it.
- **No title over a single graph** ("remove the titles of the graphs such as 'THE DARK–INTERMEDIATE OVERLAP' and
  'BRIGHT DARK UNITS ALONG · ARBITRARY INTENSITY UP'"): the reflection, the axes, the five parts' heading, the lemon,
  the three, the fuller curve, the oud-centred perfume, every area diagram, the mean and De Profundis' mean — what each
  was is its `aria-label` now (`labelled` and `auc_graph` take a `label`, not a title; `labelled` had been passing its
  title as the label, in capitals, until then). **Kept**: the names of the panels in a diagram of several (Diagram 8's
  rows, Diagram 9's, the 5000 Hz pair, the three rulers, the layers' names), since they tell its parts apart.
- **Diagram 2 is two diagrams** ("make image 4 two separate diagrams"): the pitch (`frc_pitch`, Diagram 2) after the
  paragraph's first half and the intensity (`frc_intensity`, Diagram 3) after its second, the paragraph split between
  them, its words unchanged.
- **The whole area's diagram (23) is gone** ("remove diagram 23 whole"); the sentence before it stays.
- **Diagram 8's rows** say *THE INTENSITY CHANGING* and *THE SHAPE OR WIDTH CHANGING*.
- **Diagram 11 (the three rulers)** has room ("make diagram 10 more spacious"): 190 between the rulers (130), the dots
  smaller, the numbers and the asterisk further off.
- **Diagram 13 (the thresholds)**: *(Total) Dark*, *(Total) Intermediate*, *(Total) Bright*, no steps counted, no heading.
- **Naxos and Black Sea (21, 22)**: every note's line unbroken from the curve to its name ("make sure that you can see
  at least some part of the notes lines and make them somewhat continuous. if you can make the X axis semi-opaque"),
  drawn over the strip — at half its strength in these two (`orc-pinned`) — and behind the axis's numbers, each on a
  little of the page's own ground (`o-halo`, `bd_numbers`).
- **More room round every diagram**: 76px above and 84 below on a computer (56 and 64), 56 and 64 on a phone, the example
  box 64 and 76.
- Diagrams are renumbered (2 → 2 and 3, the rest one on to 22, then as they were); 33 still.
- **Later the same day** ("Put the part above outside of a box"; "remove diagram 29. I want it gone"): **the example
  is the page's own writing**, out of its box (`.orc-example-box` and its kicker's, list's and writing's styles out of
  the stylesheet), its list and sum as the page's others are; and **the empty ORC with its label box** (`mean_blank`,
  Diagram 29, and its `.orc-label-box` and `.orc-label-line` styles) is out of the tool and the page. **32 diagrams**;
  the mean diagram is Diagram 30.

## 2026-12-15 — the colour templates taken out, the page Steel

The owner: "Finally remove the colour thing from the top right. Keep it on steel." The chooser at the top right
(`.orc-palette`, `window.OrcPalette`) is out of `orc.js`, and the other four sets of colours (Midnight, Slate, Frost,
Dusk, `body.orc-page[data-palette=…]`) and the chooser's styles out of `style.css`; the `orc:palette` event and its
two listeners (the field's sights in `essay.js`, the calculator's graphs in `orc-calculator.js`) went with them, the
colours still read off the page's variables, which are Steel's. `?palette=` on the address and a choice the browser
remembers from the trial (`orc-palette`) change nothing. A test says so (`tests/orc.spec.js`).

## How to test it
- `npm test -- tests/orc.spec.js`: the 32 diagrams in order, no title over a single graph, Diagram 2 in two, the
  thresholds' *(Total)* labels, Naxos' and Black Sea's lines unbroken, the mean diagram unlabelled, the example in the
  owner's words, every blank filled, none of the owner's notes to
  me left, the third round's words (no *AI*, 14 steps, the five parts, Content of an ORC before Application,
  Limitations before the Conclusion), the nine footnotes in their places (8 the mean's, not in pixels; 6 at
  Limitations' title; 7 the owner's), Diagram 12's five brackets, the appendix's link to 008; the numbers in the writing equal to `ORC.area` on the example
  curve; the mean leaving 0 out (10, 20, 30, 40, 0 → 25), at every whole BD from −8192 to 8192 and agreeing with the tool's,
  and no jump left; Diagram 13 explaining what is pointed at, Diagram 1 not, Diagram 10's points saying their numbers;
  no word in a diagram over another; no colour templates, the page Steel whatever the address or the browser remembers; the tone dragged, moved by a semitone with a key, played and
  stopped; the 5000, 600 and 6000 Hz sounds, no filtered noise, two pads played together; the appendix's files, alt and lazy loading, opened and stepped
  through; the overlays out of the Menu's dimming; the calculator in the same page and its three sections
  explained; drawing, drawing over, erasing, a pin and its bleed, starting over; nothing lost going between
  sections; a curve saved and opened again, a table opened, nonsense refused; the eight areas adding up, a
  region shaded, a ratio refused outside its region and given inside; no scientific calculator, the maths a dropdown,
  the drawing tools above the graph and the files below it; the two buttons of the mean equal, fourteen layers' names
  in depth never touching, the area maths opening and closing on a movement; a layer kept, the stack, a window dragged and edited from, the mean, its depth gone through a
  layer at a time and its rail, its areas, its file with the mean at every BD;
  with motion off; on a phone, no sideways scroll and a finger drawing.
- `python3 tools/orc/diagrams.py` writes the page; run it after changing a diagram or a curve, then
  `python3 tools/versions.py`.

## Known issues / TODO
- The owner's spelling is fixed at their word (2026-12-12); the −8000 to −7000 example is theirs now ("good catch").
- The mean's softening (10 %) and smoothing (a bell four drawn points wide) are my choice of how to "smooth out any
  jumps"; footnote 6 says them, and they are numbers at the top of `orc.js` and the tool.
- Two of the owner's lines this round stopped mid-sentence ("diagram 12 … also dont make them"; "in diagram 13 also
  represent the overlap with the"): read as *don't let them overlap* and *the overlaps hatched on it*, and put to them.
- The station's line on the Theories page is mine.
- Footnote 9 (the lemon's, 2026-12-14) stands first in the page and last in the list, because the owner numbered
  6, 7 and 8 themselves; put to them.
