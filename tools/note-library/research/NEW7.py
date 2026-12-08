from acc import out
# THE NOTES OF PRIN LOMROS' HOUSES (Strangers Parfumerie, Parfum Prissana and
# PRIN), 2026-12-08, filed by the rulebook (tools/note-library/RULEBOOK.md):
# every note the thirty-five fragrances written about on houses/prin-lomros.html
# name that the library did not have — forty-seven new notes, and the other
# ways the house writes notes the library has, each a variation or the same
# note written another way. Read through search summaries and the saved
# Wikipedia articles: what each source says, nothing it does not. The owner is
# asked, at the end of the round, about every one that could go another way
# (rule 12): which are variations and which notes of their own, their accords,
# and Jungle Pepper, which names no plant.
A = "8 Dec. 2026"
W = lambda path, title: ("https://en.wikipedia.org/wiki/" + path, title + " - Wikipedia", None, None, A)
S = {
 # ---------------- citrus ----------------
 "wp_hassaku": W("Hassaku_orange", "Hassaku orange"),
 "pp_hassaku": ("https://premierepeau.com/pages/glossary-terms/hassaku", "Hassaku", "Premiere Peau", None, A),
 "sb_hassaku": ("https://thescentbase.com/notes/hassaku", "Hassaku", "The Scent Base", None, A),
 "wp_kaffir": W("Kaffir_lime", "Kaffir lime"),
 "pp_kaffir": ("https://premierepeau.com/pages/glossary-terms/kaffir-lime", "Kaffir Lime", "Premiere Peau", None, A),
 "sv_kaffir": ("https://scentverdict.com/note/kaffir-lime", "Kaffir Lime", "Scent Verdict", None, A),
 "wp_kumquat": W("Kumquat", "Kumquat"),
 "pp_kumquat": ("https://premierepeau.com/pages/glossary-terms/kumquat", "Kumquat", "Premiere Peau", None, A),
 "fz_kumquat": ("https://www.fragrenza.com/blogs/notes-in-perfumery/kumquat-in-perfumery", "Kumquat in Perfumery", "Fragrenza", None, A),
 "aw_litsea": ("https://www.aromaweb.com/essential-oils/may-chang-oil.asp", "May Chang Essential Oil", "AromaWeb", None, A),
 "eb_litsea": ("https://edenbotanicals.com/litsea-cubeba-organic.html", "Litsea Cubeba, Organic EO", "Eden Botanicals", None, A),
 "wp_mandarin": W("Mandarin_orange", "Mandarin orange"),
 "pp_mandarin": ("https://premierepeau.com/pages/glossary-terms/mandarin-orange", "Mandarin Orange", "Premiere Peau", None, A),
 "fz_mandarin": ("https://www.fragrenza.com/blogs/notes-in-perfumery/mandarin-in-perfumery", "Mandarin in Perfumery", "Fragrenza", None, A),
 "pp_pomelo": ("https://premierepeau.com/pages/glossary-terms/pomelo", "Pomelo", "Premiere Peau", None, A),
 "bj_pomelo": ("https://boisdejasmin.com/2015/11/atelier-cologne-pomelo-paradis-and-notes-on-grapefruit-perfumes.html", "Atelier Cologne Pomelo Paradis and Notes on Grapefruit Perfumes", "Bois de Jasmin", "Sheltes, Victoria", A),
 # ---------------- aromatics ----------------
 "wp_pimenta": W("Pimenta_racemosa", "Pimenta racemosa"),
 "pp_bay": ("https://premierepeau.com/pages/glossary-terms/west-indian-bay", "West Indian Bay", "Premiere Peau", None, A),
 "aw_bay": ("https://www.aromaweb.com/essential-oils/bay-oil.asp", "Bay Essential Oil", "AromaWeb", None, A),
 "wp_camphor": W("Camphor", "Camphor"),
 "pp_camphor": ("https://premierepeau.com/pages/glossary-terms/camphor", "Camphor", "Premiere Peau", None, A),
 "fl_camphor": ("https://fragrancelord.com/blogs/articles/what-does-camphor-smell-like", "What Does Camphor Smell Like?", "Fragrance Lord", None, A),
 "wp_borneol": W("Borneol", "Borneol"),
 "pp_borneol": ("https://premierepeau.com/pages/glossary-terms/borneol", "Borneol", "Premiere Peau", None, A),
 "sc_borneol": ("https://www.scentspiracy.com/fragrance-ingredients/p/borneol", "Borneol", "Scentspiracy", None, A),
 "wp_carrotseed": W("Carrot_seed_oil", "Carrot seed oil"),
 "pp_carrotseed": ("https://premierepeau.com/pages/glossary-terms/carrot-seed-oil", "Carrot Seed Oil", "Premiere Peau", None, A),
 "sc_carrotseed": ("https://www.scentspiracy.com/naturals/carrot-seeds", "Carrot Seeds", "Scentspiracy", None, A),
 "wp_helichrysum": W("Helichrysum_italicum", "Helichrysum italicum"),
 "pp_immortelle": ("https://premierepeau.com/pages/glossary-terms/immortelle", "Immortelle", "Premiere Peau", None, A),
 "fz_immortelle": ("https://www.fragrenza.com/blogs/notes-in-perfumery/immortelle-in-perfumery", "Immortelle in Perfumery", "Fragrenza", None, A),
 # ---------------- green ----------------
 "pp_bamboo": ("https://premierepeau.com/pages/glossary-terms/bamboo", "Bamboo", "Premiere Peau", None, A),
 "fz_bamboo": ("https://www.fragrenza.com/blogs/notes-in-perfumery/bamboo-in-perfumery", "Bamboo in Perfumery", "Fragrenza", None, A),
 "wp_cucumber": W("Cucumber", "Cucumber"),
 "pp_cucumber": ("https://premierepeau.com/pages/glossary-terms/cucumber", "Cucumber", "Premiere Peau", None, A),
 "fz_cucumber": ("https://www.fragrenza.com/blogs/notes-in-perfumery/cucumber-in-perfumery", "Cucumber in Perfumery", "Fragrenza", None, A),
 "pp_ginkgo": ("https://premierepeau.com/pages/glossary-terms/ginkgo", "Ginkgo", "Premiere Peau", None, A),
 "sv_ginkgo": ("https://scentverdict.com/note/ginkgo", "Ginkgo", "Scent Verdict", None, A),
 # ---------------- floral ----------------
 "wp_appleblossom": W("Apple_blossom", "Apple blossom"),
 "pp_appleblossom": ("https://premierepeau.com/pages/glossary-terms/apple-blossom", "Apple Blossom", "Premiere Peau", None, A),
 "sv_appleblossom": ("https://scentverdict.com/note/apple-blossom", "Apple Blossom", "Scent Verdict", None, A),
 "wp_spartium": W("Spartium_junceum", "Spartium junceum"),
 "fm_broom": ("https://firmenich.com/product/broom-abs-pe-944945-0", "Broom Abs PE 944945", "Firmenich", None, A),
 "oz_broom": ("https://www.osmoz.com/encyclopedia/raw-materials/floral/4/broom-spartium-junceum", "Broom (Spartium junceum)", "Osmoz", None, A),
 "wp_mimusops": W("Mimusops_elengi", "Mimusops elengi"),
 "ku_mimusops": ("https://www.keralauniversity.ac.in/digital_garden/160.html", "Mimusops elengi", "University of Kerala, Digital Garden", None, A),
 "wp_camellia": W("Camellia", "Camellia"),
 "pp_camellia": ("https://premierepeau.com/pages/glossary-terms/camellia", "Camellia", "Premiere Peau", None, A),
 "ca_camellia": ("https://caperfume.com/pages/discover-ingredient/camellia", "Ingredient Guide: Camellia", "CA Perfume", None, A),
 "wp_plumeria": W("Plumeria", "Plumeria"),
 "pp_frangipani": ("https://premierepeau.com/pages/glossary-terms/frangipani", "Frangipani", "Premiere Peau", None, A),
 "psh_plumeria": ("https://perfumeshrine.blogspot.com/search/label/plumeria", "Plumeria", "Perfume Shrine", None, A),
 "pp_gorse": ("https://premierepeau.com/pages/glossary-terms/gorse", "Gorse", "Premiere Peau", None, A),
 "lu_furze": ("https://www.lush.com/uk/en/p/furze-perfume", "Furze Perfume", "Lush", None, A),
 "wp_calluna": W("Calluna", "Calluna"),
 "pp_heather": ("https://premierepeau.com/pages/glossary-terms/heather", "Heather", "Premiere Peau", None, A),
 "sv_heather": ("https://scentverdict.com/note/heather", "Heather", "Scent Verdict", None, A),
 "wp_hedione": W("Hedione", "Hedione"),
 "fm_hedione": ("https://firmenich.com/product/hedioner-pe-964898", "Hedione PE 964898", "Firmenich", None, A),
 "bj_hedione": ("https://boisdejasmin.com/?p=1036", "Hedione : Luminous Jasmine", "Bois de Jasmin", "Sheltes, Victoria", A),
 "wp_jacaranda": W("Jacaranda_mimosifolia", "Jacaranda mimosifolia"),
 "pp_jacaranda": ("https://premierepeau.com/pages/glossary-terms/jacaranda", "Jacaranda", "Premiere Peau", None, A),
 "sv_jacaranda": ("https://scentverdict.com/note/jacaranda", "Jacaranda", "Scent Verdict", None, A),
 "wp_poeticus": W("Narcissus_poeticus", "Narcissus poeticus"),
 "pp_narcissus": ("https://premierepeau.com/pages/glossary-terms/narcissus-absolute", "Narcissus Absolute", "Premiere Peau", None, A),
 "ca_narcissus": ("https://caperfume.com/pages/discover-ingredient/narcissus", "Ingredient Guide: Narcissus", "CA Perfume", None, A),
 # ---------------- fruit ----------------
 "pp_coconut": ("https://premierepeau.com/pages/glossary-terms/coconut", "Coconut", "Premiere Peau", None, A),
 "fz_coconut": ("https://www.fragrenza.com/blogs/notes-in-perfumery/coconut-in-perfumery", "Coconut in Perfumery", "Fragrenza", None, A),
 "sv_coconut": ("https://scentverdict.com/note/coconut", "Coconut", "Scent Verdict", None, A),
 "wp_bouea": W("Bouea_macrophylla", "Bouea macrophylla"),
 "uf_marian": ("https://ask.ifas.ufl.edu/publication/HS1528", "Marian Plum (Bouea macrophylla) in Florida", "UF/IFAS Extension", None, A),
 "pp_marian": ("https://premierepeau.com/pages/glossary-terms/marian-plum", "Marian Plum", "Premiere Peau", None, A),
 # ---------------- spice ----------------
 "wp_celery": W("Celery", "Celery"),
 "pp_celery": ("https://premierepeau.com/pages/glossary-terms/celery-seeds", "Celery Seeds", "Premiere Peau", None, A),
 "ca_celery": ("https://caperfume.com/pages/discover-ingredient/celery-seeds", "Ingredient Guide: Celery Seeds", "CA Perfume", None, A),
 "wp_boesenbergia": W("Boesenbergia_rotunda", "Boesenbergia rotunda"),
 "gk_fingerroot": ("https://gernot-katzers-spice-pages.com/engl/Boes_pan.html", "Fingerroot (Boesenbergia pandurata)", "Gernot Katzer's Spice Pages", "Katzer, Gernot", A),
 "np_fingerroot": ("https://www.nparks.gov.sg/florafaunaweb/flora/4/8/4849", "Boesenbergia rotunda", "National Parks Board, Singapore", None, A),
 "fz_licorice": ("https://www.fragrenza.com/blogs/notes-in-perfumery/licorice-in-perfumery", "Licorice in Perfumery", "Fragrenza", None, A),
 "ca_licorice": ("https://caperfume.com/pages/discover-ingredient/licorice", "Ingredient Guide: Licorice", "CA Perfume", None, A),
 "bj_reglisse": ("https://boisdejasmin.com/?p=808", "Caron Eau de Reglisse", "Bois de Jasmin", "Sheltes, Victoria", A),
 "wp_sugandha": W("Sugandha_kokila_oil", "Sugandha kokila oil"),
 "pp_sugandha": ("https://premierepeau.com/pages/glossary-terms/sugandha-kokila", "Sugandha Kokila", "Premiere Peau", None, A),
 "ar_sugandha": ("https://aromatics.com/products/sugandha-kokila-essential-oil", "Sugandha Kokila Essential Oil", "Aromatics International", None, A),
 "pl_kheerin": ("https://prinlomros.com/product/kheerin/", "Kheerin", "PRIN (Prin Lomros)", None, A),
 "tfb_zanthoxylum": ("https://li01.tci-thaijo.org/index.php/ThaiForestBulletin/article/view/24374", "Notes on Spice Plants in the Genus Zanthoxylum (Rutaceae) in Northern Thailand", "Thai Forest Bulletin (Botany)", None, A),
 "fao_makhwaen": ("https://agris.fao.org/search/en/records/687a6bab464818917f30d37c", "Evaluation of the Optimum Harvesting Maturity of Makhwaen Fruit for the Perfumery Industry", "AGRIS, FAO", None, A),
 "wp_zanthoxylum": W("Zanthoxylum_rhetsa", "Zanthoxylum rhetsa"),
 # ---------------- gourmand ----------------
 "wp_affogato": W("Affogato", "Affogato"),
 "pm_affogato": ("https://www.parfumo.com/Perfumes/jousset-parfums/cafe-affogato", "Café Affogato by Jousset Parfums", "Parfumo", None, A),
 "cf_affogato": ("https://cafleurebon.com/mancera-amore-caffe-review-2024-affogato/", "Mancera Amore Caffè Review (2024) “Affogato”", "CaFleureBon", "Bar, Olya", A),
 "wp_baklava": W("Baklava", "Baklava"),
 "pp_baklava": ("https://premierepeau.com/pages/glossary-terms/baklava", "Baklava", "Premiere Peau", None, A),
 "sb_baklava": ("https://www.scentbird.com/blog/?p=31703", "What’s Baklava Perfume Like? Baklava Royale Reveals It", "Scentbird", None, A),
 "wp_canele": W("Canel%C3%A9", "Canelé"),
 "sv_canele": ("https://scentverdict.com/note/canele", "Canelé", "Scent Verdict", None, A),
 "sb_canele": ("https://thescentbase.com/notes/canele", "Canelé", "The Scent Base", None, A),
 "wp_brulee": W("Cr%C3%A8me_br%C3%BBl%C3%A9e", "Crème brûlée"),
 "ag_brulee": ("https://agoratopia.com/notes/creme-brulee", "Crème Brulée", "Agoratopia", None, A),
 "pm_brulee": ("https://www.parfumo.com/Perfumes/jousset-parfums/creme-brulee", "Crème Brûlée by Jousset Parfums", "Parfumo", None, A),
 "sv_loukoum": ("https://scentverdict.com/note/loukhoum", "Loukhoum", "Scent Verdict", None, A),
 "sb_loukoum": ("https://thescentbase.com/notes/loukhoum", "Loukhoum", "The Scent Base", None, A),
 "wp_macaron": W("Macaron", "Macaron"),
 "sv_macaron": ("https://scentverdict.com/note/macaron", "Macaron", "Scent Verdict", None, A),
 "tp_macaron": ("https://www.tendance-parfums.com/en/parfum/notes/macarons", "Macaron Parfum: Buying Guide and Best Parfums 2026", "Tendance Parfums", None, A),
 "fz_praline": ("https://www.fragrenza.com/blogs/notes-in-perfumery/praline-in-perfumery", "Praline in Perfumery: The Caramelised Nut That Defines Modern Gourmand Fragrance", "Fragrenza", None, A),
 "ca_praline": ("https://caperfume.com/pages/discover-ingredient/praline", "Ingredient Guide: Sweets and Gourmand Smells", "CA Perfume", None, A),
 "sv_praline": ("https://scentverdict.com/note/praline", "Praline", "Scent Verdict", None, A),
 # ---------------- brews ----------------
 "sv_grenadine": ("https://scentverdict.com/note/grenadine", "Grenadine", "Scent Verdict", None, A),
 "jd_grenadine": ("https://jadof.com/en/note/grenadine", "Grenadine", "Jadof", None, A),
 "pp_redwine": ("https://premierepeau.com/pages/glossary-terms/red-wine", "Red Wine", "Premiere Peau", None, A),
 "sv_wine": ("https://scentverdict.com/accord/wine", "Wine", "Scent Verdict", None, A),
 "ag_redwine": ("https://agoratopia.com/notes/red-wine", "Red Wine", "Agoratopia", None, A),
 # ---------------- woods ----------------
 "wp_ficus": W("Ficus_religiosa", "Ficus religiosa"),
 "ih_mattipal": ("https://incenseinthewind.blogspot.com/2026/05/mattipal-earthy-sacred-fig-incense.html", "Mattipal: Earthy Sacred Fig Incense", "The Incense Hunter", None, A),
 "dd_ficus": ("https://www.dsanddurga.com/products/holy-ficus-auto-fragrance", "Holy Ficus", "D.S. & Durga", None, A),
 "ca_ebony": ("https://caperfume.com/pages/discover-ingredient/ebony", "Ingredient Guide: Woody Spicy", "CA Perfume", None, A),
 "sv_ebony": ("https://scentverdict.com/note/ebony", "Ebony", "Scent Verdict", None, A),
 "pp_ebony": ("https://premierepeau.com/pages/glossary-terms/ebony-tree", "Ebony Tree", "Premiere Peau", None, A),
 "wp_aniba": W("Aniba_rosaeodora", "Aniba rosaeodora"),
 "fz_rosewood": ("https://www.fragrenza.com/blogs/notes-in-perfumery/rosewood-in-perfumery", "Rosewood in Perfumery", "Fragrenza", None, A),
 "pp_rosewood": ("https://premierepeau.com/pages/glossary-terms/brazilian-rosewood", "Brazilian Rosewood", "Premiere Peau", None, A),
 "fw_choya": ("https://fraterworks.com/products/choya-raal", "Choya Raal", "Fraterworks", None, A),
 "pp_choya": ("https://premierepeau.com/pages/glossary-terms/choya-ral", "Choya Ral", "Premiere Peau", None, A),
 "pm_choya": ("https://www.parfumo.com/Fragrance_Note/Choya_Ral", "Choya Ral", "Parfumo", None, A),
 "pl_mandodari2": ("https://prinlomros.com/product/mandodari-mandodari/", "Mandodari Mandodari", "PRIN (Prin Lomros)", None, A),
 # ---------------- smoke ----------------
 "pp_tires": ("https://premierepeau.com/pages/glossary-terms/tires", "Tires", "Premiere Peau", None, A),
 "sv_rubber": ("https://scentverdict.com/note/rubber", "Rubber", "Scent Verdict", None, A),
 "pm_burntrubber": ("https://www.parfumo.com/Fragrance_Note/Burnt_rubber", "Burnt Rubber", "Parfumo", None, A),
 "wp_gunpowder": W("Gunpowder", "Gunpowder"),
 "ca_gunpowder": ("https://caperfume.com/pages/discover-ingredient/gunpowder", "Ingredient Guide: Natural and Synthetic, Popular and Weird", "CA Perfume", None, A),
 "sv_gunpowder": ("https://scentverdict.com/note/gunpowder", "Gunpowder", "Scent Verdict", None, A),
 "pp_tar": ("https://premierepeau.com/pages/glossary-terms/tar", "Tar", "Premiere Peau", None, A),
 "pp_birchtar": ("https://premierepeau.com/pages/glossary-terms/birch-tar-oil", "Birch Tar Oil", "Premiere Peau", None, A),
 "fz_birch": ("https://www.fragrenza.com/blogs/notes-in-perfumery/birch-in-perfumery", "Birch Tar in Perfumery", "Fragrenza", None, A),
 # ---------------- impressions ----------------
 "pp_opium": ("https://premierepeau.com/pages/glossary-terms/opium", "Opium", "Premiere Peau", None, A),
 "pm_opium": ("https://www.parfumo.com/Fragrance_Note/Opium", "Opium", "Parfumo", None, A),
 "pl_mandodari": ("https://prinlomros.com/product/mandodari/", "Mandodari", "PRIN (Prin Lomros)", None, A),
 # ---------------- for the variations ----------------
 "sc_ambroxan": ("https://www.scento.com/blog/ambroxan-in-perfume-synthetic-replaced-ambergris", "Ambroxan in Perfume 2026: The Synthetic That Replaced Ambergris", "Scento", None, A),
 "ef_ambroxan": ("https://everfumed.com/what-does-ambroxan-smell-like/", "What Does Ambroxan Smell Like? The Modern Amber Molecule", "Everfumed", None, A),
 "ep_amber": ("https://experimentalperfumeclub.com/amber-in-perfume/", "What Is Amber in Perfume?", "Experimental Perfume Club", None, A),
 "wp_ambergris": ("https://en.wikipedia.org/wiki/Ambergris", "Ambergris - Wikipedia"),
 "fw_ambrarome": ("https://fraterworks.com/products/ambrarome-absolute", "Ambrarome Absolute", "Fraterworks", None, A),
 "ag_ambrarome": ("https://agoratopia.com/notes/ambrarome", "Ambrarome", "Agoratopia", None, A),
 "pp_ambrarome": ("https://premierepeau.com/pages/glossary-terms/ambrarome", "Ambrarome", "Premiere Peau", None, A),
 "fw_angelicaseed": ("https://fraterworks.com/products/angelica-seed-oil", "Angelica Seed Oil", "Fraterworks", None, A),
 "fz_angelica": ("https://www.fragrenza.com/blogs/notes-in-perfumery/angelica-in-perfumery", "Angelica in Perfumery: The Earthy, Musky Root Behind Great Fragrance", "Fragrenza", None, A),
 "fz_animal": ("https://www.fragrenza.com/blogs/notes-in-perfumery/animal-note-in-perfumery", "Animal Notes in Perfumery: Civet, Musk, Ambergris, and Castoreum Explained", "Fragrenza", None, A),
 "sd_musk": ("https://www.sylvaine-delacourte.com/en/guide/musk", "Musk", "Sylvaine Delacourte", None, A),
 "wp_musk": ("https://en.wikipedia.org/wiki/Musk", "Musk - Wikipedia"),
 "sc_siam": ("https://www.scentspiracy.com/fragrance-ingredients/p/benzoin-siam", "Benzoin Siam – Natural Balsamic Ingredient for Perfumery — Scentspiracy"),
 "oz_benzoin": ("https://www.osmoz.com/encyclopedia/raw-materials/balsamic/75/benzoin-styrax-tonkiniensis", "Benzoin (Styrax tonkiniensis)", "Osmoz"),
 "aw_chamomile": ("https://aromaweb.com/essentialoilsgo/germanchamomile.asp", "German Chamomile Essential Oil (Blue Chamomile)", "AromaWeb", None, A),
 "pp_chamomile": ("https://premierepeau.com/pages/glossary-terms/chamomile", "Chamomile", "Premiere Peau", None, A),
 "wp_chamazulene": W("Chamazulene", "Chamazulene"),
 "aw_cananga": ("https://www.aromaweb.com/essentialoilsaf/cananga.asp", "Cananga Essential Oil", "AromaWeb", None, A),
 "fw_cananga": ("https://fraterworks.com/products/cananga-oil", "Cananga Oil", "Fraterworks", None, A),
 "wp_cananga": W("Cananga_odorata", "Cananga odorata"),
 "tg_atlas": ("https://www.thegoodscentscompany.com/data/es1028531.html", "atlas cedarwood oil, 8023-85-6", "The Good Scents Company"),
 "eb_atlasabs": ("https://edenbotanicals.com/cedarwood-absolute-atlas.html", "Cedarwood Absolute, Atlas", "Eden Botanicals", None, A),
 "pp_champacaabs": ("https://premierepeau.com/pages/glossary-terms/champaca-absolute", "Champaca Absolute", "Premiere Peau", None, A),
 "bj_champaca": ("https://boisdejasmin.com/?p=472", "Champaca : Perfume Ingredients and Notes", "Bois de Jasmin", "Sheltes, Victoria", A),
 "wp_absolute": ("https://en.wikipedia.org/wiki/Absolute_(perfumery)", "Absolute (perfumery) - Wikipedia"),
 "mo_champacaleaf": ("https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9658739/", "Volatile Profiling of Magnolia champaca Accessions by Gas Chromatography Mass Spectrometry Coupled with Chemometrics", "Molecules", None, A),
 "pp_champaca": ("https://premierepeau.com/pages/glossary-terms/champaca", "Champaca", "Premiere Peau", None, A),
 "pp_coffeeabs": ("https://premierepeau.com/pages/glossary-terms/coffee-absolute", "Coffee Absolute", "Premiere Peau", None, A),
 "gv_coffee": ("https://www.givaudan.com/print/2738446", "Coffee Absolute Salvador", "Givaudan", None, A),
 "cb_coffee": ("https://carrementbelle.com/blog/en/coffee/", "Coffee", "Carrément Belle", None, A),
 "wp_cuirderussie": W("Cuir_de_Russie", "Cuir de Russie"),
 "cf_leather": ("https://cafleurebon.com/the-history-of-leather-in-perfumery/", "The History of Leather in Perfumery", "CaFleureBon", None, A),
 "wp_russialeather": W("Russia_leather", "Russia leather"),
 "pm_desighee": ("https://www.parfumo.com/Fragrance_Note/desi-ghee", "Desi Ghee", "Parfumo", None, A),
 "pm_ghee": ("https://www.parfumo.com/pl/Fragrance_Note/ghee", "Ghee", "Parfumo", None, A),
 "pm_guavaleaf": ("https://www.parfumo.com/Fragrance_Note/Guava_leaf", "Guava Leaf", "Parfumo", None, A),
 "ai_guavaleaf": ("https://aromatics.com/products/guava-leaf-essential-oil", "Guava Leaf Essential Oil", "Aromatics International", None, A),
 "wp_psidium": W("Psidium_guajava", "Psidium guajava"),
 "pp_tulsi": ("https://premierepeau.com/pages/glossary-terms/tulsi", "Tulsi", "Premiere Peau", None, A),
 "aw_holybasil": ("https://aromaweb.com/essentialoilsgo/holybasil.asp", "Holy Basil Essential Oil", "AromaWeb", None, A),
 "wp_tenuiflorum": W("Ocimum_tenuiflorum", "Ocimum tenuiflorum"),
 "np_jasmine": ("https://noseparis.com/en/jasmine-in-perfumery/", "Jasmine in Perfumery", "Nose Paris", None, A),
 "pp_jasmineabs": ("https://premierepeau.com/blogs/news/jasmine-flower-perfumery-absolute", "Jasmine Flower: Perfumery Absolute", "Premiere Peau", None, A),
 "gv_sambac": ("https://www.givaudan.com/print/2738521", "Jasmine Sambac Absolute India", "Givaudan", None, A),
 "fw_sambac": ("https://fraterworks.com/products/jasmine-sambac-absolute", "Jasmine Sambac “Signature” Absolute – Fraterworks"),
 "pp_melati": ("https://premierepeau.com/pages/glossary-terms/melati", "Melati", "Premiere Peau", None, A),
 "wp_sambac": W("Jasminum_sambac", "Jasminum sambac"),
 "gv_javanol": ("https://www.givaudan.com/print/1314536", "Javanol", "Givaudan", None, A),
 "es_javanol": ("https://www.escentric.com/blog/a-masterclass-on-molecule-04/", "A Masterclass on Molecule 04", "Escentric Molecules", None, A),
 "tg_ausandal": ("https://www.thegoodscentscompany.com/data/es1050241.html", "sandalwood oil west australia (santalum spicatum), 8024-35-9", "The Good Scents Company"),
 "wp_sandaloil": ("https://en.wikipedia.org/wiki/Sandalwood_oil", "Sandalwood oil - Wikipedia"),
 "fm_lavandin": ("https://studio.dsm-firmenich.com/product/lavandin-abs-pe-954241", "Lavandin Abs PE 954241", "dsm-firmenich", None, A),
 "ho_lavandin": ("https://hermitageoils.com/product/lavandin-absolute/", "Lavandin Absolute", "Hermitage Oils", None, A),
 "br_benzaldehyde": ("https://www.chm.bris.ac.uk/motm/benzaldehyde/benzaldehydejs.htm", "Benzaldehyde: The Smell of Almonds and Maraschino Cherries", "Molecule of the Month, University of Bristol", None, A),
 "tg_maraschino": ("https://www.thegoodscentscompany.com/odor/cherry-maraschino-cherry.html", "Maraschino Cherry Odor", "The Good Scents Company", None, A),
 "pp_mimosaabs": ("https://premierepeau.com/pages/glossary-terms/mimosa-absolute", "Mimosa Absolute", "Premiere Peau", None, A),
 "bj_mimosa": ("https://boisdejasmin.com/?p=15310", "Mimosa, Cassie, and Honeyed Almonds : Perfume Note", "Bois de Jasmin", "Sheltes, Victoria", A),
 "wp_dealbata": W("Acacia_dealbata", "Acacia dealbata"),
 "fm_norlimbanol": ("https://firmenich.com/product/norlimbanolr-pe-967412-0", "Norlimbanol PE 967412", "Firmenich", None, A),
 "pf_norlimbanol": ("https://www.perfumerflavorist.com/fragrance/ingredients/news/21876252/norlimbanol", "Norlimbanol", "Perfumer & Flavorist", None, A),
 "bl_oakmoss": ("https://biolandes.com/en/product/oakmoss-low-atranol/", "Oakmoss Low Atranol", "Biolandes", None, A),
 "bz_oakmoss": ("https://mag.bynez.com/en/perfume/oakmoss-an-exemplary-case-of-ifras-role/", "Oakmoss: An Exemplary Case of IFRA’s Role", "Nez", None, A),
 "pp_orrisconcrete": ("https://premierepeau.com/pages/glossary-terms/orris-concrete", "Orris Concrete", "Premiere Peau", None, A),
 "wp_orrisoil": W("Orris_oil", "Orris oil"),
 "pp_indianoud": ("https://premierepeau.com/pages/glossary-terms/indian-oud", "Indian Oud", "Premiere Peau", None, A),
 "sv_indianoud": ("https://scentverdict.com/note/indian-oud", "Indian Oud", "Scent Verdict", None, A),
 "pp_laooud": ("https://premierepeau.com/pages/glossary-terms/laotian-oud", "Laotian Oud", "Premiere Peau", None, A),
 "pp_tratoud": ("https://premierepeau.com/pages/glossary-terms/trat-oud", "Trat Oud", "Premiere Peau", None, A),
 "gv_thaioud": ("https://www.givaudan.com/print/2738296", "Agarwood Oil Thailand", "Givaudan", None, A),
 "trt_oud": ("https://trtworld.com/article/13053116", "Wizards of Oud: How a Rare Thai Oil Coveted by Saudis Became ‘Liquid Gold’", "TRT World", None, A),
 "fw_pinklotus": ("https://fraterworks.com/products/pink-lotus-absolute", "Pink Lotus Absolute", "Fraterworks", None, A),
 "eb_pinklotus": ("https://edenbotanicals.com/lotus-absolute-pink.html", "Lotus Absolute, Pink", "Eden Botanicals", None, A),
 "wp_nelumbo": W("Nelumbo_nucifera", "Nelumbo nucifera"),
 "fm_centifolia": ("https://studio.dsm-firmenich.com/product/rose-centifolia-ig-grasse-abs-pe-979686", "Rose Centifolia IG Grasse Abs PE 979686", "dsm-firmenich", None, A),
 "bj_grasse": ("https://boisdejasmin.com/2021/06/harvesting-roses-in-grasse.html", "Why Is Rose Centifolia Such an Expensive Ingredient", "Bois de Jasmin", "Sheltes, Victoria", A),
 "fw_rosedemai": ("https://fraterworks.com/products/rose-de-mai-absolute", "Rose de Mai Absolute, France – Fraterworks"),
 "fw_ruhkhuslib": ("https://fraterworks.com/a/library/ruh-khus", "Ruh Khus: Oil of Tranquility", "Fraterworks", None, A),
 "hg_attar": ("https://homegrown.co.in/homegrown-voices/rooh-attar-jal-choya-a-brief-history-of-traditional-indian-perfumes", "Rooh, Attar, Jal, Choya: A Brief History of Traditional Indian Perfumes", "Homegrown", None, A),
 "pp_hookah": ("https://premierepeau.com/pages/glossary-terms/hookah", "Hookah", "Premiere Peau", None, A),
 "ag_nargileh": ("https://www.agoratopia.com/notes/nargileh-accord", "Nargileh Accord", "Agoratopia", None, A),
 "wp_hookah": W("Hookah", "Hookah"),
 "aw_tuberose": ("https://aromaweb.com/essential-oils/tuberose-absolute.php", "Tuberose Absolute", "AromaWeb", None, A),
 "bj_tuberose": ("https://boisdejasmin.com/2005/06/note_of_the_wee-3.html", "Tuberose : Perfume Ingredients and Notes", "Bois de Jasmin", "Sheltes, Victoria", A),
 "wp_polianthes": W("Polianthes_tuberosa", "Polianthes tuberosa"),
 "ca_mandarinblossom": ("https://caperfume.com/pages/discover-ingredient/mandarin-blossom", "Ingredient Guide: Citrus-Floral", "CA Perfume", None, A),
 "ag_mandarinblossom": ("https://agoratopia.com/notes/mandarin-blossom", "Mandarin Blossom", "Agoratopia", None, A),
}
N = {
 # ============================== NEW NOTES ==============================
 # ---------------- CIT ----------------
 "note-hassaku-orange": dict(
  say="A large Japanese citrus, a chance seedling found in a temple garden in Hiroshima in the 1860s, eaten in winter and spring. Its rind and its flesh are tart and a little bitter, between a grapefruit and an orange; as a note it is a bright, juicy citrus with that dry, bitter edge.",
  src=["wp_hassaku", "pp_hassaku", "sb_hassaku"]),
 "note-kaffir-lime": dict(
  say="The knobbly lime of Southeast Asia, Citrus hystrix, whose double leaves flavour Thai cooking. Its peel and especially its leaves are intensely green and zesty, sharper and more aromatic than an ordinary lime, with a fresh, almost floral lift from citronellal.",
  src=["wp_kaffir", "pp_kaffir", "sv_kaffir"],
  vars={
   "Kaffir Lime Leaf": dict(say="The leaf alone, not the fruit: the part that is most used, in the kitchen and in perfume, and the most aromatic, sharply green and lemony-floral from its citronellal, with less of the peel's juice.", src=["wp_kaffir", "pp_kaffir"]),
  }),
 "note-kumquat": dict(
  say="The tiny oval citrus eaten whole, peel and all, the peel sweet and the flesh sour. As a note it is a bright, tangy, juicy orange with a candied sweetness and a little bitterness from the rind.",
  src=["wp_kumquat", "pp_kumquat", "fz_kumquat"]),
 "note-litsea-cubeba": dict(
  say="May chang: the small peppery fruit of an Asian tree of the laurel family, distilled for its oil. It smells intensely of lemon, sharper and sweeter than lemon peel and a little fruity, because it is mostly citral; perfumers use it for a long-lasting lemony brightness.",
  src=["aw_litsea", "eb_litsea"]),
 "note-mandarin": dict(
  say="The mandarin orange, the small, loose-skinned citrus that tangerines and clementines come from. Its peel oil is sweet and juicy, softer and rounder than orange, with a slightly floral, almost aldehydic sparkle: one of the gentlest openings in perfumery.",
  src=["wp_mandarin", "pp_mandarin", "fz_mandarin"]),
 "note-pomelo": dict(
  say="The largest citrus, the ancestor of the grapefruit, with a thick pith and sweet, mild flesh. As a note it is a grapefruit without the sulphur and with less bitterness: fresh, juicy and gently tart.",
  src=["pp_pomelo", "bj_pomelo"]),
 # ---------------- ARO ----------------
 "note-bay": dict(
  say="West Indian bay, the leaf of Pimenta racemosa, a tree of the Caribbean, whose oil gave bay rum. It smells warm and spicy, clove-like from its eugenol, with a fresh, slightly medicinal lift; it is not the cook's bay laurel.",
  src=["wp_pimenta", "pp_bay", "aw_bay"],
  vars={
   "Bay Oil": dict(same="No change: the oil distilled from the leaves, which is the note."),
  }),
 "note-camphor": dict(
  say="A waxy white substance from the wood of the camphor laurel of East Asia, and found in rosemary and many other herbs. It smells sharp, cool and penetrating, medicinal and a little minty, like a mothball or a chest rub; in perfume a trace of it gives a cold, clean lift.",
  src=["wp_camphor", "pp_camphor", "fl_camphor"],
  vars={
   "Borneol": dict(say="A close relative of camphor, found in the wood of a camphor tree of Borneo and Sumatra and in many herbs. It smells of camphor but softer and drier, less penetrating, more woody, piney and balsamic; it is used for an herbal, camphorous lift.", src=["wp_borneol", "pp_borneol", "sc_borneol"]),
  }),
 "note-carrot-seed": dict(
  say="The oil distilled from the seeds of wild carrot. It is earthy, woody and dry, with a warm, almost iris-like powderiness and a little of the root's sweetness; perfumers use it as a natural stand-in for orris.",
  src=["wp_carrotseed", "pp_carrotseed", "sc_carrotseed"]),
 "note-immortelle": dict(
  say="Helichrysum, the everlasting flower of the Mediterranean, whose yellow heads keep their colour when dried. Its oil and absolute smell of hay, honey and dried fruit, with a curry-like, maple-syrup warmth and a herbal bitterness; it is one of the warmest notes there is.",
  src=["wp_helichrysum", "pp_immortelle", "fz_immortelle"]),
 # ---------------- GRN ----------------
 "note-bamboo": dict(
  say="The giant grass of Asia, which gives no oil: its smell is built. It is a light, green and watery note, fresh and a little woody, like cut stems and wet leaves, clean rather than sweet.",
  src=["pp_bamboo", "fz_bamboo"]),
 "note-cucumber": dict(
  say="The fresh, cut flesh of the cucumber: green, cool and watery, with a melon-like crispness. Nothing is extracted from it; the note is made from a few molecules found in the vegetable itself and gives a perfume a cold, clean freshness.",
  src=["wp_cucumber", "pp_cucumber", "fz_cucumber"]),
 "note-ginkgo": dict(
  say="The leaf of the ginkgo, the oldest living tree. It has little smell of its own, so the note is an impression: green and leafy, a little bitter and sappy, clean and airy.",
  src=["pp_ginkgo", "sv_ginkgo"],
  vars={
   "Ginkgo Leaves": dict(same="No change: the ginkgo note is its leaves."),
  }),
 # ---------------- FLO ----------------
 "note-apple-blossom": dict(
  say="The pink-white flower of the apple tree in spring. It gives no oil, so it is built: a light, airy floral, fresh and slightly green, with a soft hint of the fruit to come.",
  src=["wp_appleblossom", "pp_appleblossom", "sv_appleblossom"]),
 "note-broom": dict(
  say="Spanish broom, Spartium junceum, the yellow flowering shrub of the Mediterranean, extracted into an absolute. It smells of honey and hay, sweet and floral with a green, herbal and slightly animal depth; it is rare and costly.",
  src=["wp_spartium", "fm_broom", "oz_broom"]),
 "note-bullet-wood-flower": dict(
  say="The small, star-shaped flower of Mimusops elengi, the bakul tree of South and Southeast Asia, which keeps its scent long after it has fallen and dried and is strung into garlands. It is sweet, honeyed and heady, with a faint dried-fruit warmth.",
  src=["wp_mimusops", "ku_mimusops"]),
 "note-camellia": dict(
  say="The flower of the camellia, the shrub that tea comes from. Most camellias have almost no smell, so the note is built: a soft, clean, slightly green floral, airy and delicate, a little like tea and a little like rose.",
  src=["wp_camellia", "pp_camellia", "ca_camellia"]),
 "note-frangipani": dict(
  say="Plumeria, the waxy, five-petalled flower of the tropics, worn in leis and laid at temples. It is creamy and sweet, with apricot, peach and coconut facets and a little spice; the note is mostly built, because the flower's own extract is rare.",
  src=["wp_plumeria", "pp_frangipani", "psh_plumeria"]),
 "note-gorse": dict(
  say="The spiny, yellow-flowering shrub of heaths and coasts, also called furze. In sun its flowers smell strongly of coconut and vanilla; the note is built to give that warm, sweet, coconut-like floral over a green, wild backdrop.",
  src=["pp_gorse", "lu_furze"]),
 "note-heather": dict(
  say="Calluna vulgaris, the low purple shrub of moors and heaths. As a note it is honeyed and slightly earthy, a dry, airy floral with a green, woody edge, like a hillside in late summer.",
  src=["wp_calluna", "pp_heather", "sv_heather"]),
 "note-hedione": dict(
  say="A molecule, methyl dihydrojasmonate, found in jasmine and made since the 1960s. On its own it is faint: a transparent, airy, slightly citrus jasmine, more light than flower. It gives a perfume radiance and lift, and is in a great many of them.",
  src=["wp_hedione", "fm_hedione", "bj_hedione"]),
 "note-jacaranda": dict(
  say="The blue-violet flowering tree of South America, planted in streets the world over. The flower gives no oil, so the note is an impression: soft, light and powdery, faintly sweet and green.",
  src=["wp_jacaranda", "pp_jacaranda", "sv_jacaranda"]),
 "note-narcissus": dict(
  say="The poet's narcissus, Narcissus poeticus, extracted into an absolute in southern France. It is heady, green and honeyed, with hay, a little leather and an animal, almost earthy depth under the flower; very little of it goes a long way.",
  src=["wp_poeticus", "pp_narcissus", "ca_narcissus"]),
 # ---------------- FRU ----------------
 "note-coconut": dict(
  say="The coconut's flesh and milk: creamy, milky, softly sweet and a little nutty. Its oil has almost no smell, so the note is built, mostly from lactones, the same family of molecules that gives peach and fig their creaminess.",
  src=["pp_coconut", "fz_coconut", "sv_coconut"]),
 "note-marian-plum": dict(
  say="Bouea macrophylla, the maprang or plum mango of Thailand and Malaysia: a small, orange, mango-like fruit with a plum's skin. It is sweet and juicy, between mango, apricot and plum, the sour kinds tart; nothing is extracted from it, so the note is built.",
  src=["wp_bouea", "uf_marian", "pp_marian"]),
 # ---------------- SPI ----------------
 "note-celery-seed": dict(
  say="The small seeds of celery, distilled for their oil. It smells warm and spicy, green and herbal, like celery itself but deeper and sweeter, with a lingering, almost lovage-like richness; a little of it adds a savoury warmth.",
  src=["wp_celery", "pp_celery", "ca_celery"]),
 "note-finger-root": dict(
  say="Boesenbergia rotunda, krachai in Thai, a ginger whose roots grow like a bunch of fingers. It smells fresh and aromatic, camphorous and earthy, between ginger and galangal with a lemony lift.",
  src=["wp_boesenbergia", "gk_fingerroot", "np_fingerroot"]),
 "note-licorice": dict(
  say="The sweet root of Glycyrrhiza glabra. As a note it is sweet, warm and slightly anise-like, earthy and woody, the smell of black licorice sweets; it is usually built, and sits well with violet, vanilla and woods.",
  src=["fz_licorice", "ca_licorice", "bj_reglisse"]),
 "note-sugandha-kokila": dict(
  say="The oil of the berries of Cinnamomum glaucescens, a wild tree of Nepal, a cousin of cinnamon. It opens camphorous and fresh, then turns warm and spicy, cinnamon-like and sweet, with a green, eucalyptus-like coolness.",
  src=["wp_sugandha", "pp_sugandha", "ar_sugandha"],
  vars={
   "Sugandha Kokila Oil": dict(same="No change: the oil is the note."),
  }),
 "note-jungle-pepper": dict(
  say="The house's own name, and it names no plant. In the forests of northern Thailand the pepper that grows wild is makhwaen, the fruit of a Zanthoxylum tree, a prickly ash: a lemony, resinous, numbing spice used in the north's cooking, and distilled for perfumery. What Kheerin's pepper is, its maker does not say.",
  src=["pl_kheerin", "tfb_zanthoxylum", "fao_makhwaen", "wp_zanthoxylum"]),
 # ---------------- GOU ----------------
 "note-affogato": dict(
  say="The Italian dessert of a scoop of vanilla ice cream drowned in a shot of hot espresso. As a note it is built: bitter, roasted coffee over cold, creamy vanilla, often with a little chocolate or cream.",
  src=["wp_affogato", "pm_affogato", "cf_affogato"]),
 "note-baklava": dict(
  say="The pastry of layered filo, chopped nuts and honey syrup. As a note it is built: honey, toasted pistachio and almond, buttery pastry, sometimes with orange blossom or rose, warm and very sweet.",
  src=["wp_baklava", "pp_baklava", "sb_baklava"]),
 "note-canele": dict(
  say="The small cake of Bordeaux, a dark, caramelised crust round a soft custard flavoured with rum and vanilla. As a note it is built: burnt sugar, vanilla custard and a touch of rum, the crust's bitterness keeping it from cloying.",
  src=["wp_canele", "sv_canele", "sb_canele"]),
 "note-creme-brulee": dict(
  say="Vanilla custard under a crust of sugar burnt hard. As a note it is built: smooth, creamy vanilla and the darker sweetness of caramelised sugar, sometimes with a little coconut.",
  src=["wp_brulee", "ag_brulee", "pm_brulee"]),
 "note-loukoum": dict(
  say="Turkish delight, the soft cubes of starch and sugar flavoured with rose water and dusted in icing sugar. As a note it is built: jellied rose, powdered sugar and a whisper of bitter almond, soft and sweet.",
  src=["sv_loukoum", "sb_loukoum"],
  vars={
   "Loukhoum": dict(same="No change: loukoum, written another way."),
  }),
 "note-macaron": dict(
  say="The French almond meringue biscuit. As a note it is built: sweet almond at its heart, with sugar, vanilla and an airy, meringue-like lightness, sweeter and rounder than almond alone.",
  src=["wp_macaron", "sv_macaron", "tp_macaron"],
  vars={
   "Macarons": dict(same="No change: the macaron, in the plural."),
  }),
 "note-praline": dict(
  say="Nuts, hazelnut or almond, cooked in caramelised sugar. As a note it does not exist in nature and is built: burnt sugar and roasted nuts with a creamy, buttery warmth; it is a pillar of the gourmand perfume.",
  src=["fz_praline", "ca_praline", "sv_praline"]),
 # ---------------- BRW ----------------
 "note-grenadine": dict(
  say="The red cocktail syrup, named after the pomegranate (grenade, in French). As a note it is built: a sweet, syrupy pomegranate with red berries and a tart, cordial edge.",
  src=["sv_grenadine", "jd_grenadine"]),
 "note-red-wine": dict(
  say="Red wine as a note: ripe, jammy red fruit, blackcurrant, cherry and plum, soft tannins and a fermented, slightly boozy warmth, sometimes with oak. Wine cannot be extracted, so the accord is built.",
  src=["pp_redwine", "sv_wine", "ag_redwine"]),
 # ---------------- WOO ----------------
 "note-bodhi-tree": dict(
  say="The sacred fig, Ficus religiosa, the tree under which the Buddha is said to have found enlightenment. Its leaves give a figgy, green, honeyed smell, and perfumes named for it build a fig accord, often with incense and sandalwood.",
  src=["wp_ficus", "ih_mattipal", "dd_ficus"]),
 "note-ebony": dict(
  say="The black heartwood of Diospyros trees, which gives no oil worth extracting; the note is an accord. It is dark, dense and polished, a smooth wood with a slightly smoky edge and a little sweetness, built from other deep woods and dark musks.",
  src=["ca_ebony", "sv_ebony", "pp_ebony"]),
 "note-rosewood": dict(
  say="Bois de rose, the oil of the wood of Aniba rosaeodora, an Amazonian tree now protected. It is mostly linalool: a sweet, rosy, woody-floral, fresh and soft. The natural oil was once the main source of linalool; the synthetic is close but lacks its traces.",
  src=["wp_aniba", "fz_rosewood", "pp_rosewood"]),
 "note-sal-tree": dict(
  say="Shorea robusta, the sal tree of India, whose resin is roasted in a sealed clay pot and its smoke captured into choya ral, a smoky attar. It is smoky, leathery and woody, sweet and resinous with an ambery undertone; the house names it for its smoky element.",
  src=["fw_choya", "pp_choya", "pm_choya", "pl_mandodari2"]),
 # ---------------- SMK ----------------
 "note-burning-tire": dict(
  say="Rubber burning: smoky, sulphurous and phenolic, with a petrol-like edge. There is no natural rubber essence in perfume, so it is built, and used sparingly, as a hard, industrial counterpoint.",
  src=["pp_tires", "sv_rubber", "pm_burntrubber"]),
 "note-gunpowder": dict(
  say="The smell of a spent firework or a fired cartridge: sharp, smoky and metallic, flinty and a little sulphurous. Nothing is taken from real gunpowder; the note is built from smoky, mineral and metallic materials.",
  src=["wp_gunpowder", "ca_gunpowder", "sv_gunpowder"]),
 "note-tar": dict(
  say="The thick, black distillate of wood heated without air, above all birch. In perfume it is smoky, phenolic and burnt, leathery and balsamic, like a campfire and creosote; it is the old basis of the leather note.",
  src=["pp_tar", "pp_birchtar", "fz_birch"],
  vars={
   "Tar (Rectified)": dict(say="Tar distilled again, by steam or under vacuum, to take out the by-products thought harmful: what perfumery uses. It is the same smoky, phenolic, leathery smell, cleaner and less rough than the raw tar.", src=["pp_birchtar", "fz_birch"]),
  }),
 # ---------------- IMP ----------------
 "note-opium": dict(
  say="Not the poppy's latex but a fantasy accord named after it: a dense, balsamic-spicy warmth with a resinous core, made of resins such as labdanum, clove and cinnamon, heady flowers and an amber-vanilla base. The house calls it rich and resinous.",
  src=["pp_opium", "pm_opium", "pl_mandodari"]),
 # ============================== VARIATIONS ==============================
 "note-ambergris": dict(vars={
   "Ambergris Accord": dict(say="Not ambergris but a blend built to stand in for it, since the real thing, from the sperm whale, is rare and seldom used: usually ambroxan with labdanum, benzoin and vanilla, warm, salty-sweet and musky.", src=["ep_amber", "sc_ambroxan", "wp_ambergris"]),
   "Ambroxan": dict(say="A single molecule, made from sclareol of clary sage, that is the main smell of ambergris: warm, woody, musky and mineral, clean and very long-lasting. It replaced ambergris in modern perfumery.", src=["sc_ambroxan", "ef_ambroxan", "wp_ambergris"]),
 }),
 "note-amber": dict(vars={
   "Ambrarome": dict(say="Ambrarome Absolute, an amber base made by Synarome since 1926 from labdanum, as a stand-in for ambergris: animal and leathery amber with tobacco, pepper and tar facets, very long-lasting and a little old-fashioned.", src=["fw_ambrarome", "ag_ambrarome", "pp_ambrarome"]),
 }),
 "note-angelica-root": dict(vars={
   "Angelica": dict(same="No change: angelica, its root not named."),
   "Angelica Seed": dict(say="The oil of the seeds rather than the root: lighter, fresher and more citrusy, peppery with a sweet anise touch, a top-to-heart note that lifts where the musky root anchors.", src=["fw_angelicaseed", "fz_angelica"]),
 }),
 "note-musk": dict(vars={
   "Animalic Musk": dict(say="Musk made to smell as the deer's once did: strong, warm and slightly bestial, dirtier and more skin-like than the clean white musks. It is synthetic now, as all musk in perfume is.", src=["fz_animal", "sd_musk", "wp_musk"]),
 }),
 "note-benzoin": dict(vars={
   "Benzoin Siam Resin": dict(say="Siam benzoin, written the other way round: the resin of Styrax tonkiniensis of Laos and Thailand, the softest benzoin, sweet and vanilla-like, less smoky than the Sumatran.", src=["sc_siam", "oz_benzoin"]),
 }),
 "note-chamomile": dict(vars={
   "Blue Chamomile": dict(say="German chamomile, Matricaria chamomilla, whose oil turns ink-blue in the still from chamazulene. It is sweet like dried hay, fruity and herbal with a medicinal edge; perfumers mostly use the Roman kind.", src=["aw_chamomile", "pp_chamomile", "wp_chamazulene"]),
 }),
 "note-ylang-ylang": dict(vars={
   "Cananga Oil": dict(say="From another variety of the same tree, distilled whole: greener and heavier than ylang ylang, less floral, woody-balsamic with a leathery undertone, and cheaper.", src=["aw_cananga", "fw_cananga", "wp_cananga"]),
   "Madagascar Ylang Ylang": dict(same="No change: ylang ylang, named for where it is grown."),
 }),
 "note-cedarwood": dict(vars={
   "Cedarwood Atlas": dict(say="Atlas Cedar, written the other way round: true cedar from the Atlas mountains of Morocco, warmer, sweeter and more balsamic than Virginian cedar.", src=["tg_atlas", "eb_atlasabs"]),
 }),
 "note-champaca": dict(vars={
   "Champaca Absolute": dict(say="The flowers extracted with a solvent into a dark, thick absolute: the most concentrated champaca, rich, fruity and tea-like, indolic and floral, used drop by drop.", src=["pp_champacaabs", "bj_champaca", "wp_absolute"]),
   "Champaca Leaf": dict(say="The leaves distilled rather than the flowers: an oil of sesquiterpenes, woody, green and spicy, with only a little of the flower's linalool. It does not smell like the flower.", src=["mo_champacaleaf", "pp_champaca"]),
   "Himalayan Champaca": dict(same="No change: champaca, named for the Himalaya's foothills, where it grows wild."),
 }),
 "note-coffee": dict(vars={
   "Coffee Absolute": dict(say="Roasted beans extracted with a solvent and washed in alcohol: warm and toasty, with a dry woodiness, cereal and vanilla-like notes. The green bean has no smell; the roasting gives it all.", src=["pp_coffeeabs", "gv_coffee", "cb_coffee"]),
   "Espresso": dict(same="No change: coffee, as espresso."),
   "Roasted Coffee": dict(same="No change: coffee, roasted as it always is."),
 }),
 "note-leather": dict(vars={
   "Cuir de Russie Accord": dict(say="Russian leather, the old accord after the hides tanned and waterproofed with birch tar: smoky, tarry and leathery, the first leather of perfumery, kept by Chanel's Cuir de Russie of 1927.", src=["wp_cuirderussie", "cf_leather", "wp_russialeather"]),
 }),
 "note-butter": dict(vars={
   "Ghee": dict(say="Butter cooked until its water is gone and its milk solids brown: warmer and more intense than butter, nutty, caramel-like and roasted, less milky, sometimes a little smoky.", src=["pm_desighee", "pm_ghee"]),
 }),
 "note-guava": dict(vars={
   "Guava Leaf": dict(say="The leaves rather than the fruit, distilled for their oil: citrusy, spicy and woody, penetrating and green, with little of the fruit's tropical sweetness.", src=["pm_guavaleaf", "ai_guavaleaf", "wp_psidium"]),
 }),
 "note-basil": dict(vars={
   "Holy Basil": dict(say="Tulsi, Ocimum tenuiflorum, the sacred basil of India: far more clove-like than sweet basil, from its eugenol, more medicinal and camphoraceous, with a green, peppery freshness.", src=["pp_tulsi", "aw_holybasil", "wp_tenuiflorum"]),
 }),
 "note-jasmine": dict(vars={
   "Jasmine Absolute": dict(say="The flowers extracted with a solvent into an absolute, mostly of grandiflorum, the jasmine of classical perfumery: rich, warm and indolic, the closest to the flower.", src=["np_jasmine", "pp_jasmineabs", "wp_absolute"]),
   "Jasmine Sambac Absolute": dict(say="The absolute of Arabian jasmine rather than grandiflorum: greener and fresher, with more of an orange-blossom note and often more indole, more tenacious.", src=["gv_sambac", "fw_sambac"]),
   "Jasmin Sambac Absolute": dict(say="The absolute of Arabian jasmine, written the French way: greener and fresher than grandiflorum, with an orange-blossom nuance.", src=["gv_sambac", "fw_sambac"]),
   "Melati": dict(say="The Indonesian name for Jasminum sambac, Arabian jasmine, the national flower there: intense, soft and creamy, greener than the classic jasmine.", src=["pp_melati", "wp_sambac"]),
 }),
 "note-sandalwood": dict(vars={
   "Javanol": dict(say="A sandalwood molecule made by Givaudan: very powerful and long-lasting, creamy, milky and rosy, with the clean side of sandalwood rather than its woodiness.", src=["gv_javanol", "es_javanol"]),
   "Sandalwood Australia": dict(say="Australian Sandalwood, written the other way round: Santalum spicatum, rawer, earthier and sharper than Indian sandalwood.", src=["tg_ausandal", "wp_sandaloil"]),
 }),
 "note-lavender": dict(vars={
   "Lavandin Absolute": dict(say="The absolute of lavandin, the hybrid of lavender and spike lavender, which yields far more: warmer and more herbal than lavender, more camphor-like and hay-like, and cheaper.", src=["fm_lavandin", "ho_lavandin"]),
 }),
 "note-cherry": dict(vars={
   "Maraschino Cherry": dict(say="The candied cherry soaked in syrup: sweeter and more almond-like than the fruit, from benzaldehyde, the smell of bitter almond and of the cherry stone.", src=["br_benzaldehyde", "tg_maraschino"]),
   "Sweet Cherry": dict(same="No change: cherry, the sweet kind."),
 }),
 "note-mimosa": dict(vars={
   "Mimosa Absolute": dict(say="The flowers of Acacia dealbata extracted into an absolute: powdery and honeyed, green and floral, with anise and hay, the concentrated form of the note.", src=["pp_mimosaabs", "bj_mimosa", "wp_dealbata"]),
 }),
 "note-amberwood": dict(vars={
   "Norlimbanol": dict(say="A molecule made by Firmenich since 1986: a powerful, very dry woody amber, cedar-like, used in small amounts.", src=["fm_norlimbanol", "pf_norlimbanol"]),
 }),
 "note-oakmoss": dict(vars={
   "Oakmoss (Low Atranol)": dict(say="Oakmoss treated to take out most of its atranol and chloroatranol, the parts that cause allergy, so it can still be used under IFRA's and the EU's rules. The same mossy, damp, inky smell, a little thinner.", src=["bl_oakmoss", "bz_oakmoss"]),
   "Oak Moss": dict(same="No change: oakmoss, written as two words."),
 }),
 "note-orris": dict(vars={
   "Orris Concrete": dict(say="Orris butter: the dried roots of the iris distilled into a waxy mass, solid from its fatty acids, carrying the irones that are the smell of orris, powdery, violet-like and rooty. Very costly.", src=["pp_orrisconcrete", "wp_orrisoil"]),
 }),
 "note-oud": dict(vars={
   "Oud from India": dict(say="Indian Oud, written another way: from Assam and the hills of the North-East, the wildest and most animal oud, leather and barnyard softening into a smoky sweetness.", src=["pp_indianoud", "sv_indianoud"]),
   "Indian Oud from Assam": dict(say="Indian oud from Assam, where most of India's agarwood grows: the most animal of the ouds, leathery and fermented, smoky and medicinal-sweet as it dries down.", src=["pp_indianoud", "sv_indianoud"]),
   "Oud from Laos": dict(say="Laos Oud, written another way: from the same tree as Thai oud, pungent and animal at first, then smoky-sweet with dried fruit and honey.", src=["pp_laooud", "gv_thaioud"]),
   "Trat Oud": dict(say="Oud from Trat, in eastern Thailand, from the Aquilaria crassna tree, now mostly from plantations: rich, deep and woody, earthy and green, sweet and resinous with a little smoke.", src=["pp_tratoud", "gv_thaioud", "trt_oud"]),
   "Thai Oud from Trat": dict(say="Trat oud, written another way: from Trat in eastern Thailand, rich, woody and sweet, with green, earthy and smoky facets.", src=["pp_tratoud", "gv_thaioud"]),
 }),
 "note-white-lotus": dict(vars={
   "Lotus": dict(same="No change: the lotus, its colour not named."),
   "Pink Lotus Absolute": dict(say="The absolute of the pink sacred lotus rather than the white: sweeter, more honeyed and more complex, dense and earthy-creamy, with fruity, powdery and leathery facets.", src=["fw_pinklotus", "eb_pinklotus", "wp_nelumbo"]),
 }),
 "note-rose": dict(vars={
   "Rose de Mai Absolute": dict(say="The absolute of the centifolia rose of Grasse, picked in May: some 600 kilos of flowers to a kilo, sweeter and more honeyed than damask rose.", src=["fm_centifolia", "bj_grasse", "fw_rosedemai"]),
 }),
 "note-vetiver": dict(vars={
   "Ruh Khus": dict(say="Vetiver of wild roots distilled the old Indian way, in a copper still over a slow fire with the vapour led through bamboo to its receiver, at Kannauj: a thick, green, earthy oil, darker and deeper than steam-distilled vetiver.", src=["fw_ruhkhuslib", "hg_attar"]),
 }),
 "note-tobacco": dict(vars={
   "Shisha": dict(say="The flavoured tobacco smoked in a water pipe: a sweet, fruity tobacco smoke, most often of apple, with honey and a little smoke, as an accord.", src=["pp_hookah", "ag_nargileh", "wp_hookah"]),
 }),
 "note-tuberose": dict(vars={
   "Tuberose Absolute": dict(say="The flowers extracted with a solvent, for steam would spoil them, into an absolute: sweet, narcotic and creamy, with a peach-leaf and spice background. Thousands of kilos of flowers make a kilo.", src=["aw_tuberose", "bj_tuberose", "wp_polianthes"]),
 }),
 "note-orange-blossom": dict(vars={
   "Mandarin Orange Blossom": dict(say="The blossom of the mandarin tree rather than of the bitter orange: sweet, floral and citrusy, lighter and fruitier, usually built with neroli and petitgrain.", src=["ca_mandarinblossom", "ag_mandarinblossom"]),
 }),
 # ---------------- the same note, written another way ----------------
 "note-aldehydes": dict(vars={"Aldehyde": dict(same="No change: aldehydes, in the singular.")}),
 "note-ambrette": dict(vars={"Ambrette Seed": dict(same="No change: ambrette is its seed.")}),
 "note-anise": dict(vars={"Anise Oil": dict(same="No change: the oil is the note.")}),
 "note-blackcurrant": dict(vars={"Black Currant": dict(same="No change: blackcurrant, written as two words.")}),
 "note-cacao": dict(vars={"Cacao Powder": dict(same="No change: cacao, ground.")}),
 "note-cade-oil": dict(vars={"Cade": dict(same="No change: cade oil, the oil not named.")}),
 "note-cannabis": dict(vars={"Cannabis Accord": dict(same="No change: cannabis is always built as an accord.")}),
 "note-carob-pods": dict(vars={"Carob Tree": dict(same="No change: carob, named for its tree.")}),
 "note-clove": dict(vars={"Clove Bud": dict(same="No change: the clove is the bud.")}),
 "note-copaiba-balsam": dict(vars={"Copaiba": dict(same="No change: copaiba balsam, the balsam not named.")}),
 "note-copal": dict(vars={"Copal Resin": dict(same="No change: copal is a resin.")}),
 "note-cumin": dict(vars={"Cumin Seed": dict(same="No change: cumin is its seed.")}),
 "note-dates": dict(vars={"Date": dict(same="No change: dates, in the singular."), "Palm Dates": dict(same="No change: dates, from the date palm.")}),
 "note-guaiac-wood": dict(vars={"Gaiac": dict(same="No change: guaiac, written the French way."), "Gaiac Wood": dict(same="No change: guaiac wood, written the French way."), "Gaiacwood": dict(same="No change: guaiac wood, written the French way and as one word.")}),
 "note-mango": dict(vars={"Golden Mango": dict(same="No change: mango, ripe and golden.")}),
 "note-marigold": dict(vars={"Indian Marigold": dict(same="No change: marigold, as India grows it for garlands.")}),
 "note-ivy": dict(vars={"Ivy Leaves": dict(same="No change: the ivy note is its leaves.")}),
 "note-jasmine-tea": dict(vars={"Jasmin Tea": dict(same="No change: jasmine tea, written the French way.")}),
 "note-spikenard": dict(vars={"Jatamansi": dict(same="No change: jatamansi is spikenard's name in Sanskrit and Hindi, Nardostachys jatamansi.")}),
 "note-magnolia": dict(vars={"Japanese White Magnolia": dict(same="No change: magnolia, the white Japanese kind.")}),
 "note-airy-note": dict(vars={"Mountain Air": dict(same="No change: an airy note, the air of mountains.")}),
 "note-oak": dict(vars={"Oak Wood": dict(same="No change: oak is its wood.")}),
 "note-patchouli": dict(vars={"Patchouli from Indonesia": dict(same="No change: patchouli, most of which comes from Indonesia.")}),
 "note-apple": dict(vars={"Red Apple": dict(same="No change: apple, a red one."), "Red Apple Juice": dict(same="No change: apple, as its juice.")}),
 "note-solar-notes": dict(vars={"Solar": dict(same="No change: solar notes, the notes not named.")}),
 "note-lemon-verbena": dict(vars={"Verbena": dict(same="No change: lemon verbena, the lemon not named.")}),
}
out("NEW7", S, N)
