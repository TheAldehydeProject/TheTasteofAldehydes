// ============================================================
// THE NOTES — one entry per fragrance
//
// What `notes.js` reads. Nothing here is written in a page's markup:
// there are ninety-odd fragrances on this site and the markup is the
// owner's to edit, so the notes live in one file that can be filled in
// over several rounds without touching a single page.
//
// A KEY is the page's own `window.HOUSE_NOTES` and the part's number,
// joined by a colon — "pineward:01", "individual:04". The number is
// the one in the markup, so renumbering a house means renumbering here
// in the same turn.
//
// AN ENTRY IS ONE OF TWO SHAPES, and which one is not a choice:
//
//   A PYRAMID   { top: [...], mid: [...], base: [...] }
//               only when the source actually divides them.
//
//   A FLAT LIST { flat: [...] }
//               when the source gives one undivided list, which is
//               commoner than you would think — Pineward, Serge Lutens
//               and Dior all do it. The owner allowed for this in as
//               many words: "unless the source states that there is no
//               division between top mid and base".
//
// Both carry `source: { name, url }`, and may carry a `note` for
// anything that needs saying about the entry itself.
//
// THE ONE RULE HERE: never write a pyramid a source did not state.
// A review's prose is not a pyramid. This matters because it has
// already nearly gone wrong: a search for Haxan's notes came back with
// a confident Top / Heart / Base that had been assembled out of
// reviewers' impressions on Basenotes, while the actual source gives
// forty notes and no division at all. If the only thing to be found is
// somebody's account of how it smells, the entry stays missing —
// `notes.js` says so on the page, which is the honest answer.
//
// A FRAGRANCE WITH NO ENTRY is not an error. It gets the button and a
// panel saying the notes have not been found yet, and the console says
// which numbers are still wanted.
// ============================================================
window.FRAGRANCE_NOTES = {

  // ============================================================
  // THE INDIVIDUAL FRAGRANCES — individual-fragrances/individual-fragrances.html
  // The ones that belong to no house on the Houses view.
  // ============================================================
  "individual:01": {
    top: ["Balsamic Vinegar", "Cherry", "Citrus", "Milk"],
    mid: ["Cinnamon", "Cloves", "Pepper"],
    base: ["Woody Notes", "Caramel", "Smoke", "Oak"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Lussur/CV99-128462.html" },
  },

  "individual:02": {
    version: "2011 original",
    flat: ["Chrysanthemum", "Green Notes", "Violet", "Soil Tincture", "Incense", "Plum Tree"],
    note: "Serge Lutens publishes no note list for it — the house rarely does — so this is the fallback. The 2015 Limited Edition is listed with a pyramid; this one is not.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Serge-Lutens/De-Profundis-13274.html" },
  },

  "individual:03": {
    flat: ["Tobacco", "Tobacco Leaf", "Honey", "Smoke", "Plum", "Amber",
           "Oriental Notes", "White Tobacco", "Peach", "Citruses"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Dior/Tobacolor-65551.html" },
  },

  // THE GAP IS CLOSED. The owner's list skipped a fifth — they numbered
  // 1, 2, 3, 4, 6, 7 and called them "the seven" — and an empty slot
  // was kept for a round in case one was meant to be there. On
  // 2026-09-22 they asked for it removed and the ones below moved up,
  // so what follows was Flamenco EDP at 05 and French Riviera at 06 —
  // and since 2026-12-08, when Haxan (03) moved to Parfum Prissana on Prin
  // Lomros' page (it is "prissana:18" now), every one after it a place higher still:
  // Tobacolor 03, Flamenco EDP 04, French Riviera 05, Ore 12.

  "individual:04": {
    version: "2017 eau de parfum",
    top: ["Raspberry", "Apple", "Violet", "Orange Blossom"],
    mid: ["Rose", "Jasmine", "Iris"],
    base: ["Cedar", "Cypress", "Amber", "Pine Tree"],
    note: "The 2024 Extrait is a different composition.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Ramon-Monegal/Flamenco-44233.html" },
  },

  "individual:05": {
    top: ["Lemon", "Orange", "Tangerine", "Ginger", "Pepper"],
    mid: ["Sea Notes", "Tiare Flower", "Pine Tree", "Mimosa", "Vetiver"],
    base: ["Sea Salt", "White Musk", "Amber"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Mancera/French-Riviera-74636.html" },
  },

  // VELVET FOG, the seventh, added 2026-09-24. The owner sent its notes
  // with the fragrance — top neroli; heart lavender, ylang-ylang; base
  // orris, vetiver, sandalwood, honey — and Fragrantica divides them
  // the same way. The house's own page (casagoa.ro/velvet-fog) could not
  // be reached to check whether it publishes them, so the source named
  // is the one that could be; if the house's page does, it goes first.
  "individual:06": {
    top: ["Neroli"],
    mid: ["Lavender", "Ylang-Ylang"],
    base: ["Orris", "Vetiver", "Sandalwood", "Honey"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/CASA-GOA/Velvet-Fog-103840.html" },
  },

  // HOUSE OF ELLIXIRZ, the eighth, added 2026-09-25 at the owner's word:
  // "add the following perfume as 008. it is called house of ellixirz
  // from Matca". THE HOUSE'S OWN PAGE FIRST, as ever — and Matca divides
  // them, so this is a pyramid. The page itself could not be opened from
  // here (the address is blocked), so the notes were read through a
  // search held to matcanaturals.com alone; the link is the product page
  // the owner gave, without the search engine's tracking tag on the end.
  // Fragrantica's reading names the same materials with small
  // differences ("Rose Oil", "Birch", "Cypriol Oil or Nagarmotha") and
  // is not used, because the house publishes its own.
  "individual:07": {
    top: ["Lemon", "Petitgrain"],
    mid: ["Cassia", "Rose Absolute"],
    base: ["Nagarmotha", "Tobacco", "Leather", "Birch Tar", "Vanilla", "Caramel"],
    source: { name: "Matca", url: "https://www.matcanaturals.com/en-eu/products/house-of-ellixirz" },
  },
  // 09 TO 11, 2026-10-10 — in two halves, as Ataraxia's are, at the
  // owner's word ("the site of the websites first and foremost and then
  // ... fragrantica as a secondary source, the same way you have in the
  // case of ataraxia"). JMP's own shop (jmpperfumes.pl) shows no notes
  // that a search could reach, so its upper halves say so and name it.
  "individual:08": {
    say: "The house\u2019s own notes",
    missing: "Not found on the house\u2019s own pages.",
    note: "JMP\u2019s own shop lists Fir of the Light without a note list that could be read from here; what is below is Fragrantica\u2019s, and it is the only account there is. An extrait, by Jakub Pietrynka.",
    source: { name: "JMP Artisan Perfumes", url: "https://jmpperfumes.pl/en/product-category/perfumy/" },
    also: {
      say: "Interpreted notes",
      top: ["Spruce", "Incense", "Orange Peel", "Lemon", "Black Pepper"],
      mid: ["Virginia Cedar", "Papyrus", "Cashmeran", "Nutmeg", "Sage"],
      base: ["Balsam Fir", "Incense", "Woody Notes", "Oakmoss", "Ambergris"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/JMP-Artisan-Perfumes/Fir-of-the-Light-90715.html" },
    },
  },
  "individual:09": {
    say: "The house\u2019s own notes",
    missing: "Not found on the house\u2019s own pages.",
    note: "As with Fir of the Light, the house\u2019s own shop shows no note list that could be read from here; below is Fragrantica\u2019s, which calls it a woody chypre. An extrait, by Jakub Pietrynka.",
    source: { name: "JMP Artisan Perfumes", url: "https://jmpperfumes.pl/en/product-category/perfumy/" },
    also: {
      say: "Interpreted notes",
      top: ["Incense", "Spruce", "Black Pepper", "Cypress", "Galbanum"],
      mid: ["Incense", "Virginia Cedar", "Leather", "Sage"],
      base: ["Fir", "Cade Oil", "Java Vetiver Oil", "Oakmoss"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/JMP-Artisan-Perfumes/Fir-of-the-dark-89622.html" },
    },
  },
  "individual:10": {
    say: "The house\u2019s own notes",
    flat: ["Citrus", "Aldehydes", "Spices", "Rose", "Amber", "Labdanum", "Benzoin", "Styrax", "Musk", "Patchouli", "Vetiver", "Sandalwood", "Vanilla", "Ambergris"],
    note: "The house gives one list under \u201cFragrance Pyramid\u201d, its key note amber, and does not divide it; the divided list below is the fallback\u2019s. Its extrait of 2025, the one wholly new composition of the four it launched together.",
    source: { name: "Sultan Pasha Perfumes", url: "https://sultanpashaperfumes.com/products/quintessentially-amber-extrait-de-parfum" },
    also: {
      say: "Interpreted notes",
      top: ["Aldehydes", "Spices", "Citrus"],
      mid: ["Amber", "Rose", "Labdanum", "Benzoin", "Styrax"],
      base: ["Ambergris", "Musk", "Vanilla", "Patchouli", "Sandalwood", "Vetiver"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Sultan-Pasha-Perfumes/Quintessentially-Amber-109199.html" },
    },
  },
  // FORBIDDEN FLOWER and ORE (2026-10-13), filed by the rulebook
  // (tools/note-library/RULEBOOK.md) with the owner's word on every
  // choice: the house's list first and Fragrantica's under it for the
  // first; for the second, the 2022 edition the owner smelled, from the
  // stockist Slumberhouse names, and the house's own page (an older list)
  // under it. Both read through search summaries: neither house's pages,
  // nor Fragrantica, would open from here.
  "individual:11": {
    say: "The house\u2019s own notes",
    top: ["Skunk Oil", "Grapefruit", "Hemp Flower Oil"],
    mid: ["Jasmine Sambac", "Raani Flower", "Sandalwood"],
    base: ["Patchouli", "Cedar", "Benzoin", "Vetiver", "Turmeric", "Vanilla", "Ginger", "Coriander", "Indonesian Lime"],
    note: "The house divides its own list, in these words, as its stockists and Fragrantica copy it out; the house\u2019s own shop could not be read from here. An extrait de parfum of 2024, the fifth of its Musk Collection, by Russian Adam.",
    source: { name: "Areej Le Dor\u00e9", url: "https://areejledore.com/classics/#!/Forbidden-Flower-250$/p/640872091" },
    also: {
      say: "Interpreted notes",
      top: ["Grapefruit", "Cannabis"],
      mid: ["Jasmine Sambac", "Night Blooming Jasmine", "Sandalwood"],
      base: ["Turmeric", "Vetiver", "Patchouli", "Benzoin", "Lime", "Coriander", "Vanilla", "Ginger", "Cedar"],
      note: "The same notes in Fragrantica\u2019s own names, without the skunk; the order within each tier could not be confirmed.",
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Areej-Le-Dore/Forbidden-Flower-91207.html" },
    },
  },
  "individual:12": {
    version: "2022 edition",
    say: "The 2022 edition\u2019s notes",
    flat: ["Oak", "Vanilla", "Guaiac", "Peru Balsam", "Tolu Balsam", "Fossil Amber", "Muhuhu", "Benzoin", "Cocoa", "Patchouli", "Milk", "Bushman Candle Resin"],
    note: "The revised edition of 2022, in the 30ml bottle with its cap, as Fumerie, the stockist Slumberhouse names, gives the house\u2019s text \u2014 \u201cbalsams of Peru and Tolu\u201d as the two balsams; its exact wording could not be read from here. An extrait, by Josh Lobb.",
    source: { name: "Fumerie", url: "https://fumerie.com/products/ore" },
    also: {
      say: "The house\u2019s own notes",
      flat: ["Oakwood", "Cocoa", "Mahogany", "Guaiac", "Dittany of Crete", "Vanilla", "Whiskey Lactone", "Peru Resin"],
      note: "What Slumberhouse\u2019s own page still lists: the extrait of 2013\u2019s notes, before the 2022 edition.",
      source: { name: "Slumberhouse", url: "https://www.slumberhouse.com/shop/ore50ml" },
    },
  },

  // ============================================================
  // ALMOST HUMAN — houses/almost-human.html
  //
  // NOT ONE OF THE FIVE HAS A PYRAMID, and that is the house rather
  // than a gap in the research: it presents its fragrances as an
  // "olfactory landscape" instead of a top/mid/base, and Fragrantica
  // lists them the same way. Recording them as pyramids would be
  // inventing a structure the house has gone out of its way not to use.
  // ============================================================
  "almost-human:01": {
    landscape: {
      flat: ["Burning Silence", "Glowing Dust", "Cracked Ground", "Dry Heat", "Clear Light Ahead"],
      source: { name: "Almost Human", url: "https://almosthuman.store/products/burning-bridges" },
    },
    flat: ["Woody Notes", "Smoke", "Spices", "Citrus"],
    note: "The house publishes an olfactory landscape rather than notes — it is on its own button above. These are the fallback\u2019s reading of the same fragrance.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Almost-Human/Burning-Bridges-122262.html" },
  },
  "almost-human:02": {
    landscape: {
      flat: ["Soft Ozone", "Glowing Skin", "Digital Warmth", "Soft Amber Light", "Distant Calm"],
      source: { name: "Almost Human", url: "https://almosthuman.store/products/dear-future" },
    },
    flat: ["Ozonic Notes", "Skin", "Amber"],
    note: "The house publishes an olfactory landscape rather than notes — it is on its own button above. These are the fallback\u2019s reading of the same fragrance.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Almost-Human/Dear-Future-122266.html" },
  },
  "almost-human:03": {
    landscape: {
      flat: ["Sun-Burnt Sand", "Dry Woods", "Resin Heat", "Rose Dust", "Distant Cool Light"],
      source: { name: "Almost Human", url: "https://almosthuman.store/products/desert-hope" },
    },
    flat: ["Sand", "Resin", "Solar Notes", "Dust", "Dry Wood", "Rose"],
    note: "The house publishes an olfactory landscape rather than notes — it is on its own button above. These are the fallback\u2019s reading of the same fragrance.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Almost-Human/Desert-Hope-122264.html" },
  },
  "almost-human:04": {
    landscape: {
      flat: ["Smoked Herbs", "Warm Resins", "Dry Earth", "Animal Heat", "Fading Ash"],
      source: { name: "Almost Human", url: "https://almosthuman.store/products/ritual-code" },
    },
    flat: ["Resins", "Ash", "Smoke", "Animal Notes", "Herbal Notes", "Earthy Notes"],
    note: "The house publishes an olfactory landscape rather than notes — it is on its own button above. These are the fallback\u2019s reading of the same fragrance.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Almost-Human/Ritual-Code-122265.html" },
  },
  "almost-human:05": {
    landscape: {
      flat: ["Wet Concrete", "Green Mist", "Warm Soil Steam", "Fading Sunlight", "Quiet Air"],
      source: { name: "Almost Human", url: "https://almosthuman.store/products/silent-rain" },
    },
    flat: ["Soil Tincture", "Rain Notes", "Concrete", "Green Accord", "Airy Note", "Solar Notes"],
    note: "The house publishes an olfactory landscape rather than notes — it is on its own button above. These are the fallback\u2019s reading of the same fragrance.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Almost-Human/Silent-Rain-122263.html" },
  },

  // ============================================================
  // ADAR — houses/adar.html
  //
  // This house DOES divide, and its own site is where the division is
  // — which is the source the owner asked for first.
  // ============================================================
  "adar:01": {
    top: ["Fig Leaf", "Icy Ginger", "Ozone"],
    mid: ["Saffron", "Leathery Osmanthus", "Mineral Accords"],
    base: ["Mineral Ambers", "Haitian Vetiver", "Smoky Resins", "Ambergris"],
    note: "The house\u2019s own prose frames it as an event rather than a smell: \u201cthe moment of creation and the instant of protection, captured in drops\u201d \u2014 beginning \u201cnot with warmth, but with its absolute opposite: the vacuum before the Big Bang, the frozen split-second before a shield is raised.\u201d",
    source: { name: "ADAR Perfumes", url: "https://adarperfumes.com/products/amber-zero-essence-of-dephts" },
  },
  "adar:03": {
    top: ["Japanese Honeysuckle", "Carob Pods", "Sea Salt"],
    mid: ["Black Honey", "Tobacco Leaf", "Candle Wax"],
    base: ["Amber Oud", "Burnt Almond", "Petrified Driftwood"],
    note: "The house names its materials as stories: an ambered oud \u201csmuggled into Messina\u2019s port in a coffin-shaped crate\u201d, a burnt almond that is \u201cthe scent of torrone crumbled\u201d, and a petrified driftwood \u201cwashed ashore from Ulysses\u2019 shipwreck\u201d. It calls the formula \u201cextreme, confrontational, and artistically raw \u2014 not for casual wear.\u201d",
    source: { name: "ADAR Perfumes", url: "https://adarperfumes.com/products/incantu-drops-of-styx" },
  },
  "adar:06": {
    flat: ["Musk", "Aquatic Notes", "Coumarin", "Vanilla", "Heliotrope", "Citruses", "Orange Blossom"],
    note: "The house\u2019s own line is \u201cthe scent of the sea and the stars, with skin glistening with the dew of grapefruit and aldehydes\u201d \u2014 an image rather than a list, so the notes here are the fallback\u2019s.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/ADAR/Alta-Luna-115895.html" },
  },

  "adar:05": {
    top: ["Banana", "Mint", "Saffron"],
    mid: ["Tuberose", "Jasmine", "Ylang Ylang"],
    base: ["Tobacco", "Incense", "Tonka Bean", "Civet"],
    note: "The house calls it \u201cThe Alchemist\u2019s Banquet\u201d and says it smells of \u201csaffron, banana, and mint, with a hint of something unnameable\u201d \u2014 but publishes no divided list, so this is the fallback\u2019s.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/ADAR/Alpha-11-115893.html" },
  },
  "adar:07": {
    top: ["Pink Pepper", "Yuzu", "Quince", "Absinthe"],
    mid: ["Saffron", "Green Tea Flowers", "Black Cherry", "Murumuru Butter", "Myrrh"],
    base: ["Tonka Bean", "Maninka"],
    note: "The house\u2019s own prose is the fragrance\u2019s argument: it \u201cdances between worlds \u2014 the tremors of synapses by day and listening to the murmurs of moss-covered rocks by night\u201d, the paradox of \u201ca mind that runs like wildfire yet finds peace in the eye of the storm.\u201d",
    source: { name: "ADAR Perfumes", url: "https://adarperfumes.com/products/adhd-neuro-elixir" },
  },
  "adar:11": {
    flat: ["Dark Chocolate", "Birch Tar", "Clary Sage", "Honey Absolute", "Ambergris"],
    note: "The house names these in its own description of the fragrance; it publishes no pyramid for it.",
    source: { name: "ADAR Perfumes", url: "https://adarperfumes.com/" },
  },
  "adar:02": {
    top: ["Galbanum", "Lime", "Violet Leaf", "Marine Accord"],
    mid: ["Ylang-Ylang", "Neroli", "Myrrh", "Clary Sage"],
    base: ["Absolute Vetiver", "Cedar Wood Tincture", "Tonka Bean", "Leather Accord"],
    note: "The house's own list, and its own prose: \u201cthe charged silence of the moment before the storm, that suspended moment when the air becomes denser, when the horizon darkens, and when the invisible architecture of energy begins to unfold.\u201d",
    source: { name: "ADAR Perfumes", url: "https://adarperfumes.com/products/aetherialism-storm-breath" },
  },
  "adar:04": {
    flat: ["Smoky Oud", "Jasmine", "Bitter Orange", "Sandalwood", "Ambergris"],
    note: "Named in the house's own prose rather than as a note list — a thousand-year-old smoky oud, lunar jasmine, bitter orange, ancient sandalwood, sealed with a tear of ambergris.",
    source: { name: "ADAR Perfumes", url: "https://adarperfumes.com/products/against-all-odds" },
  },
  "adar:08": {
    top: ["Electric Bergamot", "Black Pepper", "Frozen Pine Needles"],
    mid: ["Petrichor Accord", "Clear Orchid", "Mineral Accord"],
    base: ["Dark Patchouli", "Rose Absolute", "White Amber", "Smoked Palo Santo", "Oakmoss Absolute"],
    note: "The house divides it by the glyph on the bottle: the opening is \u201cthe arrow\u2019s tip \u2014 penetrating and clear\u201d, the heart \u201cthe semicircle \u2014 receptive and nurturing\u201d, and the base the root code itself, \u201cfoundational and algorithmic\u201d. The owner supplied this one from the house\u2019s own page, which is why it is here and the two beside it are not.",
    source: { name: "ADAR Perfumes", url: "https://adarperfumes.com/products/root-code" },
  },
  "adar:09": {
    top: ["Cold Night Air", "Frankincense"],
    mid: ["Cedarwood", "Sawn Resin", "Dry Moss", "Rose", "Clean Bright Oud"],
    base: ["Myrrh", "Aged Parchment Accord", "Skin"],
    note: "Named in the house's own prose, which divides it into an opening, a heart and a base.",
    source: { name: "ADAR Perfumes", url: "https://adarperfumes.com/products/lignum-dei-the-wood-of-god-essence-of-hope-micro-batch-77-pieces" },
  },
  "adar:10": {
    missing: "No information as of yet.",
    note: "The house has no page for it that names a material, and no prose to quote either \u2014 which is the only one of the eleven that is true of.",
    source: { name: "ADAR Perfumes", url: "https://adarperfumes.com/" },
  },

  // ============================================================
  // ATARAXIA — houses/ataraxia.html
  //
  // EVERY ONE OF THESE IS TWO LISTS, which the owner asked for by name
  // ("split the exact same way as they were with haxan"): the HOUSE'S
  // OWN account above and Fragrantica's below. The two really do differ
  // here — Ataraxia names its raw materials while the fallback lists
  // the fragrance's conceptual notes, and on Deity and Amaretto Jazz
  // the two lists are not even the same words.
  // ============================================================
  "ataraxia:01": {
    say: "The house\u2019s own notes",
    top: ["Amaretto", "Holy Bread"],
    mid: ["Black Cherry Liquor", "Amaretto", "Honey", "Candle Wax"],
    base: ["Hazelnut Chocolate", "Cognac", "Almond", "Dusty Sofa", "Passionflower", "Cacao Butter", "Honeycomb", "Vanilla Caviar", "Tobacco Absolute"],
    note: "A collaboration with Toskovat\u2019. The house\u2019s own line for it: \u201clike drinking a sweet, honeyed Amaretto Sour in hell\u201d, in \u201ca burning jazz club filled with warmth and desire\u201d, with a sacramental bread accord round it \u2014 \u201ca quiet symbol of baptism, of salvation through pleasure.\u201d",
    source: { name: "Ataraxia Perfumery", url: "https://ataraxiaperfumery.com/products/amaretto-jazz-in-the-melting-room" },
    also: {
      say: "Interpreted notes",
      top: ["Amaretto", "Bread"],
      mid: ["Amaretto", "Candle Wax", "Liquor", "Honey", "Black Cherry"],
      base: ["Honeycomb", "Dust", "Almond", "Cognac", "Cocoa", "Tobacco", "Chocolate", "Hazelnut", "Butter", "Vanilla Caviar", "Passion Flower"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Ataraxia-Perfumery/Amaretto-Jazz-in-the-Melting-Room-100361.html" },
    },
  },
  "ataraxia:02": {
    say: "The house\u2019s own notes",
    top: ["Honey", "Japanese Plum", "Cherry Jam", "Chantilly Cream", "Golden Berry"],
    mid: ["Condensed Milk", "Tobacco Absolute", "Tobacco Blonde", "Cocoa Butter", "Beeswax Absolute", "Snowdrops"],
    base: ["Olibanum Absolute", "Labdanum Absolute", "Dark Cocoa", "Vanilla", "Tonka", "Amber", "Benzoin", "Elemi", "Myrrh", "Gold", "Patchouli", "Dates", "Nectar"],
    note: "The house\u2019s own list names materials the fallback\u2019s does not \u2014 Japanese plum for loquat, cocoa butter for cocoa, and a note it simply calls Gold. It says the formula carries \u201ca very high concentration of absolutes and naturals that gives it an abyssal depth\u201d.",
    source: { name: "Ataraxia Perfumery", url: "https://ataraxiaperfumery.com/products/deity" },
    also: {
      say: "Interpreted notes",
      top: ["Honey", "Cherry Jam", "Chantilly Cream", "Goldenberry", "Japanese Loquat"],
      mid: ["Beeswax", "Blonde Tobacco", "Tobacco", "Cocoa", "Condensed Milk", "Snowdrops"],
      base: ["Myrrh", "Dark Chocolate", "Olibanum", "Amber", "Vanilla", "Benzoin", "Labdanum", "Elemi", "Dates", "Tonka", "Nectar", "Dark Patchouli"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Ataraxia-Perfumery/Deity-119626.html" },
    },
  },
  "ataraxia:03": {
    say: "The house\u2019s own notes",
    missing: "Not disclosed yet.",
    note: "The owner asked for this one to say so rather than to stand on the fallback alone: the house has published no note list for it. What is below is Fragrantica\u2019s reading, and it is the only account there is.",
    source: { name: "Ataraxia Perfumery", url: "https://ataraxiaperfumery.com/" },
    also: {
      say: "Interpreted notes",
      top: ["Porcelain", "Lipstick", "Iris", "Raspberry", "Soda Bubbles"],
      mid: ["Blush", "Velvet", "Iris Butter", "Candle Wax", "White Chocolate", "Orris"],
      base: ["Makeup Palette", "Lip Gloss", "Eye Pencil", "Instant Film Accord", "Myrrh"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Ataraxia-Perfumery/My-Doll-s-Makeup-142160.html" },
    },
  },
  "ataraxia:04": {
    say: "The house\u2019s own notes",
    flat: ["Myrrh", "Marigold EO", "Rose", "Cypriol", "Hay Absolute", "Natural Birch Tar", "Seaweed", "Cumin Seed Oil", "Tuberose"],
    note: "The two halves say different KINDS of thing here, and that is why both are worth having: the house names the raw materials it is built from, and the fallback names what it is supposed to smell OF. The house says it was made \u201cnot to be worn, but to be cherished, experienced, and collected as it evolves over time\u201d \u2014 no preservatives, so it goes on maturing.",
    source: { name: "Ataraxia Perfumery", url: "https://ataraxiaperfumery.com/products/spinal-fluid" },
    also: {
      say: "Interpreted notes",
      top: ["Steam", "Fire", "Salty Tears", "Gasoline"],
      mid: ["Rotten Flesh", "Dried Blood", "Spinal Fluid"],
      base: ["Ash", "Clear Skies", "Bluebell Flowers"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Ataraxia-Perfumery/Spinal-Fluid-115343.html" },
    },
  },
  "ataraxia:05": {
    say: "The house\u2019s own notes",
    flat: ["Dark Chocolate", "Spice", "Dusty Antiques"],
    note: "Named in the house\u2019s own description rather than as a list: it was made \u201cto smell as whispers of a vampire\u2019s lair\u201d, of dark chocolate, spice and dusty antiques. The divided list below is the fallback\u2019s.",
    source: { name: "Ataraxia Perfumery", url: "https://ataraxiaperfumery.com/products/vestibule" },
    also: {
      say: "Interpreted notes",
      // CORRECTED BY THE OWNER, 2026-09-24, off the page itself: the first
      // reading had "Chocolate" for the chocolate bar, "Chocolate
      // Truffle" and "Cake" for the one chocolate cake, "Beer" for root
      // beer, and "Old House" for an antique shop.
      top: ["Chocolate Bar", "Carolina Reaper"],
      mid: ["Chocolate Cake (Amandină)", "Red Hot Chilli", "Wasabi", "Pollen", "Antique Shop", "Turmeric", "Root Beer"],
      base: ["Cocoa Pod", "Edamame", "Pistachio", "Old Book", "Halva", "Potato"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Ataraxia-Perfumery/Vestibule-100362.html" },
    },
  },

  // ============================================================
  // LES ABSTRAITS — houses/les-abstraits.html
  //
  // Every one of these comes off the house's own site, which publishes
  // a divided list for all four. The house is one perfumer's: every
  // composition is Antoine Lie's.
  // ============================================================
  "abstraits:01": {
    top: ["Orris", "Iris", "African Ginger"],
    mid: ["Cacao", "Olibanum", "Cardamom"],
    base: ["Tonka Bean", "Musk", "Sandalwood"],
    note: "The one the owner already mentions in Grande Parfums\u2019 Vintage Memoir, written up here at last.",
    source: { name: "Les Abstraits", url: "https://lesabstraits.com/products/belle-ame" },
  },
  "abstraits:02": {
    top: ["Pine Tar", "Galbanum", "Birch Tar", "Mint", "Clove"],
    mid: ["Leather", "Violet Leaf", "Tuberose"],
    base: ["Oakmoss", "Hyrax", "Vetiver", "Patchouli"],
    note: "Built round the image of cinders and embers \u2014 Moroccan mint, galbanum, charred resins and burnt fruits.",
    source: { name: "Les Abstraits", url: "https://lesabstraits.com/products/des-cendres" },
  },
  "abstraits:03": {
    top: ["Bulgarian Rose Absolute", "Turkish Rose Absolute", "Iris Pallida", "Frankincense"],
    mid: ["Clove", "Cumin", "Saffron"],
    base: ["Castoreum Absolute", "Patchouli Aceh", "Atlas Cedar", "Spanish Labdanum", "Opoponax", "Myrrh"],
    note: "The house\u2019s first fragrance, and its own image for it is \u201cthe exquisite pain\u201d: a single rose melting like red beeswax into cumin, incense, myrrh and patchouli.",
    source: { name: "Les Abstraits", url: "https://lesabstraits.com/products/la-douleur-exquise" },
  },
  "abstraits:04": {
    top: ["Bergamot (Ionian Coast)", "Lemon (Italy)", "Neroli", "Orange Blossom", "Baie Rose", "Cardamom", "Clove", "Cinnamon (Ceylon)", "Artemisia", "Juniper"],
    mid: ["Geranium (Morocco)", "Clary Sage Absolute (France)", "Carnation", "Violet", "Lavender de Provence"],
    base: ["Cedar Moss Absolute (Morocco)", "Vetiver (Haiti)", "Patchouli (Aceh)", "Costus", "Musk", "Benzoin", "Tonka Bean", "Vanilla"],
    note: "A floral foug\u00e8re, and the house names the region of nearly every material rather than just the material \u2014 which is unusual enough to be worth keeping as it writes them.",
    source: { name: "Les Abstraits", url: "https://lesabstraits.com/products/philosophers-walk" },
  },

  // ============================================================
  // GRANDE PARFUMS — houses/grande-parfums.html
  // ============================================================
  "grande:05": {
    top: ["Blackcurrant", "Blood Orange"],
    mid: ["Ylang Ylang", "Cacao", "Tonka", "Ceylon Cinnamon", "Milk", "Cake"],
    base: ["Siam Benzoin", "Castoreum", "Propolis", "Peru Balsam", "Myrrh", "Labdanum", "Sandalwood", "Vanilla"],
    // (read off the owner's screenshot of the page, 2026-11-08 — Fragrantica
    // turns this site's tools away, as it did for Haxan's lower list)
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Cookie-Extrait-de-Parfum-143511.html" },
  },
  "grande:09": {
    top: ["Scorched Pineapple", "Soft Tobacco Leaf"],
    mid: ["Apple Tarte Tatin Accord"],
    base: ["Tonka Bean", "Vetiver", "Oakmoss", "Beeswax"],
    note: "The house's own page gives no note list for it, so this is the fallback.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Hot-Stuff-114957.html" },
  },
  "grande:11": {
    flat: ["Balsam of Peru", "Strawberry", "Raspberry", "Black Tea", "Cinnamon", "Tobacco", "Apple", "Cloves", "Bark", "Tea", "Taif Rose", "Guatemalan Cardamom", "Raisins", "Indian Saffron", "Ambergris", "Labdanum", "Rose Petals", "Masala Chai", "Musk", "Castoreum", "Dried Fruits", "Cambodian Oud", "Beeswax", "Vanilla", "Tonka Bean", "Amber", "Tobacco Flower"],
    note: "The house's own page gives no note list for it, so this is the fallback — and the fallback gives one undivided list of twenty-seven.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.fr/parfum/Grande/Karak-Shisha-133545.html" },
  },
  "grande:14": {
    top: ["Jasmine Tea", "Peach", "Lemon", "Bergamot"],
    mid: ["Iris", "Iris Butter", "Violet Leaf", "Jasmine Sambac", "Ylang Ylang", "Geranium", "Tuberose", "Jasmine", "Rose de Mai", "Carnation", "Moroccan Rose", "Gardenia"],
    base: ["Musk", "Ambergris", "Sandalwood", "Clove", "Vetiver", "Madagascar Vanilla", "Oakmoss", "Benzoin", "Civet", "Siam", "Dark Patchouli", "Tolu Balsam", "Tonka Bean", "Cedarwood", "Labdanum"],
    note: "The house's own page describes it but gives no divided list, so this is the fallback. The owner's standout of the house.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Vintage-Memoir-124251.html" },
  },
  "grande:15": {
    top: ["Orange Blossom", "Green Mandarin", "Pear", "Guava", "Ginger", "African CO2"],
    mid: ["Baby Green Mango", "Moroccan Tea Absolute", "Lily of the Valley", "Woody Notes", "Raspberry", "Brazilian Orange"],
    base: ["White Musk"],
    note: "The house's own page lists the top notes but writes the heart and the base as prose, so the divided list is the fallback's.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/White-Label-117529.html" },
  },
  "grande:06": {
    top: ["Incense", "Spices", "Iris", "Red Berries", "Clementine", "Saffron", "Orange"],
    mid: ["Blackberry", "Dried Fruits", "Blueberry", "Liquor", "Plum", "Raisin",
          "Plum Blossom", "Sugar Cane", "Toffee", "Lily-of-the-Valley", "Strawberry",
          "Myrrh", "Fig", "Tiare Flower", "Cinnamon", "Red Rose", "Jasmine Sambac", "Fir"],
    base: ["Amber", "Tonka Bean", "Vanilla", "Guaiac Wood", "Opoponax", "Castoreum",
           "Labdanum", "Benzoin", "Teak Wood", "Cedarwood", "Musk", "Patchouli"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Cuore-100855.html" },
  },
  "grande:12": {
    top: ["Frankincense", "CO2 Extracts", "Litchi", "Sparkling Water"],
    mid: ["Olibanum", "Dates", "Rose"],
    base: ["Frankincense", "Olibanum", "Amber", "Musk"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Mystical-Incense-114955.html" },
  },

  "grande:01": {
    top: ["Raspberry", "Pink Pepper", "Sugar Cane", "Cinnamon", "Saffron", "Clove"],
    mid: ["Chocolate", "White Chocolate", "Ylang Ylang", "Brandy", "Suede", "Honey", "Oud", "Oak"],
    base: ["Leather", "Musk", "Peru Balsam", "Tonka Bean", "Cedarwood", "Labdanum", "Vanilla", "Benzoin", "Tobacco", "Honey", "Oud", "Mysore Sandalwood", "Haitian Vetiver", "Cambodian Oud"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/5-Years-Anniversary-124250.html" },
  },
  "grande:02": {
    top: ["Coffee CO2", "Allspice", "Myrrh"],
    mid: ["Coffee", "Rhum Agricole", "Cognac", "Tobacco", "Beeswax", "Raisin", "Myrtle", "Rose", "Nutmeg", "Lily of the Valley", "Cedarwood"],
    base: ["Labdanum", "Resins", "Siam Benzoin", "Amber", "Castoreum", "Madagascar Vanilla", "Tolu Balsam", "Peru Balsam", "Patchouli", "Guaiac Wood", "Tonka Bean", "Ambergris", "Opoponax", "Australian Sandalwood", "Musk"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Ambresso-91330.html" },
  },
  "grande:03": {
    top: ["Cambodian Oud"],
    mid: ["Assam Oud", "Oud", "Thailand Oud", "Siam"],
    base: ["Oud", "Laotian Oud", "Malaysian Oud", "Musk", "CO2 Extracts"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Ancient-Oud-124253.html" },
  },
  "grande:07": {
    top: ["Lemon", "Pear", "Peach", "Pink Pepper"],
    mid: ["Yellow Flowers", "Freesia", "Caramel", "Lily of the Valley"],
    base: ["Vanilla Absolute", "Musk", "Cedarwood", "Myrrh"],
    note: "Fragrantica lists this as Dreaming Maldive, singular.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Dreaming-Maldive-82597.html" },
  },
  "grande:08": {
    top: ["Blood Orange", "Grapefruit", "Sicilian Lemon"],
    mid: ["Lily-of-the-Valley", "Raspberry Leaf", "Neroli", "Tuberose", "Magnolia", "Jasmine Sambac", "White Rose", "Red Rose"],
    base: ["Tuberose", "Cashmeran", "Amber", "Patchouli", "Tonka Bean", "Vanilla", "Musk", "Dark Patchouli"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Giardino-di-Sorrento-106626.html" },
  },
  "grande:10": {
    top: ["Bergamot", "Orange Blossom", "Rosemary"],
    mid: ["Cloves", "Cypriol Oil or Nagarmotha", "Geranium", "Cedarwood"],
    base: ["Dark Patchouli", "Vetiver", "White Musk", "Labdanum", "Benzoin", "Guaiac Wood", "Amyris"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Intimate-Spell-82598.html" },
  },
  "grande:13": {
    top: ["Brown Sugar", "Raspberry Leaf", "Spices", "Rhum Agricole"],
    mid: ["Vanilla", "Guaiac Wood", "Heliotrope", "Lily of the Valley"],
    base: ["Castoreum", "Tonka Bean", "Madagascar Vanilla", "Vanilla Sauce", "Fenugreek", "Deer Musk", "Olibanum"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Vanilla-Ash-133544.html" },
  },

  // ============================================================
  // PINEWARD — houses/pineward.html
  //
  // THIS HOUSE PUBLISHES NO PYRAMIDS AT ALL. Its own Master Scent List
  // and Fragrantica both give one undivided list per fragrance, so
  // every entry below is flat. That is the house, not a gap in the
  // research — setting any of these out as Top / Mid / Base would be
  // three claims nobody has made.
  // ============================================================
  "pineward:01": {
    flat: ["Poplar Bud", "Citrus", "Pine Needles", "Ambrette", "Crushed Leaves", "Cedar"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:02": {
    flat: ["Pine Needles", "Mint", "Cedar", "Resins", "Moss"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:03": {
    flat: ["Black Hemlock Needles", "Larch Cones", "Sandarac Resin", "Momi", "Sandalwood", "Vietnamese Oud"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:04": {
    flat: ["Cedar", "Smoke", "Oakwood", "Ponderosa Pine Needles", "Vanilla"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:05": {
    flat: ["Leather", "Myrrh", "Patchouli", "Fir", "Oolong Tea", "Opoponax", "Smoke", "Pine Needles", "Salvia Absolute", "Oakmoss"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:07": {
    flat: ["Morel Mushroom", "Decayed Rose", "Leather", "Tobacco", "Smoke", "Pineboard", "Incense", "Sweet Myrrh", "Blood Cedar", "Dried Needles", "Rotting Wood (Oud)"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:08": {
    flat: ["Lemon Peel", "Juniper", "Rosemary", "Lavender", "Juniper Berry", "Sandalwood", "Patchouli"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Juniperus-99963.html" },
  },
  "pineward:09": {
    flat: ["Fir Balsam", "Black Hemlock", "Lapsang Souchong", "Moss", "Incense", "Bitter Myrrh"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:13": {
    flat: ["Baked Apple", "Pine", "Frankincense", "Fir", "Spices", "Resin", "Myrrh", "Cedar", "Amber", "Himalayan Nard (Jatamansi)", "Ambergris", "Poplar"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Sturbridge-99964.html" },
  },
  "pineward:14": {
    flat: ["Orange", "Fir", "Pine", "Ginger", "Clove", "Musk", "Oakmoss", "Anise", "Vetiver"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/White-Fir-83392.html" },
  },
  "pineward:15": {
    flat: ["Sheep Wool", "Lanolin", "Raspberry", "Lavender", "Honey", "Brown Sugar", "Amber", "Beeswax", "Sweetgrass"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:16": {
    flat: ["Hay", "Honey", "Oat", "Wheat", "Hazelnut", "Almond", "Lavender", "Grass", "Indian Saffron"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Hayloft-83386.html" },
  },
  "pineward:19": {
    flat: ["Hay", "Oatmeal", "Hazelnut", "Bergamot", "Lavender", "Herbal Tea", "Westfarthing Leaf (Tobacco)", "Seed Cake", "Jasmine", "Orris", "Honey"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:25": {
    flat: ["Sweet Yuzu", "Bergamot", "Juniper Berry", "Ivy", "Eucalyptus", "Waterlily", "Goldenrod", "Heliotrope", "Seaweed", "Cedar", "Oakmoss"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },

  "pineward:10": {
    flat: ["Pine", "Juniper", "Bergamot", "Carnation", "Geranium", "Chamomile", "Hay", "Tobacco", "Silver Fir", "Lavender", "Amber", "Vetiver", "Sandalwood", "Oakmoss", "Patchouli"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:11": {
    flat: ["Pine Needles", "Juniper Scales", "Vetiver", "Myrtle", "Soil", "Swamp Water"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:17": {
    flat: ["Hay", "Hot Cocoa", "Vanilla", "Sweet Vernalgrass", "Bison Grass", "Acorn Nut Bread", "Nutmeg", "Cardamom", "Spikenard", "Raisin", "Tonka", "Oakmoss"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:18": {
    flat: ["Apricot Preserve", "Blackberry Jam", "Raw Honey", "Propolis", "Beeswax", "Sweetgrass", "Hay Bales", "Bran Wheat", "Oat Grains", "Bourbon Vetiver", "Maté Tea", "Oakmoss"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:20": {
    flat: ["Beeswax", "Tobacco", "Hay", "Maple", "Barley", "Hops", "Peat", "Pine Needles", "Poplar Buds"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Steading-64597.html" },
  },
  "pineward:21": {
    flat: ["Cranberry", "Nutmeg", "Balsam Fir", "Plum", "Cloves", "Blood Orange"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Christmas-Wine-64601.html" },
  },
  "pineward:22": {
    version: "2025 Icing Edition",
    flat: ["Ginger", "Cinnamon", "Cloves", "Nutmeg", "Wheat Absolute", "Molasses Distillate", "Brown Sugar", "Black Walnut", "Milk Accord", "Butter", "Vanilla", "Icing"],
    note: "The most recent of the Gingerbreads, and the one the house lists.",
    source: { name: "Pineward", url: "https://www.pinewardperfume.com/shop/p/gingerbread" },
  },
  "pineward:23": {
    version: "2025 Edition",
    flat: ["Cranberry", "Champaca", "Cherry Compote", "Raspberry", "Fir Balsam", "Chocolate", "Davana Attar", "Oakmoss", "Tolu Balsam", "Rose", "Sandalwood", "Frankincense"],
    note: "The 2025 Edition, which the house says carries more red champaca absolute, a finer cocoa absolute, storax from Liquidambar orientalis and Mysore sandalwood. The 2021 is a shorter list without the storax, tolu, rose or sandalwood.",
    source: { name: "Pineward", url: "https://pinewardperfume.com/products/gluhwein" },
  },

  "pineward:24": {
    flat: ["Cloves", "Rum", "Cinnamon", "Agarwood (Oud)", "Hazelnut"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Revelries-75631.html" },
  },
  "pineward:26": {
    flat: ["Juniper Berries", "Juniper Needles", "Sea Water", "Bladderwrack", "Coastal Cypress", "Oyster Mushroom", "Water Pepper", "Blue Gum Eucalyptus", "Pacific Ambergris", "Irish Sea Moss", "Sandalwood"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:27": {
    flat: ["Fresh Ginger", "Neroli Blossom", "Bergamot Peel", "Blood Orange", "Himalayan Cedar", "Rosemary", "Leather", "Oakmoss"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:28": {
    flat: ["Subalpine Fir", "Bergamot", "Black Pepper", "Cedar Leaf (Thuja)", "Sandalwood", "Vetiver", "Ambrette", "Moss"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:29": {
    flat: ["Green Apple", "Benzoin", "Patchouli", "Sandalwood", "Cedar"],
    source: { name: "Pineward", url: "https://pinewardperfume.com/products/akero" },
  },
  "pineward:30": {
    flat: ["Fresh Red Apple", "Tobacco", "Fir Balsam", "Rum Resin", "Dried Fruits"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:31": {
    flat: ["Fir", "Balsam Fir", "Spruce", "Black Tea", "Smoke", "Chamomile", "Incense", "Musk", "Lavender", "Vanilla", "Oakmoss"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Caravansary-93734.html" },
  },
  "pineward:32": {
    flat: ["Suede", "Leather", "Clementine", "Tobacco Leaf", "Ambergris", "Pine", "Saffron", "Passionfruit", "Blood Orange", "Fir", "Sandalwood", "Cedar", "Cedarwood", "Jasmine", "White Lotus"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Clemenpine-83188.html" },
  },
  "pineward:33": {
    flat: ["Coffee", "Tobacco", "Cedar", "Patchouli", "Resins", "Spices", "Frankincense", "Guaiac Wood", "Vanilla"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Coffee-Tabac-99924.html" },
  },
  "pineward:34": {
    flat: ["Clementine", "Juniper", "Tomato Leaf", "Vetiver", "Sandalwood", "Ambergris"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Delfin-o-83372.html" },
  },
  "pineward:35": {
    flat: ["Noble Fir", "Scotch Pine", "Expressed Citron", "Blond Tobacco", "Botanical Musk", "Vetiver"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },

  "pineward:36": {
    flat: ["Cedar Planks", "Sawdust", "Smouldering Logs", "Edelwood Oil", "Amber", "Black Walnut", "Mahogany", "Labdanum"],
    source: { name: "Pineward", url: "https://pinewardperfume.com/products/gristmill" },
  },
  "pineward:38": {
    flat: ["Cypress", "White Grapefruit", "Juniper", "Nootka", "Seaweed", "Pine", "Cedar", "Sandalwood"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Icefall-83388.html" },
  },
  "pineward:39": {
    flat: ["Climbing Ivy", "Green Tea", "Spearmint", "Lime Rind", "Lemon Verbena", "Waterlily", "Emerald Cypress", "Mugo Pine", "Cedarwood", "Oakmoss", "Treemoss", "Cedarmoss"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },

  "pineward:41": {
    flat: ["Oakmoss", "Alpine Sandwort", "Wild Grass", "Green Wheat", "Orange Blossom", "Fir Balsam", "Tomato Leaf", "Azure Bluet", "Mountain Wildflowers"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:42": {
    flat: ["Chocolate", "Peppermint", "Patchouli", "Vanilla", "Spices", "Resins", "Malt", "Cedar"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Mint-Cocoa-99948.html" },
  },
  "pineward:44": {
    flat: ["Ponderosa Resin", "Ponderosa Needles", "Cedarwood", "Bourbon Vanilla", "Strawberry", "Cinnamon Attar", "Butterscotch", "Beeswax", "Raisin Cookies"],
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:45": {
    flat: ["Pumpkin Flesh", "Pumpkin Seed", "Brown Sugar", "Vetiver", "Osmanthus", "Cedar", "Sandalwood", "Patchouli", "Hay", "Black Soil", "Corn Silk", "Corn Silage", "Oud"],
    note: "October 2025, semi-limited. The house says it is built on two pumpkin extracts of its own making, flesh and seed, with brown sugar and a blackstrap molasses distillate \u2014 and \u201cNOT about pumpkin pie spices or vanilla chai sweetness\u201d. Fragrantica has no page for it yet.",
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:46": {
    flat: ["Parchment", "Paper", "Leather", "Tobacco", "Black Tea", "Sandalwood", "Cedar", "Orris Root", "Rice", "Ambrette", "Coffee", "Oakmoss", "Nagarmotha"],
    note: "Left on the fallback on purpose: a search of the house's own list came back with Cotswold's notes and Cotswold's description under this name, which is a conflation rather than a source.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Tome-115784.html" },
  },
  "pineward:47": {
    flat: ["Tobacco", "Lapsang Souchong Tea", "Molasses", "Honey", "Raisin"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Treacle-71217.html" },
  },
  "pineward:48": {
    version: "2025 revision",
    flat: ["Ambergris", "Cypress", "Vanilla", "Clove", "Labdanum", "Fir", "Dragon\u2019s Blood Resin", "Sandalwood", "Tonkin Musk", "Vintage Mousse de Saxe"],
    note: "The January 2025 revision, which the house calls a complete rework: a new cypress supplier, a custom vintage Mousse de Saxe base, Mysore sandalwood and dragon\u2019s blood resin. The 2021 has none of those last four.",
    source: { name: "Pineward", url: "https://pinewardperfume.com/products/velvetine" },
  },

  "pineward:37": {
    flat: ["Juniper", "Wet Stone", "Musk", "Ambrette", "Bluebell", "Lichen", "Watercress", "Yarrow", "Pine"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Holy-Cross-126424.html" },
  },
  "pineward:40": {
    flat: ["Cold-Pressed Lime", "Black Cherry", "Ginger Root", "Rum", "Cola", "Neroli Blossom", "Bitter Orange", "Sugar", "Vanilla", "Nutmeg", "Coriander", "Cinnamon"],
    source: { name: "Pineward", url: "https://pinewardperfume.com/products/lime-cola" },
  },

  "pineward:06": {
    flat: ["Silver Fir", "Moss", "Lichen", "Pine Needles", "Wet Soil", "Damp Vegetation"],
    note: "Fanghorn II, not the 2020 Fanghorn: the house made it to replace the original after one of the key ingredients became unavailable, so they are two fragrances rather than two versions.",
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:12": {
    flat: ["Sandarac", "Tamarack", "Balsam", "Snoqualmie Forest Evergreens"],
    note: "The house names these in its own description rather than as a note list.",
    source: { name: "Pineward, Master Scent List", url: "https://pinewardperfume.com/pages/master-scent-list" },
  },
  "pineward:43": {
    flat: ["Mint", "Mango", "Litchi", "Ambergris", "Cassis", "Rhubarb", "Sandalwood"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Pineward-Perfumes/Noki-83375.html" },
  },

  "grande:04": {
    top: ["Saffron", "Cherry", "Cocoa"],
    mid: ["Dark Chocolate", "Osmanthus", "Jasmine", "Rose"],
    base: ["Sandalwood", "Vanilla", "Amberwood"],
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Grande/Choco-Powder-124252.html" },
  },

  // ============================================================
  // TOMBSTONE — houses/tombstone.html
  //
  // The house's own site first, as always; it publishes a divided list
  // for Sweet Coffin and No Need to Come By. For Sing at My Funeral it
  // names the top and the heart and only DESCRIBES the base ("earthy
  // and woody elements"), so the house's two tiers stand above and
  // Fragrantica's full list below — the arrangement Haxan and Ataraxia
  // use. 3 Feet 5 and Evergrow have no page on the house's site that
  // could be found, so theirs are the fallback's.
  // ============================================================
  "tombstone:01": {
    top: ["Heliotrope"],
    mid: ["Jasmine", "Mimosa"],
    base: ["Orris", "Smoke"],
    note: "The house\u2019s own site has no page for it that could be found, so this is the fallback. The name is a height: three feet five, a child of five to seven \u2014 the age, the house says, of a first conscious meeting with death.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/TOMBSTONE/3-Feet-5-103665.html" },
  },
  "tombstone:02": {
    top: ["Galbanum", "Bergamot"],
    mid: ["Rose", "Labdanum", "Orris"],
    base: ["Oakmoss", "Patchouli", "Musk"],
    note: "The house\u2019s own site has no page for it that could be found, so this is the fallback. A green chypre, on decay feeding what grows next \u2014 the house\u2019s card for it reads \u201cFade and flourish, forever growing\u201d.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/TOMBSTONE/Evergrow-103666.html" },
  },
  "tombstone:03": {
    top: ["Mint", "Thyme", "Pepper", "Turpentine"],
    mid: ["Myrrh", "Olibanum", "Jasmine"],
    base: ["Patchouli", "Tonka Beans", "Sandalwood"],
    source: { name: "TOMBSTONE", url: "https://tombstonefragrances.shop/products/no-need-to-come-by-1" },
  },
  "tombstone:04": {
    say: "The house\u2019s own notes",
    top: ["Mint", "Honey", "Neroli"],
    mid: ["Jasmine", "Lily of the Valley", "Orris"],
    note: "The house names no materials for the base; it says only that it is \u201cearthy and woody elements, marking a warm return to the earth\u201d. The full list below is the fallback\u2019s. The perfumer, Yenchi Lin, pictures her own funeral with a light spirit and a joyful air.",
    source: { name: "TOMBSTONE", url: "https://tombstonefragrances.shop/products/sing-at-my-funeral-1" },
    also: {
      say: "Interpreted notes",
      top: ["Honey", "Neroli", "Mint"],
      mid: ["Lily", "Jasmine", "Orris"],
      base: ["Amber", "Cedarwood", "Vetiver"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/TOMBSTONE/Sing-at-My-Funeral-103669.html" },
    },
  },
  "tombstone:05": {
    top: ["Willow Bark", "Apricot"],
    mid: ["Moldy Cedarwood", "Nutmeg"],
    base: ["Dead Water"],
    note: "Xiao Lan\u2019s, \u201cto illustrate the sweet coffin she wishes to return to\u201d \u2014 dusty and rotten-woody, with nutmeg running from top to bottom.",
    source: { name: "TOMBSTONE", url: "https://tombstonefragrances.shop/products/product_96dfccf6-9558-1964-5d89-1505be7abf53" },
  },

  // ============================================================
  // QIMU & MUSICIANS — houses/qimu-and-musicians.html
  //
  // Vocal's list is off the house's own page. The other three have none
  // that could be CHECKED: the house's site could not be read from here,
  // no fallback carries them, and the one list that turned up for
  // Drummer came from a search summary that the page it named did not
  // bear out. A list nobody can check is the one thing this file does
  // not carry, so they say so and name the house's page, which is where
  // the lists will be.
  // ============================================================
  "qimu:01": {
    missing: "No information as of yet.",
    note: "Nothing that could be checked names its materials.",
    source: { name: "Qimu & Musicians", url: "https://qimunmusicians.com/collections/all" },
  },
  "qimu:02": {
    top: ["Mint", "Lily of the Valley"],
    mid: ["Saffron", "Violet"],
    base: ["Orris", "Musk"],
    source: { name: "Qimu & Musicians", url: "https://qimunmusicians.com/products/vocal" },
  },
  "qimu:03": {
    missing: "No information as of yet.",
    note: "Nothing that could be checked names its materials.",
    source: { name: "Qimu & Musicians", url: "https://qimunmusicians.com/collections/all" },
  },
  "qimu:04": {
    missing: "No information as of yet.",
    note: "Nothing that could be checked names its materials.",
    source: { name: "Qimu & Musicians", url: "https://qimunmusicians.com/collections/all" },
  },

  // ============================================================
  // OM PARFUMS (2026-10-10). The house's own page first, where one could
  // be read; Fragrantica beneath it, as Ataraxia's are split. Nymphaea
  // Caerulea, Cannabis Café and Smoke Oud have no key: the house lists
  // the first two with no notes, its Smoke Oud page could not be found,
  // and no fallback carries any of the three — so their windows say the
  // notes have not been found yet. The house's site and Fragrantica could
  // only be read through search summaries from here.
  // ============================================================
  "om:02": {
    say: "The house’s own notes",
    flat: ["Rum", "Black Cherry", "Whiskey", "Anise", "Tobacco", "Patchouli", "Cedar Wood", "Benzoin", "Tolu Balsam", "Oakmoss", "Cashmeran", "Cabreuva", "Labdanum", "Burnt Sugar", "Suede", "Animal Notes", "Oak Barrel"],
    note: "Extrait de parfum at 25%. The house’s line for it: “Think of Hemingway and his women, think of Papa Doble” — the black cherry drink made for him — and its rum material, it says, runs “from Jamaican Rum Extract to its absolute form”.",
    source: { name: "OM Parfum", url: "https://omparfumfragrances.com/products/lust-%E8%89%B2%E6%85%BE" },
    also: {
      say: "Interpreted notes",
      flat: ["Black Cherry", "Tobacco", "Whiskey", "Tolu Balsam", "Burnt Sugar", "Rum", "Wood Barrel", "Labdanum", "Oak", "Animal Notes", "Anise", "Patchouli", "Cashmeran", "Cabreuva", "Benzoin", "Suede", "Oakmoss", "Cedar"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/OM-Parfum/Lust-109626.html" },
    },
  },
  "om:03": {
    say: "The house’s own notes",
    flat: ["Epic Banana", "Fresh Apple", "Barbecue Smoke", "Olibanum Vulcain", "Styrax Resinoid", "Cade Oil", "Copaiba Balsam", "Underground Tunnel", "Tomato Leaf Absolute", "Fruity Notes", "Amber Fossil", "Guaiac Wood", "Storax Resin", "Vetiver Indonesia", "Woody Notes", "Benzoin Sumatra", "Osmanthus Absolute", "Huang Qi", "Laos Oud", "Selani Safi Oud", "Beeswax", "Oakmoss", "Civette", "Castoreum"],
    note: "A collaboration with DeVulgares Parfums Berlin, 2024, in a limited run. The house marks its civet and castoreum as synthetic, and says its Amber Fossil is drawn from tree resin fossilised some 35 million years ago, in the Himalayas.",
    source: { name: "OM Parfum", url: "https://omparfumfragrances.com/products/burnana" },
    also: {
      say: "Interpreted notes",
      flat: ["Banana", "Smoke", "Guaiac Wood", "Beeswax", "Castoreum", "Styrax", "Cade Oil", "Copaiba Balm", "Oakmoss", "Oud", "Osmanthus", "Olibanum", "Apple", "Civet", "Laotian Oud", "Benzoin", "Amber", "Tomato Leaf", "Vetiver"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/OM-Parfum/Burnana-105510.html" },
    },
  },
  "om:05": {
    say: "The house’s own notes",
    missing: "The house’s page names more than a hundred materials, and could not be read whole from here.",
    note: "The house says it is highly concentrated, with 30 percent of raw materials, and that its name stands for a time of hardship — misfortune, separation, illness slow to heal.",
    source: { name: "OM Parfum", url: "https://omparfumfragrances.com/products/x" },
    also: {
      say: "Interpreted notes",
      flat: ["Cocoa", "Indian Oud", "Thailand Oud", "Cambodian Oud", "Castoreum", "Paprika", "Goat’s Milk", "Civet", "Hinoki Incense", "Amyris", "Plum", "Jasmine", "Butter", "Orris", "Guaiac Wood", "Oak", "Sichuan Pepper", "Sandalwood", "Patchouli", "Cheese", "Vanilla", "Oakmoss", "Jonquil", "Amber", "Lemon", "Cedarwood", "Cedar"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/OM-Parfum/Dark-Night-of-the-Soul-105508.html" },
    },
  },
  "om:06": {
    flat: ["Benzoin", "Apricot", "Peach", "Butterscotch", "Peppermint", "Cacao", "Indian Oud", "Vetiver", "Oud", "Linden Blossom", "Gardenia", "Champaca", "Coconut Milk", "Sandalwood", "Patchouli", "Tobacco"],
    note: "The house’s own page for it could not be found from here, so these are Fragrantica’s. Fragrantica says it is drawn from the Tao Te Ching’s thoughts on how nothing in a life lasts.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/OM-Parfum/This-Too-Shall-Pass-105509.html" },
  },
  "om:07": {
    say: "The house’s own notes",
    flat: ["Bergamot", "Linden Blossom", "Jasmine Flower", "Apricot", "White Lilac", "Green Tea", "Osmanthus Flower", "Buddhawood", "Sandalwood", "Clary Sage Absolute", "Mate Absolute", "Iso E Super", "Amberwood", "Cannabis", "Benzoin Sumatra", "Vanilla", "Thai Oud", "Clean Musk"],
    note: "The first of the house’s Berlin Map series, after the linden trees of Unter den Linden; extrait at 25%. The house’s list names Amberwood as Symrise’s Amberwood F.",
    source: { name: "OM Parfum", url: "https://omparfumfragrances.com/products/when-the-linden-blooms-%E6%A4%B4%E6%A8%B9%E8%8A%B1%E5%BD%B1" },
    also: {
      say: "Interpreted notes",
      flat: ["Linden Blossom", "Osmanthus", "Apricot", "Sandalwood", "Green Tea", "Mate", "Clary Sage", "Musk", "Cannabis", "Iso E Super", "Vanilla", "Jasmine", "Bergamot", "Benzoin", "Lilac", "Oud", "Amberwood"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/OM-Parfum/When-The-Linden-Blooms-104172.html" },
    },
  },
  "om:08": {
    flat: ["Passion Fruit", "Gardenia", "Lava Cake", "Orange Flower", "Cocktail Accord", "Patchouli Sumatra", "Patchouli Coeur", "Sandalwood", "Civet Absolute", "Tobacco Absolute", "Cacao Absolute", "Vanilla Absolute", "Benzoin Sumatra", "Musk", "Brunei Oud", "Oud Siliguri", "Brachin Oud"],
    note: "The materials the house’s page names, read through a search summary — its own order and wording may differ. Extrait at 45%, one batch only: “the first scent of a Religious Trilogy from our Oudtopia”. The house marks its civet as synthetic.",
    source: { name: "OM Parfum", url: "https://omparfumfragrances.com/products/passion-oud" },
  },

  // ============================================================
  // OUTSIDER PARFUM (2026-10-10), OM Parfum's sister house, on the same
  // site. Every list is flat, the house's and Fragrantica's alike. Draco's
  // own page could not be found, so its list is Fragrantica's alone.
  // ============================================================
  "outsider:01": {
    say: "The house’s own notes",
    flat: ["Lava", "Shiso Leaf", "Geranium", "Turmeric", "Birch Tar", "Cacao Resinoid", "Java Vetiver", "Styrax Resinoid", "Metallic Notes", "Dry Tea Leaves", "Mate Absolute", "Vanilla", "Oud Accord", "Oakmoss"],
    note: "The second of the house’s Mythical Creatures, after the Fuzanglong. The house’s list writes its shiso as an essential oil, its turmeric as a CO₂ extract and its vetiver as Vetiver Java.",
    source: { name: "Outsider Parfum", url: "https://omparfumfragrances.com/products/dragons-breath-%E9%BE%8D%E4%B9%8B%E6%81%AF" },
    also: {
      say: "Interpreted notes",
      flat: ["Metallic Notes", "Birch Tar", "Geranium", "Turmeric", "Vanilla", "Oakmoss", "Styrax", "Cacao", "Shiso", "Mate", "Lava", "Tea", "Oud", "Java Vetiver Oil"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Outsider-Parfum/Dragon-s-Breath-138900.html" },
    },
  },
  "outsider:02": {
    flat: ["Frankincense", "Green Apple", "Water Notes", "Patchouli", "Castoreum", "Lavender", "Geranium", "Leather", "Tobacco", "Civet", "Musk", "Pea", "Oud", "Texas Cedar", "Cade Oil", "Evernyl", "Himalayan Cedar"],
    note: "The first of the house’s Mythical Creatures, after Ladon. Its own page on the house’s site could not be found from here, so these are Fragrantica’s.",
    source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Outsider-Parfum/Draco-138898.html" },
  },
  "outsider:03": {
    flat: ["Clove", "Gardenia", "Orange Juice", "Dirty Chocolate", "Sandalwood", "Smoke", "Leather", "Dulce de Leche", "Civette", "Tobacco Leaf", "Creamy Cream", "Woody Notes", "Dark Patchouli", "Whiskey", "Cashmeran"],
    note: "A holiday edition of 2024, since discontinued. The house marks its civet as synthetic and vegan.",
    source: { name: "Outsider Parfum", url: "https://omparfumfragrances.com/products/chocolate-crotch-coming-12-7" },
  },
  "outsider:04": {
    say: "The house’s own notes",
    flat: ["Clean Fresh Air", "Bergamot", "Lime", "Sweet Orange", "Neroli", "Muguet", "Angelica Root", "Leather", "Orange Flower Absolute", "Atlas Cedarwood Absolute", "Patchouli", "Saffron", "Pine Tree", "Soil", "Vetiver", "Cashmeran", "Musk", "Oakmoss"],
    note: "After the animal trials of the Middle Ages. The house says it has “upgraded most materials”, that its orange flower absolute is Egyptian, and that its Bourbon vetiver is highly dosed.",
    source: { name: "Outsider Parfum", url: "https://omparfumfragrances.com/products/guilty-as-charged-%E9%9D%9E%E7%90%86%E6%80%A7%E9%82%8F%E8%BC%AF" },
    also: {
      say: "Interpreted notes",
      flat: ["Lily of the Valley", "Orange Blossom", "Angelica Root", "Sweet Orange", "Atlas Cedar", "Patchouli", "Cashmeran", "Bergamot", "Saffron", "Oakmoss", "Leather", "Vetiver", "Neroli", "Musk", "Lime", "Pine", "Airy Note", "Soil Tincture"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Outsider-Parfum/Guilty-As-Charged-138901.html" },
    },
  },
  "outsider:05": {
    say: "The house’s own notes",
    flat: ["Amaretto", "Vanilla", "Coffee", "Texas Cedarwood", "Sandalwood", "Jasmine", "Popcorn", "Musk", "White Chocolate"],
    source: { name: "Outsider Parfum", url: "https://omparfumfragrances.com/products/amaretto-coffee" },
    also: {
      say: "Interpreted notes",
      flat: ["White Chocolate", "Sandalwood", "Amaretto", "Vanilla", "Jasmine", "Popcorn", "Coffee", "Musk", "Texas Cedar"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Outsider-Parfum/Amaretto-Coffee-138894.html" },
    },
  },

  // ============================================================
  // LOST TRIBE (2026-10-10). The house divides Pan's Labyrinth and Dirty
  // Soda and gives the other three one list each. Kong has no key: no
  // list could be found for it anywhere, only a retailer's prose, which
  // is not a list of notes.
  // ============================================================
  "lost-tribe:02": {
    say: "The house’s own notes",
    flat: ["Oud Accord", "Incense", "Benzoin", "Vanilla", "Amber", "Leather", "Rose"],
    note: "Part of the house’s Pure Parfum line, made with a New York watch collector known as “The Watch King”. The house’s description also names French vanilla, tonka, Peru balsam and allspice, which its list does not.",
    source: { name: "Lost Tribe", url: "https://losttribeperfumes.com/products/watch-king" },
    also: {
      say: "Interpreted notes",
      flat: ["Leather", "Incense", "Oud", "Allspice", "Benzoin", "Rose", "Peru Balsam", "Tonka Bean", "Vanilla", "Amber"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Lost-Tribe/Watch-King-138620.html" },
    },
  },
  "lost-tribe:03": {
    version: "The original, 2025",
    say: "The house’s own notes",
    top: ["Bergamot", "Rose Otto", "Powder Accord", "Bitter Almond", "White Ambergris"],
    mid: ["Lavender", "Coumarin", "Rose Absolute", "Ylang Ylang", "Patchouli"],
    base: ["Sri Lankan Sandalwood", "Siberian Musk", "Malaysian Oud", "French Oakmoss", "Pine Tree Moss", "Fir", "Labdanum", "Bakhoor Tincture"],
    note: "Made with Rajesh Balkrishnan: a modern fougère round a powder accord of the house’s own. A second version, Pan’s Labyrinth v2, has followed, and is said to keep the same formula. The house writes its lavender as an essential oil and its sandalwood as Sri Lankan Santal.",
    source: { name: "Lost Tribe", url: "https://losttribeperfumes.com/products/pan-s-labyrinth" },
    also: {
      say: "Interpreted notes",
      top: ["Bitter Almond", "Rose Oil", "Ambergris", "Bergamot"],
      mid: ["Lavender", "Rose", "Patchouli", "Coumarin", "Ylang-Ylang"],
      base: ["Natural Musk", "Sandalwood", "Malaysian Oud", "Bakhoor", "Oakmoss", "Labdanum", "Fir"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Lost-Tribe/Pan-s-Labyrinth-119063.html" },
    },
  },
  "lost-tribe:04": {
    top: ["Lime", "Sweet Orange", "Bergamot", "Pink Pepper"],
    mid: ["Cassia", "Coriander Seed", "Neroli", "Clove"],
    base: ["Malaysian Cola Oud", "Thai Cola Oud", "Vanilla", "Tonka Bean", "Benzoin", "Patchouli", "Sandalwood", "Cedar"],
    note: "Fragrantica carries no page for it.",
    source: { name: "Lost Tribe", url: "https://losttribeperfumes.com/products/dirty-soda" },
  },
  "lost-tribe:05": {
    say: "The house’s own notes",
    flat: ["Frankincense", "Lavender", "Bergamot", "Petitgrain", "Pink Peppercorn", "Black Ambergris", "Fir", "Intrepid Cypress", "Patchouli", "Black Spruce", "Juniper", "Clary Sage", "Mint-Sandalwood Co-Distillation", "Mongolian Musk", "Pontianak Oud", "Oakmoss", "Atlas Cedar", "Vetiver", "Thyme", "Sultan Qaboos Bakhoor Tincture"],
    note: "Made in 2024 in a run of 32 bottles, since discontinued.",
    source: { name: "Lost Tribe", url: "https://losttribeperfumes.com/products/equatorial" },
    also: {
      say: "Interpreted notes",
      top: ["Frankincense", "Lavender", "Pink Pepper", "Bergamot", "Petitgrain", "Ambergris"],
      mid: ["Fir", "Cypress", "Black Spruce", "Juniper", "Clary Sage", "Patchouli"],
      base: ["Mint", "Oakmoss", "Vetiver", "Sandalwood", "Natural Musk", "Agarwood (Oud)", "Atlas Cedar", "Thyme", "Incense"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Lost-Tribe/Equatorial-114769.html" },
    },
  },
  "lost-tribe:06": {
    say: "The house’s own notes",
    flat: ["Sandalwood", "Costus Root", "Lavender", "Iris", "Rose", "Ylang Ylang", "Benzoin", "Vanilla"],
    note: "Pure Parfum, with no oud, no animalic notes and no synthetics, the house says, and over 25 grams of sandalwood oil in every 50ml bottle; its powder is an accord of its own, with orris butter at 15% irones.",
    source: { name: "Lost Tribe", url: "https://losttribeperfumes.com/products/santal-absolu" },
    also: {
      say: "Interpreted notes",
      flat: ["Benzoin", "Sandalwood", "Vanilla", "Ylang Ylang", "Lavender", "Costus", "Rose", "Iris"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Lost-Tribe/Santal-Absolu-138024.html" },
    },
  },
  "apoteker-tepe:01": {
    say: "The house’s own notes",
    flat: ["Yuzu", "Pear", "Ginger Root", "Sweet Birch", "Hinoki", "Peat", "Vetiver", "Incense", "Smoke", "Hiba Cedar", "Pine Needle", "Green Oakmoss", "Kuromoji (Spicebush)"],
    source: { name: "Apoteker Tepe", url: "https://www.apotekertepe.net/product/kogen" },
    also: {
      say: "Interpreted notes",
      flat: ["Hinoki", "Oakmoss", "Incense", "Pine", "Vetiver", "Ginger", "Cedar", "Peat", "Hiba", "Birch", "Smoke", "Pear", "Yuzu"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Apoteker-Tepe/Kogen-138023.html" },
    },
  },
  "apoteker-tepe:02": {
    say: "The house’s own notes",
    flat: ["Pine Smoke", "Incense", "Balsam Fir", "Labdanum", "Guaiacwood"],
    source: { name: "Apoteker Tepe", url: "https://www.apotekertepe.net/product/the-holy-mountain" },
    also: {
      say: "Interpreted notes",
      flat: ["Incense", "Pine", "Balsam Fir", "Guaiac Wood", "Labdanum"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Apoteker-Tepe/The-Holy-Mountain-33606.html" },
    },
  },
  "apoteker-tepe:03": {
    say: "The house’s own notes",
    flat: ["Copal Incense", "Marigold", "Olibanum", "Wood Smoke"],
    note: "Fragrantica carries no page for it.",
    source: { name: "Apoteker Tepe", url: "https://www.apotekertepe.net/product/brother-night" },
  },
  "apoteker-tepe:04": {
    say: "The house’s own notes",
    flat: ["Costus Root", "Siam Wood", "Hinoki", "Smoldering Paper", "Cardamom"],
    source: { name: "Apoteker Tepe", url: "https://www.apotekertepe.net/product/karasu" },
    also: {
      say: "Interpreted notes",
      flat: ["Paper", "Costus", "Hinoki", "Woody Notes", "Cardamom"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Apoteker-Tepe/Karasu-38581.html" },
    },
  },
  "apoteker-tepe:05": {
    say: "The house’s own notes",
    flat: ["Madonna Lily", "Jasmine Grandiflorum", "Orris Butter", "Sandalwood Mysore"],
    source: { name: "Apoteker Tepe", url: "https://www.apotekertepe.net/product/the-peradam" },
    also: {
      say: "Interpreted notes",
      flat: ["Orris", "Jasmine", "Sandalwood", "Lily"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Apoteker-Tepe/The-Peradam-33605.html" },
    },
  },
  "apoteker-tepe:06": {
    say: "The house’s own notes",
    flat: ["Amber", "Olibanum", "Oakmoss", "Whiskey", "Cocoa"],
    source: { name: "Apoteker Tepe", url: "https://www.apotekertepe.net/product/pale-fire" },
    also: {
      say: "Interpreted notes",
      flat: ["Cacao", "Whiskey", "Amber", "Olibanum", "Oakmoss"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Apoteker-Tepe/Pale-Fire-38580.html" },
    },
  },
  "apoteker-tepe:07": {
    say: "The house’s own notes",
    flat: ["Citrus", "Shiso", "Birch", "Mint", "Pine", "Cedar", "Musk"],
    source: { name: "Apoteker Tepe", url: "https://www.apotekertepe.net/product/anabasis" },
    also: {
      say: "Interpreted notes",
      flat: ["Shiso", "Mint", "Pine", "Citrus", "Musk", "Cedar", "Birch"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Apoteker-Tepe/Anabasis-33608.html" },
    },
  },
  "apoteker-tepe:08": {
    say: "The house’s own notes",
    flat: ["Violet Leaf", "Water Lily", "Mushroom", "Patchouli", "Wet Earth"],
    source: { name: "Apoteker Tepe", url: "https://www.apotekertepe.net/product/after-the-flood" },
    also: {
      say: "Interpreted notes",
      flat: ["Soil Tincture", "Water Lily", "Boletus Edulis", "Violet Leaf", "Patchouli"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Apoteker-Tepe/After-the-Flood-33603.html" },
    },
  },

  // ============================================================
  // PRIN LOMROS — houses/prin-lomros.html (2026-12-08): three houses on
  // one page, each filed under its own — "strangers:NN", "prissana:NN",
  // "prin:NN" — NN the fragrance's part on that page, counted across all
  // three (Strangers 01–12, Prissana 13–24, PRIN 25–36). Haxan,
  // "prissana:18", was "individual:03" until it moved here — to PRIN at
  // first, and the same day to Parfum Prissana, where the house files it.
  // ============================================================
  "strangers:01": {
    flat: ["Amber", "Vanilla", "Heliotrope", "Black Tea", "Macarons", "Gaiacwood",
           "Tonka Bean", "Orange Blossom", "Patchouli", "Tobacco", "Canelé", "Rose",
           "Lavender", "Hazelnut", "Affogato", "Crème Brûlée"],
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/a-la-folie/" },
  },

  "strangers:02": {
    flat: ["Peach", "Apple Blossom", "Orris", "Orange Blossom", "Mimosa", "Broom", "Narcissus",
           "Vanilla", "Mandarin", "Heliotrope", "Honey", "Musk", "Gorse", "Amber",
           "Lily of the Valley", "Heather"],
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/a-sorta-fairytale-in-hyde-park/" },
  },

  "strangers:03": {
    flat: ["Golden Mango", "Marian Plum", "Pomelo", "Orange Flower", "Bergamot",
           "Passion Fruit", "Tuberose", "Gardenia", "Incense", "Myrrh", "Rose", "Amber",
           "Sandalwood", "Mandarin"],
    note: "The house says it is being discontinued.",
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/aroon-sawat-%e0%b8%ad%e0%b8%a3%e0%b8%b8%e0%b8%93%e0%b8%aa%e0%b8%a7%e0%b8%b1%e0%b8%aa%e0%b8%94%e0%b8%b4%e0%b9%8c/" },
  },

  "strangers:04": {
    flat: ["Yuzu", "Gaiacwood", "Musk", "Cedarwood", "Jasmine", "Vanilla", "Black Tea",
           "Vetiver", "Frankincense", "Hedione", "Mate Absolute"],
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/autumn-tea-and-yuzu-vanilla/" },
  },

  "strangers:05": {
    flat: ["Hay Absolute", "Plum", "Espresso", "Tobacco", "Hazelnut", "Leather", "Patchouli",
           "Incense", "Dark Chocolate", "Tar", "Castoreum", "Cognac", "Labdanum", "Beeswax",
           "Cherry", "Amber", "Allspice", "Javanol", "Saffron", "Burning Tire"],
    note: "The house says it is made with a synthetic animal accord, and that it contains animal products.",
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/burning-ben/" },
  },

  "strangers:06": {
    flat: ["Roasted Coffee", "Honey", "Tobacco", "Hay", "Cade", "Vanilla", "Ambroxan",
           "Patchouli", "Popcorn", "Musk", "Labdanum", "Cognac", "Amberwood", "Almond"],
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/caffeine-honey-2/" },
  },

  "strangers:07": {
    flat: ["Iris", "Solar", "Honey", "Amber", "Bergamot", "Tobacco", "Amyris", "Vanilla",
           "Elemi", "Gaiac", "Musk", "White Chocolate", "Cypress", "Aldehyde",
           "Ambergris Accord", "Leather", "Orange", "Patchouli"],
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/calin-dete/" },
  },

  "strangers:08": {
    flat: ["Amaretto", "Brandy", "Maraschino Cherry", "Sweet Cherry", "Cinnamon", "Heliotrope",
           "Tonka Bean", "Vanilla", "Praline", "Grenadine", "Almond", "Peach",
           "Red Apple Juice", "Red Wine", "Strawberry", "White Chocolate"],
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/cherry-amaretto/" },
  },

  "strangers:09": {
    flat: ["Raisin", "Dried Fruits", "Rum", "Mandarin", "Amber", "Tobacco", "Oakwood",
           "Vetiver", "Resins", "Labdanum Absolute", "Seaweed"],
    note: "The house writes “Dried Fruits (Prun&Cherry)”: prune and cherry.",
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/cigar-rum/" },
  },

  "strangers:10": {
    flat: ["Tobacco", "Rum", "Oak Wood", "Raisin", "Dried Fruits", "Davana", "Rose",
           "Tonka Bean", "Cinnamon", "Vanilla", "Amber", "Ylang Ylang", "Honey", "Cedar Wood",
           "Black Tea", "Vetiver", "Seaweed"],
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/cigar-rum-parfum/" },
  },

  "strangers:11": {
    flat: ["Cola", "Cinnamon", "Ginger", "Honey", "Red Apple", "Tobacco", "Red Wine",
           "Vanilla", "Amber", "Clove", "Myrrh", "Orange Blossom", "Rum", "Basil", "Coconut",
           "Rose"],
    note: "The house’s own page names no notes for it; these are Parfumo’s.",
    source: { name: "Parfumo", url: "https://www.parfumo.com/Perfumes/Strangers_Parfumerie/comme-un-carrousel" },
  },

  "strangers:12": {
    flat: ["Hassaku Orange", "Galbanum", "Concrete", "Mint", "Mandarin Orange Blossom",
           "Japanese White Magnolia", "Green Tea", "Angelica Seed", "Lily of the Valley",
           "Mountain Air", "Orris", "Cucumber", "Cedarwood", "Ginkgo Leaves", "Ivy Leaves",
           "Bamboo", "Moss", "Camellia"],
    source: { name: "Strangers Parfumerie (Prin Lomros)", url: "https://prinlomros.com/product/concrete-forest/" },
  },

  "prissana:13": {
    flat: ["Suede", "Myrrh", "Jasmine Grandiflorum", "Jasmine Sambac Absolute",
           "Rose Absolute", "Pink Lotus Absolute", "Ylang Ylang", "Cumin Seed", "Saffron",
           "Amber", "Fenugreek", "Incense", "Amyris", "Patchouli", "Cedar Wood", "Vetiver",
           "Birch Tar", "Cinnamon", "Licorice", "Nutmeg"],
    note: "The house writes “Ylang Yang”; it is ylang ylang.",
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/akhetaten/" },
  },

  "prissana:14": {
    flat: ["Sandalwood Australia", "Incense", "Myrrh", "Opoponax", "Styrax", "Gunpowder",
           "Moss", "Camphor", "Nutmeg", "Coriander Seed", "Cinnamon", "Black Tea", "Amber",
           "Aldehyde", "Champaca", "Benzoin", "Papyrus", "Vetiver", "Jasmine Absolute",
           "Ebony", "Teak Wood", "Patchouli", "Cumin Seed"],
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/ayutthaya-%e0%b8%ad%e0%b8%a2%e0%b8%b8%e0%b8%98%e0%b8%a2%e0%b8%b2/" },
  },

  "prissana:15": {
    flat: ["Cuir de Russie Accord", "Aldehyde", "Galbanum", "Lavender", "Lavandin Absolute",
           "Orris Butter", "Black Spruce", "Pine Needle", "Mimosa Absolute", "Rose",
           "Spikenard", "Vanilla", "Tar (Rectified)", "Musk", "Oakmoss (Low Atranol)",
           "Mushroom", "Rosewood", "Fir Balsam", "Carrot Seed", "Clary Sage", "Artemisia", "Ivy"],
    note: "The house says it is being discontinued.",
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/chetyre-%d1%87%d0%b5%d1%82%d1%8b%d1%80%d0%b5/" },
  },

  "prissana:16": {
    flat: ["Jasmin Tea", "Mandarin", "Tangerine", "Plum", "Jasmine Absolute", "Magnolia",
           "Lapsang Souchong", "Osmanthus", "Incense", "Rose", "Angelica", "Anise Oil",
           "Caraway", "Ginger", "Black Pepper", "Kumquat", "Cinnamon", "Clove Bud",
           "Cumin Seed", "Costus", "Cedar", "Sandalwood", "Moss", "Civet", "Patchouli", "Amber"],
    note: "The house says it contains no animal products.",
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/dunhuang-%e6%95%a6%e7%85%8c/" },
  },

  "prissana:17": {
    flat: ["Rose de Mai Absolute", "Rose Otto", "Hay Absolute", "Amber", "Thai Oud", "Vetiver",
           "Civet", "Cumin Seed", "Incense", "Copaiba", "Saffron", "Nutmeg", "Angelica",
           "Gaiac Wood"],
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/gularb-matana-%e0%b8%81%e0%b8%b8%e0%b8%ab%e0%b8%a5%e0%b8%b2%e0%b8%9a-%e0%b8%a1%e0%b8%b1%e0%b8%97%e0%b8%99%e0%b8%b2/" },
  },

  "prissana:18": {
    flat: ["Lavender (three natural oils)", "Birch", "Cedar", "Fir", "Guaiac", "Cypriol",
           "Sandalwood", "Wormwood", "Styrax", "Pine Needle", "Saffron", "Thyme",
           "Rosemary", "Black Pepper", "Nutmeg", "Caraway", "Cinnamon", "Violet Leaf",
           "Tobacco", "Mushroom", "Basil", "Marjoram", "Vetiver", "Goat Hair", "Seaweed"],
    say: "The perfumer\u2019s own account",
    note: "The perfumer\u2019s own account of it, which names these and says the composition uses over a hundred ingredients. Neither list is a pyramid: this fragrance is not published as one.",
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/haxan/" },
    // AND THE SECOND HALF, which the owner asked for by hand: "the
    // upper part is the owners account, and then the bottom half is
    // the interpreted notes sourced from fragrantica". Thirty-nine of
    // them, read off the owner's own screenshot of the page rather
    // than out of a search summary — the one entry on the site whose
    // fallback list was seen rather than reported.
    also: {
      say: "Interpreted notes",
      flat: ["Chamomile", "Balsam Fir", "Mushroom", "Goat Hair Tincture", "Spruce", "Cypress", "Galbanum", "Lavender", "Wormwood", "Beeswax", "Styrax", "Marjoram", "Rosemary", "Costus", "Thyme", "Castoreum", "Basil", "Cypriol Oil or Nagarmotha", "Vetiver", "Clary Sage", "Sage", "Musk", "Cedar", "Oregano", "Cashmeran", "Incense", "Labdanum", "Caraway", "Guaiac Wood", "Patchouli", "Elemi", "Nutmeg", "Tobacco", "Cloves", "Black Pepper", "Jasmine", "Australian Sandalwood", "Opoponax", "Saffron"],
      source: { name: "Fragrantica", url: "https://www.fragrantica.com/perfume/Prissana/Haxan-77361.html" },
    },
  },

  "prissana:19": {
    flat: ["Camphor", "Lime", "Galbanum", "Holy Basil", "Jasmine Sambac", "Champaca Leaf",
           "Marigold", "Olibanum", "Myrrh", "Benzoin", "Caraway", "Rose", "Cumin Seed",
           "Ambergris Accord", "Sugandha Kokila Oil", "Nagarmotha", "Sandalwood", "Patchouli",
           "Vetiver", "Guava Leaf", "Musk", "Oakmoss (Low Atranol)"],
    note: "The house says it is being discontinued. The house says it contains no animal products.",
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/hayra-%e0%b9%80%e0%b8%ab%e0%b8%a3%e0%b8%b2/" },
  },

  "prissana:20": {
    flat: ["Frankincense", "Jasmine Absolute", "Osmanthus Absolute", "Champaca", "Ylang Ylang",
           "Myrrh", "Aldehyde", "Rose", "Civet", "Verbena", "Cumin Seed", "Cedar",
           "Sandalwood", "Vetiver", "Oak Moss", "Patchouli", "Musk", "Nutmeg", "Gaiacwood",
           "Geranium", "Galbanum", "Orris Butter", "Neroli", "Lemon", "Peach", "Amber"],
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/hirun-%e0%b8%ab%e0%b8%b4%e0%b8%a3%e0%b8%b1%e0%b8%93%e0%b8%a2%e0%b9%8c/" },
  },

  "prissana:21": {
    flat: ["Tangerine", "Camphor", "Jasmine Sambac Absolute", "Cananga Oil", "Tuberose",
           "Bullet Wood Flower", "Myrrh", "Basil", "Ebony", "Turmeric", "Cassia", "Clove",
           "Cumin Seed", "Cinnamon", "Coriander", "Cardamom", "Bay Oil", "Celery Seed",
           "Nutmeg", "Angelica", "Styrax", "Rose", "Frankincense", "Ylang Ylang", "Champaca",
           "Rosewood", "Aldehyde", "Orange Blossom", "Honey", "Opoponax", "Benzoin",
           "Patchouli", "Moss", "Sandalwood", "Civet"],
    note: "The house says it contains no animal products.",
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/karuna-%e0%b8%81%e0%b8%a3%e0%b8%b8%e0%b8%93%e0%b8%b2/" },
  },

  "prissana:22": {
    flat: ["Immortelle", "Myrrh", "Cumin", "Frankincense", "Nagarmotha", "Oakmoss",
           "Palo Santo", "Spikenard", "Tomato Leaf", "Australian Sandalwood", "Carob Tree",
           "Cedar", "Copal Resin", "Lavender"],
    note: "The house’s own page names no notes for it; these are Parfumo’s.",
    source: { name: "Parfumo", url: "https://www.parfumo.com/Perfumes/Parfum_Prissana/lagrima-sagrada" },
  },

  "prissana:23": {
    flat: ["Saffron", "Amber", "Aldehyde", "Frankincense", "Myrrh", "Styrax", "Rose", "Nutmeg",
           "Pink Pepper", "Caraway", "Black Pepper", "Cardamom", "Cumin", "Labdanum",
           "Castoreum", "Sandalwood", "Patchouli", "Smoke", "Leather", "Norlimbanol", "Clove",
           "Allspice"],
    note: "The house says it contains no animal products.",
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/ma-nishtana/" },
  },

  "prissana:24": {
    flat: ["Bodhi Tree", "Borneol", "Jasmine Sambac", "Himalayan Champaca",
           "Madagascar Ylang Ylang", "Indian Marigold", "Frankincense", "Myrrh", "Styrax",
           "Rose", "Lotus", "Cinnamon", "Civet", "Nagarmotha", "Ruh Khus", "Ebony",
           "Sandalwood", "Indian Oud from Assam", "Patchouli from Indonesia", "Oakmoss",
           "Gardenia", "Coriander", "Tolu Balsam", "Benzoin Siam Resin", "Aldehyde",
           "Cumin Seed", "Amber", "Tuberose", "Ash"],
    note: "The house writes “Boneol”; it is borneol. The house writes “Ruh Khus (Vetiver)”: ruh khus is vetiver’s oil distilled the old way. The house says it contains no animal products.",
    source: { name: "Parfum Prissana (Prin Lomros)", url: "https://prinlomros.com/product/mandarava/" },
  },

  "prin:25": {
    flat: ["Leather", "Date", "Apple", "Oud", "Cinnamon", "Cumin Seed", "Patchouli", "Amber",
           "Incense", "Loukhoum", "Cacao Powder", "Honey", "Suede"],
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/anatolia/" },
  },

  "prin:26": {
    flat: ["Thai Oud", "Indian Oud", "Leather", "Loukoum", "Suede", "Dates", "Honey",
           "Incense", "Cacao Powder", "Amber", "Apple", "Cinnamon", "Cumin Seed", "Patchouli"],
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/anatolia-anatolia/" },
  },

  "prin:27": {
    flat: ["Cambodian Oud", "Thai Oud from Trat", "Jasmin Sambac Absolute",
           "Champaca Absolute", "Olibanum", "Turmeric", "Clove", "Caraway", "Cardamom",
           "Cinnamon", "Cumin Seed", "Coriander Seed", "Gardenia", "Opoponax", "Saffron",
           "Sandalwood", "Patchouli", "Musk"],
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/arsalan/" },
  },

  "prin:28": {
    flat: ["Beeswax Absolute", "Amber Fossil", "Ambrarome", "Champaca",
           "Orange Flower Absolute", "Jasmine Absolute", "Tangerine", "Incense", "Thai Oud",
           "Sandalwood Australia", "Cumin Seed", "Black Pepper", "Cinnamon", "Nutmeg",
           "Coriander", "Myrrh", "Tonka Bean", "Amyris"],
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/burmite-honey/" },
  },

  "prin:29": {
    flat: ["Tobacco Absolute", "Hay Absolute", "Elemi", "Copaiba", "Olibanum", "Nutmeg",
           "Black Pepper", "Castoreum", "Cedarwood Atlas", "Oakmoss", "Cognac", "Ambroxan",
           "Norlimbanol", "Cinnamon", "Cumin Seed", "Ash"],
    note: "The house says it contains no animal products.",
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/eshu/" },
  },

  "prin:30": {
    flat: ["Cannabis Accord", "Animalic Musk", "Patchouli", "Camphor", "Aldehyde",
           "Black Spruce", "Hay Absolute", "Tuberose", "Coriander", "Cumin Seed", "Civet",
           "Oakmoss", "Ambrette Seed", "Beeswax", "Incense", "Grass", "Tobacco", "Allspice",
           "Melati", "Black Tea"],
    note: "The house names Patchouli twice; it is listed once here. The house says it contains no animal products.",
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/ganja-kasturi/" },
  },

  "prin:31": {
    flat: ["Cinnamon", "Ginger", "Black Pepper", "Cardamom", "Cassia", "Cumin Seed",
           "Turmeric", "Caraway", "Nutmeg", "Clove Bud", "Saffron", "Hay Absolute",
           "Kaffir Lime Leaf", "Oud from India", "Galbanum", "Ghee", "Jasmine Absolute",
           "Champaca Absolute", "Tuberose", "Beeswax", "Incense", "Myrrh", "Spikenard",
           "Costus", "Benzoin", "Ash", "Goat Hair Tincture", "Oud from Laos", "Mushroom",
           "Civet", "Hyrax"],
    note: "The house writes its spices as one, “Spices (Cinnamon, Ginger, Black Pepper, Cardamom, Cassia, Cumin Seed, Tumeric, Caraway, Nutmeg, Clove Bud, Saffron)”; they are listed one by one here. The house writes “Ghee (Butter)”. The house says it is made with synthetic materials.",
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/homa-%e0%a4%b9%e0%a4%b5%e0%a4%a8/" },
  },

  "prin:32": {
    flat: ["Loukoum", "Rose Otto", "Palm Dates", "Red Apple", "Honey", "Incense", "Amber",
           "Thai Oud", "Patchouli", "Orris Concrete", "Baklava", "Benzoin", "Shisha",
           "Cumin Seed", "Nutmeg", "Myrrh"],
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/hurrem-sultan/" },
  },

  "prin:33": {
    flat: ["Orris Concrete", "Blue Chamomile", "Tobacco Absolute", "Jacaranda", "Lavender",
           "Fenugreek", "Black Currant", "Clove", "Labdanum", "Heliotrope", "Orange Flower",
           "Cade", "Amber", "Patchouli", "Lichen", "Nutmeg", "Violet", "Geranium", "Leather",
           "Hyrax"],
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/indigo-night/" },
  },

  "prin:34": {
    flat: ["Jungle Pepper", "Trat Oud", "Kaffir Lime", "Finger Root", "Oakmoss",
           "Champaca Leaf", "Ginger", "Jatamansi", "Sandalwood Australia", "Hay Absolute",
           "Litsea Cubeba", "Turmeric", "Guava Leaf", "Vetiver", "Galbanum"],
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/kheerin-%e0%b8%84%e0%b8%b5%e0%b8%a3%e0%b8%b4%e0%b8%99%e0%b8%97%e0%b8%a3%e0%b9%8c/" },
  },

  "prin:35": {
    flat: ["Champaca", "Tuberose", "Gardenia", "Frangipani", "Aldehyde", "Coffee Absolute",
           "Opium", "Black Pepper", "Civet", "Tobacco", "Oakmoss", "Ash", "Cumin",
           "Sandalwood", "Teak Wood"],
    note: "The house says it contains no animal products.",
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/mandodari-%e0%b8%a1%e0%b8%93%e0%b9%82%e0%b8%91/" },
  },

  "prin:36": {
    flat: ["Civet", "Champaca", "Sal Tree", "Jasmine Absolute", "Orange Flower Absolute",
           "Cumin Seed", "Black Pepper", "Tuberose Absolute", "Ambergris", "Gardenia", "Opium",
           "Ash", "Tobacco", "Sandalwood", "Teak Wood", "Oakmoss", "Aldehyde", "Camphor",
           "Rose Absolute", "Clove Bud", "Labdanum", "Patchouli"],
    source: { name: "PRIN (Prin Lomros)", url: "https://prinlomros.com/product/mandodari-mandodari/" },
  },

};
