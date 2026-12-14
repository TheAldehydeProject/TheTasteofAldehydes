# A rant about frequency response curves and perfumes — Explorations 008
Date: 2026-12-10
Files touched: `works/a-rant-about-frequency-response-curves-and-perfumes.html` (new), `spectrum.js` (new),
`tools/frequency-response/diagrams.py` (new), `explorations-and-researches/index.html` (row 008),
`style.css` (A SPECTRUM, AND ITS SOUND), `tools/seo.py`, `sitemap.xml`, `search-page.js`,
`tests/essay.spec.js`, `tests/mobile.spec.js`, every page's script versions. Later on 2026-12-10, the
owner's revised text: the page, `tools/frequency-response/diagrams.py` (Diagram 2), `spectrum.js` (its sound),
`style.css` (the voices' brackets, a footnote that is a table), `tests/essay.spec.js`.

What changed: The owner's exploration *A rant about frequency response curves and perfumes* (*… about
oscilloscopes …* for its first day) is on the site as
**Explorations 008**, dated 10.12.2026: an essay page like the other explorations, in their words with
the spelling fixed, cut into sections, with **nine diagrams**. Each diagram is a spectrum, the
frequencies of a sound from 20 to 20,000 Hz, deep on the left and bright on the right, louder going
up. They show a sine at 440 Hz, speech as a band from 90 to 240 Hz (round 6000 Hz until the owner's
revised text), white noise, two sounds added together, the
axis going from deep to bright, Amalfi lemon as a peak, lemon and oud as two peaks, vanilla as a band
between them, and a dark oud perfume heaped on the left with a gap on the right. The five diagrams of
sounds have **buttons that play the sound**. While a sound plays, the diagram draws what is actually
heard over itself.

## Why / key decisions

