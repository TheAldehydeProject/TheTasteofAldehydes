# Prin Lomros, the fourteenth house
Date: 2026-12-08
Files touched: `houses/prin-lomros.html` (new), `lomros.js` (new), `tools/prin-lomros/pictures.py`
(new), `images/Prin-Lomros/` (new — `Strangers/`, `Prissana/`, `PRIN/`, `house-web/`, with READMEs),
`house.js`, `notes.js`, `notes-data.js`, `style.css`, `motifs.js`, `network.js`, `note-figures.js`,
`note-library/index.html`, `tools/note-library/base.json`, `tools/note-library/research/NEW7.py` (new),
`tools/note-library/catalogue.py`, `tools/note-library/rulebook.js`, `search-page.js`, `tools/seo.py`,
`sitemap.xml`, `scent-descriptions/index.html`, `houses/apoteker-tepe.html` and `houses/pineward.html`
(the footer chain), `individual-fragrances/individual-fragrances.html` (Haxan out, renumbered),
`favourites/index.html` and the `works/` essays (links re-pointed), `tools/perfumers/LEDGER.md`,
`perfumers-data.js`, `tests/prin-lomros.spec.js` (new) and the tests that counted houses and
fragrances, every page's script versions; on 2026-12-09 the owner's uploads merged in, Hayra's bottle
and the Houses view's cover (`images/Prin-Lomros/house-web/prin-lomros-cover.webp`).

## What changed

A new house page, `houses/prin-lomros.html`, for the four houses of the Thai perfumer Prin Lomros —
**Strangers Parfumerie**, **Parfum Prissana**, **PRIN** and **DeuxTrois** (coming soon) — on one page,
the fourteenth house on the Houses view. It opens on **the gate**: the window cut into four by
diagonals at 30° from the upright, each house's name written out in its band, and nothing scrolls until
one is chosen; the one chosen opens over the window and the other three recede. **The push** goes from
house to house: two big circled arrows at the middle of either side, fixed, the next house sliding in
and pushing this one out as a presentation's *push* does. **The description** is the same on all four,
and on each its own house's paragraph comes up while the others **sink under water**. Behind it, each
house on a dark ground of its own — Strangers lightest, Prissana darker, PRIN darkest, DeuxTrois a
blue grey — and **the jungle**, drawn entirely in specks.

The owner's 31 reviews are in, verbatim, with only Prin Lomros' name corrected to *Lomros* (everywhere on the site), each with the
house's own pictures; Haxan has moved here from the individual fragrances. The perfumes not yet written
about are listed at the foot of each house. **Every written perfume's notes are filed** from the
house's own pages, and the Note Library has the **47 notes** and **85 spellings** they brought: 427
notes now, every one researched from two sources at least and drawn.

## Why / key decisions

### The gate

- **Four bands, not three**, at the owner's capitals ("MAKE IT FOUR NOT THREE PARTS, MAKE THE LAST
  DEUXTROIX, BUT MAKE IT COMING SOON. LET THE DEMO COLOUR BE BLUE-ISH OR GRAYISH NOT DARK"). Each band
  is the whole window cut by a `clip-path` polygon, so the diagonals are exactly `LEAN` (30°) from the
  upright at any size, and a band's press is its own shape. DeuxTrois is a lighter blue grey, *Coming
  soon* under its name; it opens onto its paragraph and its six perfumes from the house's own site.
- **Nothing scrolls** while the gate stands: `lom-gated` on `<html>` sets `overflow: hidden`, and the
  wheel and the keys are held. A choice is the only way in (a band pressed, or its button by the keys).
- **The names are written out** in their bands as the page arrives, one band after another
  (`WRITE_FROM`), a letter at a time — the owner's "a button that writes out the name".
- **Chosen**, the band opens over the window and the others are pushed off either side, dimming
  (`choose`, `OPEN_MS`). On a phone the bands stand one above another, still leaning.
- **Four equal parts on every screen** — the owner, asked about the phone: "keep it but make sure that
  they are divided equally on all screen types". On a laptop or a phone the lines stay inside the
  window and a quarter apart, and every band is a quarter. On a near-square window (a tablet on its
  side, a desktop window near square) a line a quarter across runs off the window's edge, and the outer
  two bands came out larger than the middle two; each line is now placed where the window before it is
  exactly so many quarters of the whole (`cutsFor`: the share left of a line, averaged down the window,
  worked out exactly and found by halving).
