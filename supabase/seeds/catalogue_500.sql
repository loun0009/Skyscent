-- SkyScent : 31 parfums supplémentaires, 22 décembre 2026.
-- Les notes proviennent des pages produit ; saisons, températures, intensités et météo sont des estimations éditoriales pour le moteur de recommandation.
-- Les visuels sont des URL distantes vérifiées, non réhébergées. Droits des photos : leurs titulaires respectifs.
-- Réexécutable sans modifier les références existantes (contrainte unique normalisée).
INSERT INTO public.perfumes (name, brand, season, temp_min, temp_max, weather_conditions, notes, intensity, gender, description, image_url)
VALUES
  -- Source olfactive : https://www.hermes.com/fr/fr/product/un-jardin-sous-la-mer-eau-de-toilette-V117545V0/
  -- Visuel : https://www.hermes.com/fr/fr/product/un-jardin-sous-la-mer-eau-de-toilette-V117545V0/
  ('Un Jardin sous la Mer', 'Hermès', ARRAY['spring', 'summer']::text[], 18, 32, ARRAY['clear', 'clouds']::text[], ARRAY['fleur de tiaré', 'noix de tamanu', 'accord minéral', 'musc']::text[], 'légère', 'mixte', 'Floral marin et musqué, aux accents de tiaré et de corail.', 'https://assets.hermes.com/is/image/hermesproduct/117545V0_front_wm_102?wid=750&hei=1000&fit=fit&$product_default_bg$'),
  -- Source olfactive : https://www.hermes.com/fr/fr/product/un-jardin-a-cythere-eau-de-toilette-V109287V0/
  -- Visuel : https://www.hermes.com/fr/fr/product/un-jardin-a-cythere-eau-de-toilette-V109287V0/
  ('Un Jardin à Cythère', 'Hermès', ARRAY['spring', 'summer']::text[], 16, 29, ARRAY['clear', 'clouds']::text[], ARRAY['graminées', 'bois d''olivier', 'pistache']::text[], 'modérée', 'mixte', 'Boisé hespéridé, traversé de pistache et de végétation sèche.', 'https://assets.hermes.com/is/image/hermesproduct/109287V0_front_wm_102?wid=750&hei=1000&fit=fit&$product_default_bg$'),
  -- Source olfactive : https://www.hermes.com/fr/fr/product/un-jardin-sur-la-lagune-eau-de-toilette-V100079V0/
  -- Visuel : https://www.hermes.com/fr/fr/product/un-jardin-sur-la-lagune-eau-de-toilette-V100079V0/
  ('Un Jardin sur la Lagune', 'Hermès', ARRAY['spring', 'summer']::text[], 16, 28, ARRAY['clear', 'clouds', 'rain']::text[], ARRAY['magnolia', 'pittosporum', 'lys']::text[], 'légère', 'mixte', 'Un floral délicat aux nuances boisées et végétales.', 'https://assets.hermes.com/is/image/hermesproduct/100079V0_front_wm_102?wid=750&hei=1000&fit=fit&$product_default_bg$'),
  -- Source olfactive : https://www.hermes.com/fr/fr/product/un-jardin-sur-le-nil-eau-de-toilette-V26993/
  -- Visuel : https://www.hermes.com/fr/fr/product/un-jardin-sur-le-nil-eau-de-toilette-V26993/
  ('Un Jardin sur le Nil', 'Hermès', ARRAY['spring', 'summer']::text[], 18, 32, ARRAY['clear', 'clouds']::text[], ARRAY['mangue verte', 'lotus', 'sycomore']::text[], 'légère', 'mixte', 'Fruité vert et boisé, frais et acidulé.', 'https://assets.hermes.com/is/image/hermesproduct/26993_front_wm_102?wid=750&hei=1000&fit=fit&$product_default_bg$'),
  -- Source olfactive : https://www.hermes.com/fr/fr/product/le-jardin-de-monsieur-li-eau-de-toilette-V32122/
  -- Visuel : https://www.hermes.com/fr/fr/product/le-jardin-de-monsieur-li-eau-de-toilette-V32122/
  ('Le Jardin de Monsieur Li', 'Hermès', ARRAY['spring', 'summer']::text[], 18, 32, ARRAY['clear', 'clouds']::text[], ARRAY['jasmin', 'kumquat', 'bergamote']::text[], 'légère', 'mixte', 'Un floral végétal léger où le kumquat apporte une touche zestée.', 'https://assets.hermes.com/is/image/hermesproduct/32122_front_wm_102?wid=750&hei=1000&fit=fit&$product_default_bg$'),
  -- Source olfactive : https://www.hermes.com/fr/fr/product/un-jardin-en-mediterranee-eau-de-toilette-V712645/1/
  -- Visuel : https://www.hermes.com/fr/fr/product/un-jardin-en-mediterranee-eau-de-toilette-V712645/1/
  ('Un Jardin en Méditerranée', 'Hermès', ARRAY['spring', 'summer']::text[], 18, 30, ARRAY['clear', 'clouds']::text[], ARRAY['figue', 'lentisque', 'laurier rose']::text[], 'modérée', 'mixte', 'Figuier et végétation méditerranéenne sur un fond boisé.', 'https://assets.hermes.com/is/image/hermesproduct/712645.1_front_wm_102?wid=750&hei=1000&fit=fit&$product_default_bg$'),
  -- Source olfactive : https://www.hermes.com/fr/fr/product/un-jardin-sur-le-toit-eau-de-toilette-V29389/
  -- Visuel : https://www.hermes.com/fr/fr/product/un-jardin-sur-le-toit-eau-de-toilette-V29389/
  ('Un Jardin sur le Toit', 'Hermès', ARRAY['spring', 'summer']::text[], 16, 29, ARRAY['clear', 'clouds']::text[], ARRAY['pomme', 'poire']::text[], 'légère', 'mixte', 'Des fruits croquants évoquant la fraîcheur d''un jardin urbain.', 'https://assets.hermes.com/is/image/hermesproduct/29389_front_wm_102?wid=750&hei=1000&fit=fit&$product_default_bg$'),
  -- Source olfactive : https://www.guerlain.com/fr/fr-fr/p/aqua-allegoria-rosa-verde---eau-de-toilette-P014913.html
  -- Visuel : https://www.notino.fr/guerlain/aqua-allegoria-rosa-verde-eau-de-toilette-rechargeable-pour-femme/p-16294358/
  ('Aqua Allegoria Rosa Verde', 'Guerlain', ARRAY['spring', 'summer']::text[], 18, 31, ARRAY['clear', 'clouds']::text[], ARRAY['concombre', 'rose', 'poire', 'musc blanc', 'menthe']::text[], 'modérée', 'féminin', 'Une rose fraîche et aquatique, adoucie de poire et de muscs.', 'https://cdn.notinoimg.com/social/guerlain/3346470149137_01/aqua-allegoria-rosa-verde___250228.jpg'),
  -- Source olfactive : https://www.guerlain.com/fr/fr-fr/p/aqua-allegoria-mandarine-basilic---eau-de-toilette-P014394.html
  -- Visuel : https://www.notino.fr/guerlain/aqua-allegoria-mandarine-basilic-eau-de-toilette-rechargeable-pour-femme/p-16123323/
  ('Aqua Allegoria Mandarine Basilic', 'Guerlain', ARRAY['spring', 'summer']::text[], 20, 34, ARRAY['clear', 'clouds']::text[], ARRAY['mandarine', 'basilic', 'thé vert', 'bois']::text[], 'modérée', 'féminin', 'Un agrume juteux soutenu par le basilic et le thé vert.', 'https://cdn.notinoimg.com/social/guerlain/3346470143944_01/aqua-allegoria-mandarine-basilic___250411.jpg'),
  -- Source olfactive : https://www.guerlain.com/fr/fr-fr/p/aqua-allegoria-pera-granita---eau-de-toilette-P014403.html
  -- Visuel : https://www.notino.fr/guerlain/aqua-allegoria-pera-granita-eau-de-toilette-rechargeable-pour-femme/p-16123297/
  ('Aqua Allegoria Pera Granita', 'Guerlain', ARRAY['spring', 'summer']::text[], 19, 32, ARRAY['clear', 'clouds']::text[], ARRAY['poire', 'pamplemousse', 'citron', 'osmanthus', 'bergamote', 'musc', 'bois']::text[], 'modérée', 'féminin', 'Une poire acidulée et rafraîchissante, sur un fond musqué.', 'https://cdn.notinoimg.com/social/guerlain/3346470144033_01/aqua-allegoria-pera-granita___220514.jpg'),
  -- Source olfactive : https://www.guerlain.com/fr/fr-fr/p/aqua-allegoria-bergamote-calabria---eau-de-toilette-P014384.html
  -- Visuel : https://www.notino.fr/guerlain/aqua-allegoria-bergamote-calabria-eau-de-toilette-rechargeable-pour-femme/p-16123294/
  ('Aqua Allegoria Bergamote Calabria', 'Guerlain', ARRAY['spring', 'summer']::text[], 20, 34, ARRAY['clear', 'clouds']::text[], ARRAY['bergamote', 'cardamome', 'poivre rose', 'gingembre', 'petitgrain', 'musc blanc']::text[], 'modérée', 'féminin', 'Bergamote lumineuse, relevée d''épices et d''un fond musqué.', 'https://cdn.notinoimg.com/social/guerlain/3346470143845_01/aqua-allegoria-bergamote-calabria___220514.jpg'),
  -- Source olfactive : https://www.guerlain.com/fr/fr-fr/p/aqua-allegoria-nerolia-vetiver---eau-de-toilette-P014413.html
  -- Visuel : https://www.notino.fr/guerlain/aqua-allegoria-nerolia-vetiver-eau-de-toilette-rechargeable-pour-femme/p-16123316/
  ('Aqua Allegoria Nerolia Vetiver', 'Guerlain', ARRAY['spring', 'summer']::text[], 17, 31, ARRAY['clear', 'clouds']::text[], ARRAY['néroli', 'vétiver', 'basilic', 'figue']::text[], 'modérée', 'féminin', 'Un néroli végétal et fruité, équilibré par le vétiver.', 'https://cdn.notinoimg.com/social/guerlain/3346470144125_01/aqua-allegoria-nerolia-vetiver___220514.jpg'),
  -- Source olfactive : https://www.guerlain.com/fr/fr-fr/p/aqua-allegoria-herba-fresca---eau-de-toilette-P014392.html
  -- Visuel : https://www.notino.fr/guerlain/aqua-allegoria-herba-fresca-eau-de-toilette-pour-femme/p-16123930/
  ('Aqua Allegoria Herba Fresca', 'Guerlain', ARRAY['spring', 'summer']::text[], 20, 34, ARRAY['clear', 'clouds', 'rain']::text[], ARRAY['herbe coupée', 'menthe', 'thé vert', 'fleurs']::text[], 'modérée', 'féminin', 'Fraîcheur verte et aromatique, dominée par la menthe et le thé.', 'https://cdn.notinoimg.com/social/guerlain/3346470143937_01/aqua-allegoria-herba-fresca___220514.jpg'),
  -- Source olfactive : https://www.jeanpaulgaultier.com/fr/fr/p/gamme-le-beau/le-beau-eau-de-toilette-000000000065132208
  -- Visuel : https://www.jeanpaulgaultier.com/fr/fr/p/gamme-le-beau/le-beau-eau-de-toilette-000000000065132208
  ('Le Beau EDT', 'Jean Paul Gaultier', ARRAY['spring', 'summer']::text[], 18, 29, ARRAY['clear', 'clouds']::text[], ARRAY['bergamote', 'noix de coco', 'fève tonka']::text[], 'modérée', 'masculin', 'Un boisé aromatique tropical, entre agrume et tonka.', 'https://medias.jeanpaulgaultier.com/cdn-cgi/image/width=600,quality=85,format=jpeg/medias/sys_master/images/h44/had/9534392401950/9534392336414/9534392336414.png'),
  -- Source olfactive : https://www.jeanpaulgaultier.com/fr/fr/p/gamme-le-beau/le-beau-paradise-garden-eau-de-parfum-000000000065199801
  -- Visuel : https://www.jeanpaulgaultier.com/fr/fr/p/gamme-le-beau/le-beau-paradise-garden-eau-de-parfum-000000000065199801
  ('Le Beau Paradise Garden', 'Jean Paul Gaultier', ARRAY['spring', 'summer']::text[], 19, 30, ARRAY['clear', 'clouds']::text[], ARRAY['noix de coco', 'figue', 'bois de santal', 'fève tonka', 'gingembre', 'menthe']::text[], 'modérée', 'masculin', 'Boisé vert et aquatique aux nuances tropicales et épicées.', 'https://medias.jeanpaulgaultier.com/cdn-cgi/image/width=600,quality=85,format=jpeg/medias/sys_master/images/hd3/h9a/9858844590110/9858844524574/9858844524574.png'),
  -- Source olfactive : https://www.jeanpaulgaultier.com/fr/fr/p/gamme-gaultier-divine/gaultier-divine-eau-de-parfum-000000000065188916
  -- Visuel : https://www.jeanpaulgaultier.com/fr/fr/p/gamme-gaultier-divine/gaultier-divine-eau-de-parfum-000000000065188916
  ('Gaultier Divine EDP', 'Jean Paul Gaultier', ARRAY['spring', 'summer']::text[], 17, 29, ARRAY['clear', 'clouds']::text[], ARRAY['sel', 'lys', 'meringue', 'fleurs blanches']::text[], 'modérée', 'féminin', 'Un floral solaire contrastant un accord salé et une douceur gourmande.', 'https://medias.jeanpaulgaultier.com/cdn-cgi/image/width=600,quality=85,format=jpeg/medias/sys_master/images/h35/h3c/10546934284318/10546934218782/10546934218782.png'),
  -- Source olfactive : https://www.jeanpaulgaultier.com/fr/fr/p/gamme-le-beau/le-beau-le-parfum-eau-de-parfum-intense-000000000065180318
  -- Visuel : https://www.jeanpaulgaultier.com/fr/fr/p/gamme-le-beau/le-beau-le-parfum-eau-de-parfum-intense-000000000065180318
  ('Le Beau Le Parfum', 'Jean Paul Gaultier', ARRAY['autumn', 'winter']::text[], 5, 19, ARRAY['clouds', 'rain', 'snow', 'mist']::text[], ARRAY['noix de coco', 'fève tonka', 'bois de santal', 'gingembre', 'ambre gris']::text[], 'intense', 'masculin', 'Un boisé ambré intense, crémeux et chaleureux.', 'https://medias.jeanpaulgaultier.com/cdn-cgi/image/width=600,quality=85,format=jpeg/medias/sys_master/images/h71/h13/9530544029726/9530543964190/9530543964190.png'),
  -- Source olfactive : https://www.jeanpaulgaultier.com/fr/fr/p/gamme-la-belle/la-belle-eau-de-parfum-000000000065132211
  -- Visuel : https://www.jeanpaulgaultier.com/fr/fr/p/gamme-la-belle/la-belle-eau-de-parfum-000000000065132211
  ('La Belle EDP', 'Jean Paul Gaultier', ARRAY['spring', 'autumn', 'winter']::text[], 8, 22, ARRAY['clear', 'clouds', 'rain']::text[], ARRAY['bergamote', 'poire', 'vanille']::text[], 'modérée', 'féminin', 'Une poire fruitée sur une vanille enveloppante et gourmande.', 'https://medias.jeanpaulgaultier.com/cdn-cgi/image/width=600,quality=85,format=jpeg/medias/sys_master/images/hcb/he4/9871293906974/9871293841438/9871293841438.png'),
  -- Source olfactive : https://www.essentialparfums.com/products/fig-infusion-eau-de-parfum-vaporisateur-rechargeable-100-ml
  -- Visuel : https://www.essentialparfums.com/products/fig-infusion-eau-de-parfum-vaporisateur-rechargeable-100-ml
  ('Fig Infusion', 'Essential Parfums', ARRAY['spring', 'summer']::text[], 16, 30, ARRAY['clear', 'clouds']::text[], ARRAY['figue', 'mandarine', 'clémentine', 'freesia', 'fleur d''oranger', 'thé noir', 'bois de cèdre', 'bois de santal', 'benjoin']::text[], 'modérée', 'mixte', 'Un accord figue et thé noir, sur fond de bois doux.', 'https://cdn.shopify.com/s/files/1/0864/7206/5366/files/Parfum_100ML_Fig_Infusion_01.jpg?v=1734693750&width=600'),
  -- Source olfactive : https://www.essentialparfums.com/products/bois-imperial-eau-de-parfum-vaporisateur-rechargeable-100-ml
  -- Visuel : https://www.essentialparfums.com/products/bois-imperial-eau-de-parfum-vaporisateur-rechargeable-100-ml
  ('Bois Impérial', 'Essential Parfums', ARRAY['spring', 'autumn']::text[], 12, 26, ARRAY['clear', 'clouds', 'rain']::text[], ARRAY['basilic', 'pamplemousse', 'poivre de timut', 'vétiver', 'bois de cèdre', 'akigalawood', 'patchouli', 'ambrofix']::text[], 'intense', 'mixte', 'Un boisé épicé vibrant, marqué par le basilic et l''akigalawood.', 'https://cdn.shopify.com/s/files/1/0864/7206/5366/files/Parfum_100ML_Bois_Imperial_01.jpg?v=1734443828&width=600'),
  -- Source olfactive : https://www.essentialparfums.com/products/nice-bergamote-eau-de-parfum-vaporisateur-rechargeable-100-ml
  -- Visuel : https://www.essentialparfums.com/products/nice-bergamote-eau-de-parfum-vaporisateur-rechargeable-100-ml
  ('Nice Bergamote', 'Essential Parfums', ARRAY['spring', 'summer']::text[], 18, 33, ARRAY['clear', 'clouds']::text[], ARRAY['bergamote', 'rose', 'jasmin', 'ylang-ylang', 'bois de cèdre', 'fève tonka']::text[], 'légère', 'mixte', 'Un hespéridé lumineux à la fraîcheur florale.', 'https://cdn.shopify.com/s/files/1/0864/7206/5366/files/Parfum_100ML_Nice_Bergamote_01.jpg?v=1734694344&width=600'),
  -- Source olfactive : https://www.essentialparfums.com/products/rose-magnetic-eau-de-parfum-vaporisateur-rechargeable-100-ml
  -- Visuel : https://www.essentialparfums.com/products/rose-magnetic-eau-de-parfum-vaporisateur-rechargeable-100-ml
  ('Rose Magnetic', 'Essential Parfums', ARRAY['spring', 'autumn']::text[], 12, 27, ARRAY['clear', 'clouds']::text[], ARRAY['rose', 'pamplemousse', 'menthe', 'litchi', 'bois de cèdre', 'musc', 'vanille']::text[], 'modérée', 'mixte', 'Une rose douce et moderne, soutenue par des muscs.', 'https://cdn.shopify.com/s/files/1/0864/7206/5366/files/Parfum_100ML_Rose_Magnetic_01.jpg?v=1734704520&width=600'),
  -- Source olfactive : https://www.essentialparfums.com/products/the-musc-eau-de-parfum-vaporisateur-rechargeable-100-ml
  -- Visuel : https://www.essentialparfums.com/products/the-musc-eau-de-parfum-vaporisateur-rechargeable-100-ml
  ('The Musc', 'Essential Parfums', ARRAY['spring', 'summer', 'autumn']::text[], 14, 29, ARRAY['clear', 'clouds']::text[], ARRAY['musc', 'gingembre', 'lavande', 'cire d''abeille', 'bois de santal']::text[], 'légère', 'mixte', 'Un musc intime, arrondi d''un santal crémeux.', 'https://cdn.shopify.com/s/files/1/0864/7206/5366/files/Parfum_100ML_The_Musc_01.jpg?v=1734702968&width=600'),
  -- Source olfactive : https://www.essentialparfums.com/products/orange-x-santal-eau-de-parfum-vaporisateur-rechargeable-100-ml
  -- Visuel : https://www.essentialparfums.com/products/orange-x-santal-eau-de-parfum-vaporisateur-rechargeable-100-ml
  ('Orange X Santal', 'Essential Parfums', ARRAY['spring', 'summer']::text[], 18, 32, ARRAY['clear', 'clouds']::text[], ARRAY['orange amère', 'basilic', 'mousse de chêne', 'cyprès', 'bois de santal']::text[], 'modérée', 'mixte', 'Un agrume vif et amer sur un santal doux et boisé.', 'https://cdn.shopify.com/s/files/1/0864/7206/5366/files/Parfum_100ML_OrangeXSantal_01.jpg?v=1734703461&width=600'),
  -- Source olfactive : https://www.essentialparfums.com/products/divine-vanille-eau-de-parfum-vaporisateur-rechargeable-100-ml
  -- Visuel : https://www.essentialparfums.com/products/divine-vanille-eau-de-parfum-vaporisateur-rechargeable-100-ml
  ('Divine Vanille', 'Essential Parfums', ARRAY['autumn', 'winter']::text[], 3, 18, ARRAY['clouds', 'rain', 'snow', 'mist']::text[], ARRAY['vanille', 'fève tonka', 'benjoin', 'cannelle', 'osmanthus', 'tabac', 'bois de cèdre', 'patchouli', 'musc']::text[], 'intense', 'mixte', 'Vanille chaude et ambrée, avec une touche de cannelle.', 'https://cdn.shopify.com/s/files/1/0864/7206/5366/files/Parfum_100ML_Divine_Vanille_01.jpg?v=1734693096&width=600'),
  -- Source olfactive : https://maisoncrivelli.com/fr-fr/products/rose-saltifolia
  -- Visuel : https://maisoncrivelli.com/fr-fr/products/rose-saltifolia
  ('Rose Saltifolia', 'Maison Crivelli', ARRAY['spring', 'summer']::text[], 17, 30, ARRAY['clear', 'clouds', 'rain']::text[], ARRAY['rose', 'algues', 'orange sanguine', 'poivre rose', 'litchi', 'bois']::text[], 'modérée', 'mixte', 'Une rose iodée et zestée aux nuances marines.', 'https://cdn.shopify.com/s/files/1/0948/6018/1769/files/RS-100ml-BOX-1046x1197.png?v=1755770594&width=600'),
  -- Source olfactive : https://maisoncrivelli.com/fr-fr/products/citrus-batikanga
  -- Visuel : https://maisoncrivelli.com/fr-fr/products/citrus-batikanga
  ('Citrus Batikanga', 'Maison Crivelli', ARRAY['spring', 'summer']::text[], 17, 31, ARRAY['clear', 'clouds']::text[], ARRAY['bergamote', 'piment', 'vétiver', 'myrrhe']::text[], 'modérée', 'mixte', 'Une bergamote épicée sur un fond chaud et résineux.', 'https://cdn.shopify.com/s/files/1/0948/6018/1769/files/CB-30ml-BOX-1046x1197.png?v=1755770519&width=600'),
  -- Source olfactive : https://maisoncrivelli.com/fr-fr/products/absinthe-boreale
  -- Visuel : https://maisoncrivelli.com/fr-fr/products/absinthe-boreale
  ('Absinthe Boréale', 'Maison Crivelli', ARRAY['spring', 'autumn']::text[], 10, 24, ARRAY['clear', 'clouds', 'rain', 'mist']::text[], ARRAY['genièvre', 'eucalyptus', 'menthe', 'lavande', 'armoise', 'musc']::text[], 'modérée', 'mixte', 'Aromatique glacé, adouci par la lavande et les muscs.', 'https://cdn.shopify.com/s/files/1/0948/6018/1769/files/AB-100ml-BOX-1046x1197.png?v=1755770537&width=600'),
  -- Source olfactive : https://maisoncrivelli.com/fr-fr/products/papyrus-moleculaire
  -- Visuel : https://maisoncrivelli.com/fr-fr/products/papyrus-moleculaire
  ('Papyrus Moléculaire', 'Maison Crivelli', ARRAY['spring', 'autumn', 'winter']::text[], 7, 24, ARRAY['clouds', 'rain', 'mist']::text[], ARRAY['coriandre', 'papyrus', 'bois de santal', 'poivre noir', 'fève tonka', 'tabac', 'cuir']::text[], 'modérée', 'mixte', 'Un boisé poudré contrastant avec un accord tabac et cuir.', 'https://cdn.shopify.com/s/files/1/0948/6018/1769/files/PM-100ml-BOX-1046x1197.png?v=1755770501&width=600'),
  -- Source olfactive : https://maisoncrivelli.com/fr-fr/products/hibiscus-mahajad
  -- Visuel : https://maisoncrivelli.com/fr-fr/products/hibiscus-mahajad
  ('Hibiscus Mahajád', 'Maison Crivelli', ARRAY['autumn', 'winter']::text[], 2, 18, ARRAY['clouds', 'rain', 'snow', 'mist']::text[], ARRAY['rose', 'vanille', 'cuir', 'menthe', 'cassis', 'ambrette', 'cannelle', 'hibiscus']::text[], 'intense', 'mixte', 'Une rose fruitée et ambrée, réchauffée par la vanille et le cuir.', 'https://cdn.shopify.com/s/files/1/0948/6018/1769/files/HM-50ml-BOX-1046x1197.png?v=1756218805&width=600'),
  -- Source olfactive : https://maisoncrivelli.com/fr-fr/products/oud-maracuja
  -- Visuel : https://maisoncrivelli.com/fr-fr/products/oud-maracuja
  ('Oud Maracujá', 'Maison Crivelli', ARRAY['autumn', 'winter']::text[], 0, 17, ARRAY['clouds', 'rain', 'snow', 'mist']::text[], ARRAY['fruit de la passion', 'safran', 'rose', 'oud', 'benjoin', 'ciste', 'cuir', 'patchouli', 'vanille', 'akigalawood']::text[], 'intense', 'mixte', 'Un oud puissant contrasté par un accord fruit de la passion.', 'https://cdn.shopify.com/s/files/1/0948/6018/1769/files/OM-50ml-BOX-1046x1197.png?v=1756218890&width=600')
ON CONFLICT DO NOTHING
RETURNING id, brand, name;