- **"Oscilloscope" is "frequency response curve" everywhere, titles too** (later on 2026-12-10 — the
  owner: "change all the words from "oscilloscope" to "frequency response curve". this should include
  titles"). Every one on the page — its writing, its heading *02 The frequency response curve*, its
  `<h1>`, its `<title>` and what search engines and a shared link are told — the row on Explorations &
  Researches, the search's trail. *An oscilloscope* became *a frequency response curve*, and nothing
  else in a sentence moved. **Its address changed with its title**: the page is
  `works/a-rant-about-frequency-response-curves-and-perfumes.html`, and **a signpost** stands at its first
  address, `works/a-rant-about-oscilloscopes-and-perfumes.html`, forwarding there with the anchor (as every
  old address on the site does; `repository.spec.js` names it). The tool moved with it,
  `tools/oscilloscope/` → `tools/frequency-response/`, and so did this report's file. The owner's
  first message, quoted in the page's head comment and here, keeps their word as they wrote it.

- **008, the first of the two empty rows.** The owner said "assign it an appropriate number". Rows 000
  to 004 are written and 005 to 007 are named but unwritten, so 008 is the next free number. Taking it
  moved nothing, so every row and link keeps its number. The table still runs 000 to 009.
- **The spelling, and nothing else.** "also fix any spelling mistakes", so: *soemeone* → someone,
  *coveying* → conveying, *discriptors* → descriptors, *experiences or lived through* → experienced,
  *build heavily* → built, *Next this is* → Next thing is, a missing *is* ("What an oscilloscope is, is
  essentially …"), *hz* → Hz, and capitals at the start of a sentence (*To begin*, *First*). The
  fragment "Basically, if you choose a note like Amalfi lemon." and every other turn of phrase are
  the owner's voice and stay. Their "** note" is the footnote.
- **The section headings are not the owner's.** The writing came as one piece, and an essay page's
  rule needs sections. The headings are its own words for each part: Introduction, The oscilloscope,
  Perfumes, Two concepts, Peaks, Bands, Gaps, Conclusion, Footnotes.
- **The bottom of every diagram is the scale a spectrum analyser uses**: every doubling of the
  frequency is the same width, from 20 Hz to 20 kHz. The owner asked for "0-20k hz". On a straight
  0-to-20,000 scale, 440 Hz would stand in the first fiftieth of the width, and the oud, the vanilla
  and a whole dark perfume would be squeezed against the left edge. The ticks are labelled 20, 50,
  100 … 20k Hz, with *← deep* and *bright →* under them.
- **A diagram says only what the writing says.** Where a note stands on the bottom is the owner's
  idea of it ("upper ranges", "significantly lower and deeper", "somewhere in between"), not a
  measurement. The lemon stands taller than the oud because the writing makes it the more dominant.
  Speech's band is **between 90 and 240 Hz** because that is where the writing puts it since the
  owner's revised text (see below).
- **The owner's revised text (later on 2026-12-10)** — "change the text (and images accordingly)":
  word for word the first but for two things. **Speech** is "a wide band somewhere between 90 and 240
  hz" (it was "somewhere around the 6000 hz mark"), and **a footnote** gives the voices' typical ranges,
  *Adult male typical range ~93–135 Hz (mean ~116 Hz)* and *Adult female typical range ~162–238 Hz (mean
  ~205 Hz*. That footnote is **footnote 1**, marked at the end of the speech sentence and set out as
  they set it out, two rows of a small table (`.essay-fn-table`), its missing closing bracket put back;
  the NMR note is **footnote 2**. The rest of the text came with the same slips as the first, already put
  right. **Diagram 2 follows it**: a flat-topped band from 90 to 240 Hz, bleeding a little either side,
  named *speech: a band from 90 to 240 Hz*, and inside it **a bracket for each voice's range**, a dot at
  its mean, named off to the right (*men ~93–135 Hz*, *women ~162–238 Hz*, `VOICES` in the tool,
  `.ed-voice` in the stylesheet); its caption and description say the same. **Its sound** is noise kept
  only from 90 to 240 Hz (`pass:90:240`: eight high-passes and eight low-passes one after another, each a
  little outside its edge — two of each left it heard from 30 Hz to 1 kHz), brought up because so narrow
  and deep a slice is quiet; the button says *Play the band from 90 to 240 Hz*. (`band:6000:1.1`, the
  three band-passes round 6000 Hz, is out of `spectrum.js`.)
- **The diagrams are written by a tool**, `tools/frequency-response/diagrams.py`, into the page between
  `<!-- SPECTRUM name -->` markers. They are SVG in the essay pages' hairlines and steel blue (`ed-spec*`
  in `style.css`), the accent only on what each is about. They are the page's own markup, so they are
  all there without the script.
- **The sounds are made in the browser as they play** (`spectrum.js`, Web Audio), with no files: a
  sine at 440 Hz; white noise kept only from 90 to 240 Hz (above; three band-passes round 6000 Hz
  until the revised text); white noise; sines together (the
  together button names 660 twice, so it is twice as loud, as the diagram's *in both: louder* says);
  and one sine swept from 30 Hz to 16 kHz in 7 seconds, quieter as it climbs. They are quiet on
  purpose (`LOUD`), faded in and out, one at a time, a press again stops them, and they stop when the
  tab is hidden. An iPhone is told the sound is meant (`audioSession`), as on Qimu & Musicians.
- **What is heard is drawn over the diagram while it plays** (`.spec-live`): an AnalyserNode
  measures the sound, read at every 3px of the diagram's own scale and drawn as a white line. So the
  drawing and the sound can be checked against each other, and the 440 Hz line, the shared 660 Hz
  and speech's band each show up where they are drawn (the band's line a little wider than the drawn
  band, as the line is drawn on a scale of loudness that shows even very quiet frequencies). The sum diagram has a place to draw
  for each of its three rows (`data-row`). The sweep moves a line along its axis to the pitch it is
  at (`.spec-head`).
- **Reduced motion**: the sounds play, and nothing is drawn moving (no live line, no moving head).
  **Without the script** the buttons stay hidden (`hidden`, with a `[hidden]` rule over their own
  style), and the writing and every diagram are there.

## How to test it

- `npm test -- tests/essay.spec.js` (and `tests/repository.spec.js`, the signpost at its first address):
  - **Explorations 008 is A rant about oscilloscopes and perfumes**: the row (008, Exploration,
    10.12.2026, its link) with the numbers still 000 to 009; the page's kicker, title, date and
    sections; the owner's words there and the typos gone; nine diagrams numbered *Diagram 1* to *9*,
    each drawn, each described, each between its tool's markers; speech *between 90 and 240 Hz* and
    *6000* nowhere; both footnotes down and back, the first the voices' two rows, the second NMR;
    Diagram 2 naming the band and both voices, its two brackets, its sound `pass:90:240`; its title
    and heading saying *frequency response curve(s)*, *oscilloscope* nowhere on the page, and its first
    address forwarding to it with the anchor.
  - **the rant's sounds play**: seven buttons; the sine plays and its live line is drawn; speech's
    band plays and is drawn; another
    button stops the first; the together row draws; a press again stops it and clears the line; the
    sweep's line moves along the axis; a hidden tab stops the sound.
  - **with motion reduced** a sound plays and no line is drawn; **without the script** no buttons
    and nine diagrams.
- `tests/mobile.spec.js`: the page does not scroll sideways on a phone.
- `python3 tools/frequency-response/diagrams.py` rewrites the diagrams (then `python3 tools/versions.py`
  if the stylesheet changed).
- By hand: open the page, press each button and listen; watch the white line come up over the
  diagram, and the sweep's line run from deep to bright.

## Known issues / TODO

- **What the writing describes is, strictly, a spectrum**: how loud each frequency of a sound is, as a
  spectrum analyser draws it. The owner's word was *oscilloscope* (which draws a sound's wave over
  time) and is *frequency response curve* since later on 2026-12-10 (which, strictly, draws how a
  speaker, a room or a pair of headphones answers each frequency, rather than what a sound is made of).
  The owner says at its end that new terms are needed ("I also need to coin new terms"), and the writing
  and the captions keep their word.
- **Speech's band is played as noise, not a voice**: the button says what it plays, *the band from 90 to
  240 Hz*. A laptop's or a phone's own speakers give little below about 200 Hz, so on them it is heard
  faintly, a low hum; headphones play it as drawn. (The 90 to 240 Hz of the writing and the footnote are
  the pitch of the voice, its lowest tone; most of speech's loudness lies higher, roughly 300 to 3,400
  Hz. The writing is left as it is.)
- **The writing says hearing runs from 0 Hz**; it is usually given as 20 Hz to 20 kHz, which is
  where the diagrams start. The writing is left as it is.

## 2026-12-11 — Theory 4 plays its sounds with it too
`spectrum.js` plays the frequency response curves of Theory 4 (`works/theory-04.html`) as it plays the
rant's: they are drawn on the same scale and its body carries `spectrum-page`. **Two sounds joined by a `+`
play together** (`pass:300:800+pass:850:2300`, two bands overlapping), built into one envelope. See [Theory
4's report](2026-12-11-theory-4-the-olfactory-response-curve.md).


## 2026-12-12 — gentle sounds for Theory 4
`spectrum.js` gained two kinds for Theory 4, whose bands the owner found jarring as filtered noise: **`pad:LO:HI`**
(a band as a soft chord — the notes of one ladder of fourths in the band, each a pair of sines a hair apart, swelling
slowly, louder in the middle; overlapping bands share notes, so together they are louder where they overlap) and
**`soft:F,F`** (gentle sines, a high one let down). Both fade in and out slowly. A live line now reads its own scale
off the page (`data-x0`, `data-x1`), so a diagram of another size draws what is heard in the right place; the rant's
diagrams carry none and keep `X0`, `X1`. The rant's own sounds are unchanged.

## 2026-12-14 — spices and the dark resins switched
At the owner's word with Theory 4's gaps ("switch the spices and myrrh, labdanum. do the switch in 008 too please"):
Diagram 9's hill at 250 Hz is *myrrh, labdanum* and its tail at 640 Hz *spices*
(`tools/frequency-response/diagrams.py`); its *a gap: nothing bright* stays here — it went only from Theory 4's copy.