- **Which way, by the names**: the lines 30° from the upright wherever the four names stand inside
  their bands that way at least as well as stacked; stacked where they stand better so (`shape`,
  `fitOf`, every corner of every part of a name tried against its band). So a laptop, a tablet either
  way up and a near-square window are slanted, as the owner drew it, and a tall phone stacked. (The rule
  before — stacked wherever a band would be under 40px wide at its narrow end — stacked a tablet on its
  side, where the names ran over the lines; it is kept for the moment before the names can be measured.)
  Where a band is too narrow for a name, **all four names are drawn a little smaller**, to the size the
  narrowest allows and never under three fifths (`--fit`, `FIT_LEAST`) — 0.9 on a 390 × 844 phone.
  `PrinLomros.areas()` says each band's share of the window, for the tests.

### The push

- The four houses stand side by side; only the one shown is in the page's flow. The arrows, the left and
  right keys and a sideways swipe go round the four, wrapping (`step`, `push`, `PUSH_MS`), and **each
  house keeps where you were in it**.
- **On a phone each arrow is a tab** (below 700px): a circle half off the edge of the window, no wider
  than the 24px margin the writing leaves, its chevron in the half that shows — still at the middle of
  the side, still round, and clear of every word (a 42px ring at 6px stood over the writing's edge).
- **One clock**: the gate's opening and the push are moved by `lomros.js`'s own frame — the same frame
  that draws the jungle — so the ground, the writing and the specks always stand together. A
  stylesheet transition runs on a clock of its own, and the drawing behind it trailed a frame.
- **`house.js` counts one house at a time**: told by a `house:volume` event which house is shown
  (`detail.root`, its `<section>`), the rank down the side and the reading count only its fragrances
  (`adopt`). Every other house page sends no such event and is counted as before.

### The water

- The description is written **once** in the page (`.lom-about`, each paragraph a `.lom-say` with a
  `data-for` naming its house) and copied to the head of each house by the script (`copyOfTop`). On a
  house, its paragraph is up at the surface and the others sink — blurred, dimmed, carried down a few
  pixels and rippling slowly, as if seen through water (`surface`). The first paragraph, about Prin
  Lomros himself, stays up on all four.

### The jungle

- **Particulate, not logos**, at the owner's word ("I want actual particulate elements"): light coming
  down through the canopy as shafts of floating motes, vines hanging from the top of the window, ferns
  rising from its foot, leaves falling, mist along the floor; butterflies in Strangers, fireflies in
  Prissana and more of them in PRIN, where now and then a pair of eyes opens in the ferns.
- **Lowkey, but part of the place**: the vines and the ferns swing as a house is pushed in or out and
  give way to the hand, the leaves are blown by it and lifted by the scroll, the fireflies scatter from
  it, the butterflies come to it, the eyes close and go when it comes near.
- **Cheap to draw**: a colour set once and `globalAlpha` varied, one canvas behind each house,
  nothing drawn for a house off the screen, nothing at all in a hidden tab. Quiet behind the words on a
  phone through `window.Writing`.
- image-js, which the owner offered, was not needed: the pictures' work is done once, by hand, in
  `tools/prin-lomros/pictures.py`, and nothing on the page needs an image read as it runs.

### The pictures

- `tools/prin-lomros/pictures.py` (numpy, Pillow) finds the bottle in each of the house's own bottle
  shots, stands it in the middle of a square, every bottle as tall in its square as the next, and
  **carries the photograph's own white out to the square's edge**, the last pixels feathered into it so
  no seam shows — the owner's "white extrapolated border ... make them centered". A scene is only made
  smaller. It writes `images/Prin-Lomros/<house>/<slug>.webp`, a 160px thumbnail and the scene, and the
  Houses view's picture (below).
- **The owner's own uploads** (`images/Prin lomros/`, on the default branch before this work began,
  merged into it on 2026-12-09 — the branch had started before they arrived, so the bottles were taken
  from the house's site): **Hayra's bottle** is the owner's picture (*Prissana/Hayra.jpg*, which they
  replaced on 2026-12-09 — "added a new hayra picture. fix it, then make sure its centered"), centred as
  every other bottle is and as tall in its square (`OWNER` in the tool); and **the Houses view's
  picture is their cover** — *Cover photo (MAKE SURE ITS CENTERED).png*, the house's wordmark PRIN on
  white, high in its picture — the wordmark found by its ink and stood in the exact middle of a frame's
  shape, 1032 × 1200, two thirds of its width (`cover`, `COVER_FILL`; `house-web/prin-lomros-cover.webp`).
  It was a bottle of each written house, cut out and stood together on white, until then.
  `python3 tools/prin-lomros/pictures.py --owner` remakes both from the repository alone.
