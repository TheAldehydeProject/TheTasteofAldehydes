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
and the Houses view's cover (`images/Prin-Lomros/house-web/prin-lomros-cover.webp`); later on 2026-12-09
**the morph and the new jungle** — `lomros.js` (rewritten: the morph, the jungle down the page),
`lomros-shapes.js` (new, written by `tools/prin-lomros/jungle.mjs`, new, with image-js — `package.json`),
`style.css`, `house.js` (the viewer) — and **the pictures in the writing** (the Hayra's and Eshu's,
`images/Prin-Lomros/Prissana/hayra-creature-*`, `images/Prin-Lomros/PRIN/eshu-mcqueen-*`, made by
`pictures.py --owner`), `tests/prin-lomros.spec.js`, and `tests/apoteker-tepe.spec.js` (image-js is in
`package.json` again, for this tool alone; that test had kept it out since Apoteker Tepe's mountain went);
and later still on 2026-12-09 **a jungle that makes sense** — `lomros.js` (the canopy, the trees and
the floor; each thing answering the hand in its own way, the hand pushing nothing; the title still
through a house change), `lomros-shapes.js` and `tools/prin-lomros/jungle.mjs` (the eye out, water in),
`style.css` (the floor's room; the head not rising again), `tests/prin-lomros.spec.js`; and on 2026-12-10
**the jungle's own movement, ferns with their fronds, the flowers on the floor, yellow fireflies, the
boughs and limbs, the moon, the water** — `lomros.js`, `nav.js` (`window.Writing.sampler`, and a cheaper
`lay`), `tests/prin-lomros.spec.js`.

## What changed

A new house page, `houses/prin-lomros.html`, for the four houses of the Thai perfumer Prin Lomros —
**Strangers Parfumerie**, **Parfum Prissana**, **PRIN** and **DeuxTrois** (coming soon) — on one page,
the fourteenth house on the Houses view. It opens on **the gate**: the window cut into four by
diagonals at 30° from the upright, each house's name written out in its band, and nothing scrolls until
one is chosen; the one chosen opens over the window and the other three recede. **The morph** goes from
house to house (2026-12-09; it was **the push**, a presentation's slide, until then): two big circled
arrows at the middle of either side, fixed, and the house left **sinks under water** where it stands as
the next **surfaces** in its place, the jungle's particles carried on a current from the one house's
places to the other's. **The description** is the same on all four, and on each its own house's
paragraph comes up while the others **sink under water**. Behind it, each house on a dark ground of its
own — Strangers lightest, Prissana darker, PRIN darkest, DeuxTrois a blue grey — and **the jungle**, all
particles, standing **down the whole page** at three depths so that scrolling goes down through it —
**the canopy and its sky** at the head of the page, **the trees** down it with everything that hangs
hung from something, **the floor** at its foot with its ferns, mushrooms, mud and water — **darker
house by house** (day and flowers; moss, webs and the first fireflies; two trunks, many fireflies and
deep mud), **moving of itself only gently** — yellow fireflies, a breeze, leaves falling, a butterfly
opening its wings now and then (since 2026-12-10; it was still but for the fireflies) — the hand a light
that pushes nothing and **each thing it is on answering in its own way**.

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

### The morph (the push until 2026-12-09)

- The four houses stand side by side; only the one shown is in the page's flow. The arrows, the left and
  right keys and a sideways swipe go round the four, wrapping (`step`, `morph`, `MORPH_MS`, 1.5s), and
  **each house keeps where you were in it**.
- **A morph, not a wipe** (2026-12-09 — the owner: "no longer should it be a wipe, but rather a morph,
  and let it include the water effect that was done using the text"). Nothing slides: the house left
  **sinks where it stands** as a sunk paragraph of the description does — blurring, losing its colour,
  fading, going down a little and swaying — over the first three fifths; the next **surfaces** out of
  the same water from a third of the way (`underWater`, `placeMorph`), so for a moment both are under it.
  The grounds dissolve into each other, and the fixed chrome takes the new house's colours half way. The
  jungle morphs with it: every particle seen of the house left is paired with one of the next house's
  as it will be seen (both put in a Morton order, which keeps neighbours together, so each goes a short
  way), and carried to it on a current — swung out and down a little mid-way, each setting off at a
  moment of its own (`pairUp`, `drawMorph`, `MORPH_SPREAD`). Where one house has more particles than the
  other, some split or merge, their strength shared so the light stays the same.
- It was **the push** until 2026-12-09: the next house sliding in from one side and pushing this one out
  of the other, as a presentation's *push* does (`push`, `placePush`, `PUSH_MS`), with the vines and ferns
  swinging as it moved. None of that is in the code.
- **On a phone each arrow is a tab** (below 700px): a circle half off the edge of the window, no wider
  than the 24px margin the writing leaves, its chevron in the half that shows — still at the middle of
  the side, still round, and clear of every word (a 42px ring at 6px stood over the writing's edge).
- **One clock**: the gate's opening and the morph are moved by `lomros.js`'s own frame — the same frame
  that draws the jungle — so the ground, the writing and the particles always stand together. A
  stylesheet transition runs on a clock of its own, and the drawing behind it trailed a frame.
- **`house.js` counts one house at a time**: told by a `house:volume` event which house is shown
  (`detail.root`, its `<section>`), the rank down the side and the reading count only its fragrances
  (`adopt`). Every other house page sends no such event and is counted as before.

### Nothing of the head moves when a house changes

The owner (2026-12-09, later): "when you switch between the prin lomros houses, you get the title to
flash and move in a weird way. try to make it as seamless as possible i want you to try and recreate the
issue and fix it. keep recreating and fixing until nothing actually moves." Recreated by watching the
title, the kicker, the return button, the description and the house's heading frame by frame through a
morph and for two seconds after, on a laptop and a phone, at the top and scrolled, both ways:

- **The title jumped 14px down at landing and slid back over most of a second.** Every house page's head
  rises as the page arrives (`house-rise`, the way in), and here the head is handed from house to house
  (`top` moved into the house shown) — so the animation ran again each time it was moved, after the house
  had landed. Here the gate is the way in: `body.human-page.lomros-page.lom-laid .human-head.lom-head` has
  no animation (a plainer selector lost to the way in's own).
- **The description settled after landing** — its paragraphs sank and surfaced in the 0.9s after, from
  the house left's state to the new one's. The arriving house's copy is put in its new state as the
  morph starts, so it surfaces already as it will stand (`surface(box, key, true)` in `morph`), and the
  real one is set without its transition when it is handed over (`land(to, 0, true)`).
- **The fragrances in view rose in after landing** (the way in's `arrived`, as they came into view):
  the arriving house's parts in view are brought up at once as the morph starts, without their
  transition (`lom-instant`), and the head's own `.human-rises` are marked arrived once at the start.
- Checked: from the morph's last frame to the first after it, and for two seconds after, nothing of the
  head, the description, the house's heading or the parts in view moves by a pixel or changes its
  opacity, colour or transform — eight changes on a laptop and eight on a phone. A test keeps it.

### The water

- The description is written **once** in the page (`.lom-about`, each paragraph a `.lom-say` with a
  `data-for` naming its house) and copied to the head of each house by the script (`copyOfTop`). On a
  house, its paragraph is up at the surface and the others sink — blurred, dimmed, carried down a few
  pixels and rippling slowly, as if seen through water (`surface`). The first paragraph, about Prin
  Lomros himself, stays up on all four.

### The jungle

**Its own movement, and the graphics fixed (2026-12-10).** The owner: "fix the graphics please, make
sure that the flowers are on the floor, and that the ferns have their own fronds and all. also add
fireflies (yellow). i also want some spontaneous movements. please make the transition into the branches
more smooth. also move the moon from behind a tree. make the ripples in the water less regular and more
like actual water please. otherwise keep them."

- **The flowers on the floor, and nowhere else.** None on a vine or at a bough's end any more (`vine`
  takes no flower; `fillTile` puts none on the trees); on the floor they grow **in twos and threes, each
  on its stem down to the soil** (`buildFloor`: `flower(b, x, ground − h, z, h)` — the stems stopped
  short of the ground before), among the grass, **half open** at rest and opening all the way under the
  hand (`0.4 + 0.6 × eff`), their heads nodding in the air. Strangers eleven, Prissana three at dusk
  (`CAST[].floor.flowers`), PRIN none; Strangers' butterfly settles **on a flower**.
- **Ferns with their own fronds** (`fern`, `fiddlehead`, built here, no longer a stamp of image-js's fern
  shape): a clump of five to eight fronds out of one crown, each **a stem (the rachis) arching up and
  over**, its **leaflets in pairs** — small at its foot, longest a third of the way up, tapering to the
  tip, swept forward and drooping a little — each leaflet **notched into lobes**; in most clumps one frond
  still curled, **a fiddlehead**, a short stem rolled into a spiral. 80 to 165px (×0.7 on a phone), a
  little over a thousand specks each; they shake under the hand, the tips most, and nod in the air.
- **Yellow fireflies, in every house**: their colour (`INKS[].GLOW`) a warm yellow in all three — it
  was a pale lime in Prissana and PRIN — a little larger; **a few in Strangers** now (`CAST.flies` 1.2 a
  stretch of page), more in Prissana, most in PRIN, and **low over every floor** (`floor.flies`).
- **Movement of its own** — gentle, and **on the air's own clock** (`airClock`, with `gust`, how strong
  the breeze is, rising and falling of itself), which runs only while the page is seen: **a breeze**
  through the vines, lianas and moss (a slow sway from where each hangs), the canopy's and the boughs'
  leaves (a flutter), the ferns (a nod, the tips most) and the grass (a wave across it); a web breathing
  in it; the stars and the moon twinkling; **leaves falling** of themselves (`fallingLeaf`, a group
  `R.FALL` the hand does not stop: let go high up, drifting down two to five hundred pixels, swinging and
  turning over, coming and going at either end — Strangers the most, PRIN the fewest); **a butterfly
  opening its wings** every nine to fifteen seconds for two (`selfFlap`); PRIN's glowing caps breathing;
  the water's slow swell and its glints drifting. Every one of these is worked out from `airClock` alone,
  so **a tab come back to finds everything where it was** — hidden, the clock stops and nothing is
  drawn — and with reduced motion none of it moves (the falling leaves are not drawn). While only the air
  moves (no hand, no scroll, no morph) a frame is drawn **about thirty times a second** (`airOnly` in
  `tick`), smooth for what moves that slowly and half the work. `PrinLomros.freeze(true)` holds both
  clocks still, for the tests.
- **A smoother join into the branches.** **A bough** (`bough`) now leaves its trunk **in a collar** — as
  wide as a quarter of the trunk where it leaves (`collar`), flaring into the bark and narrowing over the
  first twenty-odd pixels — heading **up out of the trunk and levelling**, then thinning and drooping to
  its tip; both its edges a line of specks, its upper edge brighter, its inside filled thinly. It was
  three straight lines of specks pushed out of the trunk's side. And **at the head of the page each trunk
  parts into limbs** (`limb`): under the canopy, at its **crown**, the trunk's body thins out over 70px
  and two or three limbs (two on a far tree) go up and out from it into the leaves in a gentle S, each a
  third as wide as the trunk where it parts and thinning to a twig, leaves at the near ones' tips. The
  trunks ran straight up into the sky until then.
- **The moon out from behind the tree**: it stood in the right margin, where PRIN's right-hand trunk
  stands. It is **high in the open sky over the right of the writing's column** now (`moonOf`: 84px in
  from the column's edge on a wide window, three fifths across on a narrow one), clear of every tree and
  limb, in its gap in the canopy, and **never quieted** by the writing (its specks a kind of their own,
  `K.MOON`) — it stands over no words. **The two far trees stood in one place** in PRIN (both at the
  left, the one drawn over the other); one stands each side now (`layoutFor`).
- **The water like water** (`R.RIPPLE`): where the hand is on it **a ring is let fall**, and another each
  time it has moved on a little or lingered (`drops`, up to eight); each **spreads** (58px a second, its
  own speed), **wobbles out of round** (three waves round its rim, turning as it goes), carries **a short
  train of ripples** and **dies away by itself** over three seconds — rings crossing where the hand has
  moved. It was one perfect ring round the hand, always the same, while the hand was there.
- **On a phone, cheaper**: a speck's quiet behind the words was asked of `window.Writing.under` for
  every speck, which read the window's size and scroll and made a string each time — 15 to 30ms a frame on
  a phone's width. `Writing.sampler()` (new in `nav.js`) lays the squares once a frame and hands back a
  function that reads them; 2 to 4ms now. (`Writing.lay` keeps what it was laid for as numbers, not a
  string, for every page.)
- **Kept as they were**, at the owner's "otherwise keep them": the colours, the canopy, the trees' bark,
  vines, moss, webs, mushrooms, roots, grass and mud, and every answer to the hand.

**A jungle that makes sense (2026-12-09, later).** The owner: "the colours are good but they dont
really make sense. I want you to connect the vines to something, (side of page, tree bark etc). feel
free to also add water, some moving fireflies, etc. the flowers were a nice touch in the first, the eyes
were a bad touch in the third. the mushrooms should also be on the floor and not randomly on trees. you
can also add mosses, and ferns (ferns to the bottom) for the upper parts of thre tree, vines, branches,
even parts of the sky maybe ... for the effect of the cursor, it being a light is a good idea, but it
shouldnt move the particles away from it. the way the mushrooms reacted was the best thing yet, so can
you come up with a similar reaction (but different for each of the elements involved)? ... the ferns,
they can shake, the spider web it can shimmer or something, hovering the fireflies turns them off,
etc." The colours (`INKS`) are kept; what changed is where things stand and how they answer.

- **Read down the page as a forest is read up from its floor.** **The canopy** at the head of the page
  (`canopy`, `CANOPY`, 430px): on the far depth **the sky** through the leaves — day's light motes in
  Strangers, dusk's glow and first stars in Prissana, night's stars and **a crescent moon** in PRIN, in a
  gap the leaves leave for it (`moonOf`); on the middle depth **clusters of leaves**, thick in the margins
  and thin over the writing so the sky shows there, with **vines let down from them**. **The trees** down
  the page (`fillTile`, `layoutFor`): trunks of bark the page's height — Strangers one slim tree on the
  right and a far one, Prissana a trunk and a far one, PRIN two and two far — each with **its outline and
  its furrows** drawn as lines of specks, wandering a little, the furrows broken into plates and lit from
  the left (a function of where they are down the page, so a trunk runs on unbroken from tile to tile;
  until then a trunk was a stipple of the bark's tile alone and read as a column of dust); **boughs**
  off the trunks and off the page's edges where no tree stands; and **everything that hangs hung from
  something** — a vine from a bough or the canopy, a liana from a bough's end to the window's edge, moss
  from a branch, a web strung in the fork of a bough and its trunk, a flower on a vine or a bough's end, a
  butterfly settled on a bough. Nothing floats: the loose leaves held in the air, the mid-page banks of
  mud and ferns, the mushrooms on the trees and **the eyes** are gone (the eye's shape out of
  `jungle.mjs` and `lomros-shapes.js`). (A flower on a vine or a bough's end, until 2026-12-10.)
  **The floor** at the foot (`buildFloor`): a meadow, mud or deep
  mud, its wet rims glinting; **its water** — a stream in Strangers, a pond in Prissana, a black pool in
  PRIN, an oval of image-js's water tile (`water()` in `jungle.mjs`: sine bands bent by noise, blurred,
  their edges found by Canny); **roots** off the near trunks' feet, moss at them, grass, **the ferns** —
  at the bottom, mostly in the margins — **the mushrooms**, at the trees' feet and among the ferns, and in
  Strangers flowers and a butterfly; fallen leaves lying. **Nothing of the trees goes on under the
  ground** (cut where the floor's ground line stands, in `gather`).
- **The floor's room**: the page's foot is given 250px below the last line (190 on a phone,
  `.human-foot`'s margin while laid out), and the floor stands in it; the quiet over the writing stops
  where the writing stops (`writingEnd`, `quietAt`), so the floor is at full strength under the last
  line. It stood behind the credit and the foot's links, quieted to a fifth, until then.
- **Only the fireflies move of themselves** (until 2026-12-10, above) — "some moving fireflies" — slowly, each on a path of its own
  (`flyX`, `flyY`, Lissajous-like drift about where it was put, blinking), on **their own time**
  (`flyClock`), which runs only while the page is seen: hidden behind another tab it stops, and come back
  to they go on from where they were. The page draws frames only while one is on the window; Strangers,
  which has none, draws nothing left alone.
- **The hand is a light and pushes nothing** (`give`, `REACH`, `SPRING`, `DAMP` are out of the code):
  what is near it is lit (`LAMP`, by `HOUSE[].lamp`), and **the thing it is on answers in its own way**
  — every thing a group (`group`, its box worked out as it is built) with a reaction (`R`), coming up
  under the hand at a rate of its own and dying away after it (`R_RATE`, `stepTile`): a **flower blooms**
  and a **mushroom spreads its cap and glows** (as the mushrooms did, the owner's favourite), a
  **butterfly** opens and beats its wings, a **fern shakes**, the **canopy's leaves tremble**, a **vine,
  liana or moss sways** from where it hangs, a **web shimmers** (a light running out along its threads),
  a **firefly goes out** and comes back once the hand has gone, **water ripples** out from the hand,
  **wet mud and moss glint** with dew, a **root's light runs along it**, **grass rustles** in a wave,
  **the stars and the moon twinkle**. `PrinLomros.where(name)` says where one of a kind stands, for the
  tests.

**Rebuilt on 2026-12-09.** The owner: "I also want stuff to move less spontaneously. now when you
switch everything jungle related starts moving randomly, and it doesnt make sense. i want the movements
to be strictly if you hover. additionally, i want them to change with scrolling, so it should not be
fixed elements on the page as you scroll. i want it to be continious. i would also like you to add
darker and darker elements in theme going from strangers to prissana to prin; where you start adding
bark for example, and fireflies and mud maybe etc. i alsow ant you to use image.js and other particle
engines you can find. work with particles, and if there will be particles make them morph. also make
sure that when you click on the tab after being on another the elements dont move."

- **A world down the whole page.** Each house's jungle stands in the page itself at three depths
  (`LAYERS`, carried by 0.55, 0.8 and all of the scroll): the nearest goes with the writing exactly, the
  farther ones slower, so going down the page is going down through the jungle and it goes on as long as
  the page does. It is made **a tile at a time** (`TILE`, 900px of a depth's page) as the scroll comes to
  it, each tile the same every time it is made — seeded by its house, depth and place (`seedFor`,
  `fillTile`) — and **the floor** stands at the foot of the page (`buildFloor`, `placeFloor`, moved by a
  `ResizeObserver` when the page grows): a meadow of grass blades with flowers and butterflies in
  Strangers, mud in Prissana, deep mud with wet rims, roots, mushrooms and eyes in PRIN. It was a scene
  fixed to the window, built for its size, everything in it moving of itself, until then.
- **Nothing moves of itself** (but the fireflies, since the round above). No wind, no falling, no
  wandering: what is drawn stands where it was put until the hand or the scroll moves it. **The hand**
  (as it was until the round above): things near it gave way and sprang back (`give`, `REACH`, `SPRING`,
  `DAMP`, gone); its light reveals what is dark (`LAMP`, by `HOUSE[].lamp` — a
  little in Strangers, most in PRIN, where the bark comes up out of the dark under it and the webs glint);
  and **what can morph does**: a bud opens into its flower, a butterfly opens its wings and beats them
  only while the hand stays, a mushroom spreads its cap (glowing in PRIN), and a pair of eyes opens in
  the dark as the hand comes and shuts again if it comes too close (`bloom`, `groups`, `stepTile`).
  **The scroll**: what hangs — vines, moss — trails a little behind a quick scroll and settles (`lag`).
  Whatever the hand set moving that goes off the window goes on coming to rest there (`settling`), so
  nothing is found still moving when it is scrolled back to.
- **A frame is drawn only when something has changed** — the hand, the scroll, a morph, the gate,
  something settling. Left alone, the page draws nothing at all (`busy` in `tick`).
- **A tab left and come back to finds it as it was**: hidden, everything is put at rest at once, unseen
  (`rest`, on `visibilitychange`), and the clock starts again from nothing. (The old jungle carried on
  while the tab was away — nav.js keeps a page's frames going — and was seen settling on return.)
- **Darker house by house** (`CAST`, `INKS`) — as it first was, before the round above put everything
  on its canopy, trees and floor: **Strangers** in daylight — shafts of sun full of motes
  (each a band leaning down the whole page), vines on boughs from the window's edge, loose leaves held in
  the air as if in water, ferns, flowers and butterflies; **Prissana** at dusk — a trunk of bark down its
  left margin and a far one, boughs with moss, roots, banks of mud with ferns and mushrooms, the first
  fireflies; **PRIN** at night — two trunks and two far ones, webs, more roots and moss, a bank of deep
  mud in every tile with its wet rims, many fireflies, and eyes. DeuxTrois, coming soon, a squared ground
  and a few motes.
- **The shapes are image-js's** (`tools/prin-lomros/jungle.mjs` → `lomros-shapes.js`): each is drawn and
  processed as an image — polygons and lines painted, blurred, its edges found (Sobel for the bark's
  fissures, Canny for outlines and the mud's wet rims), thresholded (the mud's puddles) — and particles
  sampled off what is left, more where it is brighter, never two nearer than a spacing of their own. The
  bark and the mud are tiles whose noise wraps, so a trunk runs the whole page and the floor its whole
  width with no seam. **The morphs are pairs** of the same count, each half put in order round its own
  middle so a petal folds into the bud beside it: the flower, the butterfly, the mushroom (and the eye,
  until the round above).
- **The drawing is three.js's particles** (`Points` with a small shader of our own, fetched from the same
  address as the home page's three.js, `THREE_SRC`): the specks laid over what is behind them, the glows
  (fireflies, the moon's brightest specks, PRIN's mushrooms) added to it. Each frame what is near enough to be seen is
  worked out on the processor (`gather` into a `Sink`) and handed to whichever draws; **until three.js has
  come, and wherever it cannot draw** (no graphics card, a shader that will not compile, the card taken
  away), the same particles on a plain canvas, squares and soft sprites (`draw2d`). `?gl=off` keeps the
  plain canvas. `data-engine` on `.lom-jungle-box` says which. The drawing buffer is kept between frames
  (`preserveDrawingBuffer`), as a frame is drawn only when something changes.
- **The canvases stand in the page**, not on the window: a box over the whole body
  (`.lom-jungle-box`, the body `position: relative` and at least the window's height, or its own
  overflow clips the box on the gate), the canvases laid where the page was scrolled when they were drawn
  (`laidAt`), so between two frames they go with the page and the nearest depth never trails the writing.
- **On the gate** each band shows its house's jungle at the top of its page, the particles outside its
  outline left out (`edgesOf`, `inside`), the band under the hand a little brighter.
- **Quiet over the writing** as before (`quietAt`, `QUIET` over the 940px column), and behind the words
  on a phone through `window.Writing`.
- **What was wrong and is gone**: the scene built for the window and fixed to it; every autonomous
  movement — the vines' rope swinging in a wind and with the push, the motes drifting, the leaves falling,
  the fireflies wandering, the butterflies fluttering about, the eyes opening on a timer, the mist
  drifting (`stepScene`, `drawScene`, `GRAVITY`, `LINK`); and image-js "not needed" — it makes every
  shape now.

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
- **The pictures in the writing** (2026-12-09, the owner's uploads in `images/Prin lomros/Prissana/Hayra/`
  and `images/Prin lomros/PRIN/Eshu/`): **the Hayra** — the two the owner chose, a red statue (Wikimedia
  Commons) and two gold ones on a temple's steps (The People) — where the writing says *Please enjoy
  this:*, and **Alexander McQueen's Eshu** — three from the runway (firstVIEW), the snarling mouthpiece
  and the moss-and-hair dress (both from Wikipedia's article: the first a magazine's, from *Dazed*, the
  second Elli's, at the *Rendez-Vous* exhibition) — after *You just go, have a look.* A row of small
  pictures, each credited under itself (`.human-gallery`), each **made bigger when pressed** ("allow it to
  be made bigger if you click on it"): **the viewer** in `house.js`, any house's — the picture growing out
  of where it stood to as large as the window lets it (never more than 2.4 times its own size), over a
  dark veil, its credit and its place in the row under it, arrows through the row, Escape, its close or
  the veil putting it back; a key or a swipe on it is its own, never the page's. The two files of each
  are made by `pictures.py --owner` (`WRITING`): a 520px one for the row and one up to 1800px.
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
  band and all four one size, a choice and the morph round all four with its own paragraph at the
  surface, the fragrances alphabetical with the six stars and Hürrem's fold, Haxan Prissana's and nothing
  pointing at its old place, every picture on disk and the bottles square, a notes window from each
  house, reduced motion, the page without its script, the Houses view's jungle, and the old misspelling
  of *Lomros* nowhere. Since 2026-12-09: **the jungle darker house by house** (every house its canopy,
  trunks, vines, ferns, ground, water and mushrooms, the mushrooms and ferns on the floor and none on the
  trees, no eyes anywhere; flowers and butterflies in Strangers and no moss, webs or fireflies; more bark,
  moss and fireflies with Prissana, more again and more trunks in PRIN, webs; drawn by three.js); **the
  hand lights without pushing** (a speck's place the same with the hand there and without, faint ones
  counted, while the light changes what is drawn) **and each thing answers in its own way** (shake, sway,
  cap, ripple and rustle in Strangers; shimmer and the fireflies going out in PRIN); **the fireflies
  drift while the page is seen and stop while it is hidden**, going on without a jump; and since
  2026-12-10 **the jungle moves gently of itself** in Strangers (the air's clock running and frames drawn
  left alone, nothing opened without the hand; a morph opened by the hand and closed when it goes; hidden,
  the clock and the frames stopped, and shown again everything where it stood, with no jump), **the
  flowers on the floor** and none on the trees, **fireflies in every house**, more house by house,
  **PRIN's moon clear of every tree**, and with reduced motion **the air's clock never running**; **the title and
  the description still through a house change** (laptop and phone, scrolled, both ways, landed and for
  1.5s after); **the jungle carried by the scroll** (what it shows changes, its canvases laid
  where the page is scrolled, its floor at the foot); **the morph under water** (the house left blurred
  and faded mid-way, never moved sideways, cleared once landed); **the shapes written by the image-js
  tool**, the morphs in pairs; **without three.js**, the plain canvas; and **the Hayra's and Eshu's
  pictures** credited, opening large in the viewer, its keys its own, kept out of the Menu's dimming.
- `node tools/prin-lomros/jungle.mjs --preview <folder>` writes a picture of every shape there, to look
  at; run without it to remake `lomros-shapes.js` (then `python3 tools/versions.py`).
- `node tools/note-library/rulebook.js --check` and `python3 tools/note-library/catalogue.py --check`.
- By hand: open `/houses/prin-lomros.html`, choose a house, morph round with the arrows (the title does
  not move), leave the hand still and watch the breeze, a leaf fall, the fireflies, run the hand along
  the margins (a fern shakes, a vine sways, a flower opens in Strangers, a
  web shimmers and a firefly goes out in PRIN, the bark comes up under the light — and nothing is pushed
  aside), scroll down to the floor (the mushrooms open, rings spread on the water where the hand moves,
  the grass rustles, the ferns' fronds and fiddleheads), see PRIN's moon in the open sky, leave the tab
  and come back (nothing has moved); open a
  fragrance and View notes; open Hayra or Eshu and press a picture; open the Note Library and press
  Jungle Pepper or Gunpowder.

## Known issues / TODO

- **The pictures' credits name the sites the owner gave**, not their photographers: Wikimedia Commons,
  The People and firstVIEW refused this machine, so the photographer of the red Hayra and the
  statues' page's author could not be read. Wikipedia's two were read: the mouthpiece is a magazine's
  photograph (*Dazed*, 2000) that Wikipedia itself shows under fair use for its article alone; the dress is
  Elli's, given to the public domain.
- **The jungle is the page's first use of image-js and of three.js's particles on a house**; on a machine
  with no graphics card it is the plain canvas, which draws the same particles more slowly — a phone
  draws about ten to fifteen thousand, a laptop twenty to thirty-five thousand in PRIN since the trunks
  have their outlines and furrows and the ferns their fronds; with the air moving it draws about thirty
  frames a second all the while a house is seen (2026-12-10), each worked out in about 4ms on this
  machine, a phone's width included.
- **Webs are a matter of chance** in Prissana (about one bough in three), so a stretch of its page can
  have none; PRIN has them on most boughs.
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

## 2026-12-12 — what trails the scroll keeps real time
The spring that trails what hangs behind a scroll stepped at most 1/30 s a frame (`DT_MOST`), so on a busy machine
(a frame of 1/5 s) it settled six times as slowly, and the test *the hand lights the jungle without pushing it* read
the jungle still moving when it had stopped being scrolled. It is stepped through all the time a frame took now, in
steps of `DT_MOST`, up to 0.3 s (past that, a pause); and `PrinLomros.freeze(true)`, which holds still everything
that moves of itself for the tests, settles it too.