- Of the owner's other uploads, most are the very photographs the page uses; the rest are the houses'
  scenes (shown under each bottle already) — and **Anatolia** and **Indigo Night**, PRIN's square glass
  bottle where the house's site gives its blue one. Those two are the owner's to choose between.

### The fragrances

- **Only the ones the owner wrote about, and Haxan**, in alphabetical order within each house
  (an accent ignored: *À la folie* first), numbered within it; their ids are counted across the whole
  page (`part-01` to `part-36`) so each has its own address. Strangers 01–12, Prissana 13–24, PRIN
  25–36.
- **The names as the house writes them** — the owner's *Manodori Manodori* is the house's *Mandodari
  Mandodari*, their *Calin D'ete* its *Câlin d'Été*. **Karuna** is Prissana's, as the house and
  Parfumo both file it. The writing is otherwise the owner's, word for word.
- **Stars** on Hayra, Ayutthaya, Chetyre, Ma Nishtana, Kheerin and Cherry Amaretto; **Hürrem Sultan**
  carries an *Information about Hurrem Sultan* fold; **Hayra's pictures** wait in a dashed box (*The
  pictures of the Hayra are still to come.*), which is where the owner's "REMIND ME TO INCLUDE THE
  PICTURE" stands.
- **Not yet written about**, at each house's foot, in a fold with the count: from Parfumo, as the
  Perfumers ledger has them, and DeuxTrois' from the house's own site.

### Haxan moves to Prin Lomros' page, and stands in Parfum Prissana

- At the owner's word ("move it from individual fragrances to the house of prin"), and then — asked,
  since the house's own shop and Fragrantica file it as Prissana's — to **Parfum Prissana** (the
  owner's answer, the same day). It is Prissana's sixth, between Gularb Matana and Hayra (`part-18`),
  and Hayra to Mandarava and PRIN's first six each moved up a number. Its pictures moved with it
  (`images/Prin-Lomros/Prissana/Haxan/`), its notes are `"prissana:18"` (it was `"individual:03"`,
  and `"prin:30"` for the day it stood in PRIN), their source *Parfum Prissana (Prin Lomros)*, and
  the individual fragrances were renumbered 01–12 behind it — Tobacolor 03, Flamenco EDP 04, French
  Riviera 05 … Ore 12 — with every link into them re-pointed in the same turn (the Fragrances table,
  the favourites, the essays, the Note Library's `HOUSES`, the Perfumers ledger).
- The description's paragraph about PRIN is the owner's and still names Haxan (*From these I
  personally adore Haxan …*); it is their words, and stands.

### The notes, and the Note Library

- **The house's own page first** for all but two: Comme un Carrousel and Lágrima Sagrada, whose
  pages name no notes, are from **Parfumo** — Fragrantica would not open from here (see Known issues).
  Every list is flat, as the house gives it; asterisks the house uses for its naturals are left off;
  a name the house mistypes or writes with a gloss is filed as the note it is and its `note` says what
  the house wrote (*Boneol* → Borneol, *Ylang Yang* → Ylang Ylang, *Ruh Khus (Vetiver)* → Ruh Khus,
  *Ghee (Butter)* → Ghee, *Dried Fruits (Prun&Cherry)* → Dried Fruits); Homa's eleven spices, which the
  house writes as one, are listed one by one; Ganja Kasturi's Patchouli, named twice, once. What the
  house says under a list about what is in it (no animal products, a synthetic animal accord,
  synthetic materials, being discontinued) is in the entry's `note`.
- **47 new notes**, each researched from two sources at least (`research/NEW7.py`), with a figure of
  its own in `note-figures.js` — Hassaku Orange, Kaffir Lime, Kumquat, Litsea Cubeba, Mandarin, Pomelo,
  Bay, Camphor, Carrot Seed, Immortelle, Bamboo, Cucumber, Ginkgo, Apple Blossom, Broom, Bullet Wood
  Flower, Camellia, Frangipani, Gorse, Heather, Hedione, Jacaranda, Narcissus, Coconut, Marian Plum,
  Celery Seed, Finger Root, Licorice, Sugandha Kokila, Jungle Pepper, Affogato, Baklava, Canelé, Crème
  Brûlée, Loukoum, Macaron, Praline, Grenadine, Red Wine, Bodhi Tree, Ebony, Rosewood, Sal Tree, Burning
  Tire, Gunpowder, Tar and Opium — and **85 spellings** on notes already there, each a variation
  explained with its sources (Thai Oud from Trat, Ruh Khus, Ambroxan …) or another spelling with no
  change (Gaiacwood, Loukhoum …).
- **`NOT_SAME`** in `catalogue.py` holds CA Perfume's cupcake and praline pages, which share a title.
- **`rulebook.js` reads a page of several houses**: a part is filed under the `data-notes` of the
  section it stands in, as `notes.js` does.
- Every new house needs a line in `HOUSES` in `network.js`; the three have one each, all pointing at
  this page, so a note's window lists the fragrances house by house.

### The Houses view

- **The fourteenth frame**, *Prin Lomros*, *Strangers Parfumerie, Parfum Prissana, PRIN and DeuxTrois*
  under it; the footer chain Apoteker Tepe → Prin Lomros → Pineward. Its motifs, resting on it at the
  front (`motifs.js`, `"prin-lomros"`): **vines** let down from the top of the window, swaying, leaves
  budding along them, the hand pushing them aside; **fiddleheads** at the foot rising and unrolling
  into fronds; **spores** drifting up — in the houses' greens, DeuxTrois' blue grey now and then.
  `HouseMotifs.jungle()` for the tests.

## How to test it

- `npm test -- tests/prin-lomros.spec.js` — the gate (four bands, DeuxTrois coming soon, nothing
  scrolling), the diagonals at 30°, four equal parts at six sizes of window with every name inside its
  band and all four one size, a choice and the push round all four with its own paragraph at the
  surface, the fragrances alphabetical with the six stars and Hürrem's fold, Haxan Prissana's and nothing
  pointing at its old place, every picture on disk and the bottles square, a notes window from each
  house, the jungle on every house, reduced motion, the page without its script, the Houses view's
  jungle, and the old misspelling of *Lomros* nowhere.
- `node tools/note-library/rulebook.js --check` and `python3 tools/note-library/catalogue.py --check`.
- By hand: open `/houses/prin-lomros.html`, choose a house, push round with the arrows, open a
  fragrance and View notes; open the Note Library and press Jungle Pepper or Gunpowder.

## Known issues / TODO

- **Hayra's pictures** — the creature's, which the owner's writing introduces ("the first pictures that
  pop up are so goofy I decided to include them ... Please enjoy this:") — are the owner's to send
  ("REMIND ME TO INCLUDE THE PICTURE"). The picture uploaded on 2026-12-09 is the bottle, and stands as
  Hayra's bottle; the dashed line in the writing stays until the creature's arrive.
- **Anatolia and Indigo Night**: the owner's uploads show PRIN's square bottle, the page the house
  site's blue one (see *The pictures*).
- **Comme un Carrousel and Lágrima Sagrada** are filed from Parfumo, not Fragrantica, which refused
  this machine; the owner's hierarchy names Fragrantica second.
- **Jungle Pepper**: the house names no plant; filed as makhwaen (*Zanthoxylum*), the Thai jungle
  pepper, and its record says so.
- **Notes filed as variations or as new notes by judgement**, each to be put to the owner: Mandarin as
  a new note (Tangerine stands apart), Coconut new beside Coconut Milk, Lotus another spelling of White
  Lotus, Kaffir Lime Leaf a variation of Kaffir Lime.
- **DeuxTrois** is a paragraph and its perfumes' names until the owner smells it.
